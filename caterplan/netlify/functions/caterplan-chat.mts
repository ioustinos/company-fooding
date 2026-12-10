import type { Config, Context } from "@netlify/functions";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
// One model only (CF-121). Any other requested id falls back to the default.
const ALLOWED = new Set(["claude-opus-5-5"]);
const DEFAULT_MODEL = "claude-opus-5-5";
// Thinking is always on with Opus 5.5 and counts toward max_tokens; each reply also
// carries the full <brief> JSON, and the last one the whole RFP read-back.
const MAX_TOKENS = 16000;
// "low" (CF-121, measured 11 Dec on a 6-turn test): first word in 3–10 s and the final
// RFP turn in ~40 s. "medium" took up to 26 s to the first word and 70 s for the final
// turn, past Netlify's 60 s function limit.
const EFFORT = "low";

// Short lines the client shows outside the reply, sent in their own <notice> marker
// (the client cuts the visible text at <brief>, so plain appended text would be lost).
const NOTICE = {
  refusal: "Sorry, I can't help with that request. Let's get back to your event: could you rephrase?",
  max_tokens: "The reply was too long and got cut off, so the brief panel may not show this last update. Send your next answer and it will catch up.",
  error: "A temporary problem interrupted the reply. Please send your message again.",
} as const;

// System prompt = the Orexis interviewer skill. Read once at cold start.
let SYSTEM_PROMPT: string | null = null;
function systemPrompt(): string {
  if (SYSTEM_PROMPT) return SYSTEM_PROMPT;
  const candidates = [
    fileURLToPath(new URL("./system-prompt.txt", import.meta.url)),
    fileURLToPath(new URL("../../netlify/functions/system-prompt.txt", import.meta.url)),
    new URL("netlify/functions/system-prompt.txt", `file://${process.cwd()}/`).pathname,
    `${process.cwd()}/netlify/functions/system-prompt.txt`,
  ];
  for (const p of candidates) {
    try {
      SYSTEM_PROMPT = readFileSync(p, "utf8");
      return SYSTEM_PROMPT;
    } catch {
      /* try next */
    }
  }
  throw new Error("system-prompt.txt could not be located");
}

export default async (req: Request, _ctx: Context): Promise<Response> => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });

  const key = Netlify.env.get("ANTHROPIC_API_KEY") ?? process.env.ANTHROPIC_API_KEY;
  if (!key) return new Response("Server missing ANTHROPIC_API_KEY", { status: 500 });

  let body: { messages?: unknown; model?: string };
  try {
    body = await req.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }
  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response("messages[] is required", { status: 400 });
  }
  const model = body.model && ALLOWED.has(body.model) ? body.model : DEFAULT_MODEL;

  let system: string;
  try {
    system = systemPrompt();
  } catch (e) {
    return new Response((e as Error).message, { status: 500 });
  }

  const upstream = await fetch(ANTHROPIC_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      // Server-side refusal fallback: a declined request is re-run on a fallback model
      // the API picks by refusal category ("default"), inside the same stream.
      "anthropic-beta": "server-side-fallback-2026-07-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: MAX_TOKENS,
      output_config: { effort: EFFORT },
      fallbacks: "default",
      // Mark the (identical-every-turn) system prompt as cacheable. Anthropic caches it
      // for ~5 min; subsequent turns read it at ~10% of the input-token price instead of
      // re-billing the whole skill each message.
      system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
      stream: true,
      messages,
    }),
  });

  if (!upstream.ok || !upstream.body) {
    const errText = await upstream.text().catch(() => "Anthropic API error");
    return new Response(errText, { status: upstream.status || 502 });
  }

  const transform = sseToText((m) => console.log(JSON.stringify({ fn: "caterplan-chat", ...m })), model);
  return new Response(upstream.body.pipeThrough(transform), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
};

export const config: Config = { path: "/api/chat" };

type Meta = {
  requested: string;
  served?: string;
  stop_reason?: string | null;
  refusal_category?: string | null;
  usage?: Record<string, unknown>;
  ms: number;
};

/**
 * Anthropic SSE -> plain text deltas (what the browser appends). Only text_delta is
 * forwarded: thinking blocks (empty text on Opus 5.5) and fallback blocks are dropped.
 * A refusal, a max_tokens stop or a mid-stream error ends with one <notice>…</notice>.
 * `log` gets model, stop reason, refusal category and usage per request (never message text).
 */
export function sseToText(log: (m: Meta) => void, requested = DEFAULT_MODEL): TransformStream<Uint8Array, Uint8Array> {
  const dec = new TextDecoder();
  const enc = new TextEncoder();
  const t0 = Date.now();
  let buffer = "";
  let notice: string | null = null;
  const meta: Meta = { requested, ms: 0 };

  function handle(data: string, controller: TransformStreamDefaultController<Uint8Array>) {
    let j: any;
    try {
      j = JSON.parse(data);
    } catch {
      return; // keep-alive / non-JSON line
    }
    if (j.type === "content_block_delta" && j.delta?.type === "text_delta") {
      controller.enqueue(enc.encode(j.delta.text));
    } else if (j.type === "content_block_start" && j.content_block?.type === "fallback") {
      meta.served = j.content_block.to?.model ?? meta.served; // the model that took over
    } else if (j.type === "message_start") {
      meta.served = j.message?.model;
      meta.usage = j.message?.usage;
    } else if (j.type === "message_delta") {
      meta.stop_reason = j.delta?.stop_reason ?? null;
      meta.refusal_category = j.delta?.stop_details?.category ?? null;
      if (j.usage) meta.usage = { ...(meta.usage ?? {}), ...j.usage };
      if (meta.stop_reason === "refusal") notice = NOTICE.refusal;
      else if (meta.stop_reason === "max_tokens") notice = NOTICE.max_tokens;
    } else if (j.type === "error") {
      meta.stop_reason = "error:" + (j.error?.type ?? "unknown");
      notice = NOTICE.error;
    }
  }

  function drain(controller: TransformStreamDefaultController<Uint8Array>, flush = false) {
    let nl: number;
    while ((nl = buffer.indexOf("\n")) >= 0 || (flush && buffer.length)) {
      const line = (nl >= 0 ? buffer.slice(0, nl) : buffer).trim();
      buffer = nl >= 0 ? buffer.slice(nl + 1) : "";
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data && data !== "[DONE]") handle(data, controller);
    }
  }

  return new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      buffer += dec.decode(chunk, { stream: true });
      drain(controller);
    },
    flush(controller) {
      buffer += dec.decode();
      drain(controller, true);
      if (notice) controller.enqueue(enc.encode(`\n<notice>${notice}</notice>`));
      meta.ms = Date.now() - t0;
      log(meta);
    },
  });
}
