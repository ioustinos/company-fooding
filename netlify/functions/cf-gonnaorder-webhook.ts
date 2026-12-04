// cf-gonnaorder-webhook — receive live order events from GonnaOrder.
//
// Endpoint:  POST  /api/cf-gonnaorder-webhook?key=<CF_WEBHOOK_KEY>
// Health:    GET   /api/cf-gonnaorder-webhook?key=<CF_WEBHOOK_KEY>   → { ok: true }
//
// GO can fire on every order state transition (we configure the URL on the
// store side). We auth via a shared secret in the URL — minimal but workable;
// rotate by changing CF_WEBHOOK_KEY env var and re-saving on the GO side.
//
// What GO sends (verified 2026-12-04, CF-116): eventType + the order's `uuid`,
// `updatedAt`, `storeId`, totals, customer. NO `status` and NO numeric
// `orderId`. GO has never sent a CANCELLED event type: a cancel shows only in
// the order's status. So for every ORDER_* event we read the current order from
// GO (getOrder, direct GET by uuid) and act on its status.
//
// Event handling (same scope as the sync, which loads only CLOSED orders):
//   - Order already in CF (matched by external_uuid) and GO status is CLOSED
//     or CANCELLED/CANCELED → upsert through the sync's write path
//     (loadSyncContext + upsertGoOrders): same employee match, agreement,
//     money split and ON CONFLICT (source, external_order_id).
//   - Order already in CF, any other GO status → no write (parseOrder maps
//     unknown statuses to 'confirmed'; that would downgrade a delivered row).
//   - Order not in CF → no write. The GO detail has no numeric orderId, and
//     the 30-min sync inserts CLOSED orders. Open orders must not reach the
//     reports (they count every status except 'cancelled').
//   - CANCEL event types also re-enable the voucher in GO (unchanged; GO has
//     never sent one, so this has never run).
//
// Idempotency: dedupe_key = `gonnaorder|<event_type>|<uuid>|<updatedAt>`, so
// a retried message is deduped but a later update of the same order is not.
// A duplicate of an event that FAILED (processed=false) is processed again.
//
// Always returns 200 so GO doesn't retry forever. A failed event is stored
// with processed=false and the error (shown as such on the Webhooks page).

import type { Context } from '@netlify/functions'
import { ok, methodNotAllowed } from './_shared/errors'
import { supabaseAdmin } from './_shared/supabaseAdmin'
import { getOrder, findVoucherByCode, updateVoucher } from './_shared/gonnaorder'
import type { GoOrder } from './_shared/gonnaorder'
import { loadSyncContext, upsertGoOrders, type SyncContext } from './_shared/syncGonnaOrder'

const CANCEL_TYPES = new Set(['ORDER_CANCELLED', 'ORDER_CANCELED', 'ORDER_DELETED'])
const UPSERT_TYPES = new Set([
  'ORDER_SUBMITTED', 'ORDER_UPDATED', 'ORDER_CONFIRMED', 'ORDER_PAID',
  'ORDER_DELIVERED', 'ORDER_CLOSED', 'ORDER_PREPARING', 'ORDER_READY',
])
// ORDER_RECEIVED = admin clicked the order in GO admin UI; irrelevant to us.
// Per Ioustinos 2026-05-26.
const IGNORE_TYPES = new Set(['ORDER_RECEIVED'])
// GO statuses we write onto an existing row. Anything else is skipped.
const WRITE_STATUSES = new Set(['CLOSED', 'CANCELLED', 'CANCELED'])

type Sb = ReturnType<typeof supabaseAdmin>

// Warm containers reuse the mapping context for 60 s (GO sends bursts).
const CTX_TTL_MS = 60_000
let ctxCache: { at: number; ctx: SyncContext } | null = null
async function syncContext(sb: Sb): Promise<SyncContext> {
  if (ctxCache && Date.now() - ctxCache.at < CTX_TTL_MS) return ctxCache.ctx
  const ctx = await loadSyncContext(sb)
  ctxCache = { at: Date.now(), ctx }
  return ctx
}

function bad(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status, headers: { 'content-type': 'application/json' },
  })
}

export default async (req: Request, _ctx: Context) => {
  const url = new URL(req.url)
  const key = url.searchParams.get('key')
  const expected = process.env.CF_WEBHOOK_KEY

  // health-check GET
  if (req.method === 'GET') {
    if (!expected) return bad(500, { ok: false, error: 'CF_WEBHOOK_KEY not configured' })
    if (key !== expected) return bad(401, { ok: false, error: 'bad key' })
    return ok({ ok: true, endpoint: 'cf-gonnaorder-webhook', ready: true })
  }
  if (req.method !== 'POST') return methodNotAllowed(['GET', 'POST'])

  if (!expected) return bad(500, { error: 'CF_WEBHOOK_KEY not configured' })
  if (key !== expected) return bad(401, { error: 'bad key' })

  let payload: Record<string, unknown> = {}
  try { payload = (await req.json()) as Record<string, unknown> } catch { /* keep empty */ }

  const eventType = String(
    payload.eventType ?? payload.event_type ?? payload.event ?? payload.type ?? 'UNKNOWN',
  ).toUpperCase()

  // The order object may be the body itself or wrapped under `order` / `data`.
  const orderData = ((payload.order ?? payload.data ?? payload) as Record<string, unknown>) || {}
  const externalId = String(
    orderData.uuid ?? orderData.orderId ?? orderData.id ?? '',
  ) || null
  const updatedAt = orderData.updatedAt != null ? String(orderData.updatedAt) : null
  const storeId = orderData.storeId != null ? String(orderData.storeId) : null

  const dedupeKey = updatedAt
    ? `gonnaorder|${eventType}|${externalId ?? 'none'}|${updatedAt}`
    : `gonnaorder|${eventType}|${externalId ?? 'none'}`
  const sb = supabaseAdmin()

  // Persist the raw event first. A duplicate key = the same message again.
  const { error: insErr } = await sb.from('webhook_events').insert({
    source: 'gonnaorder',
    event_type: eventType,
    external_order_id: externalId,
    dedupe_key: dedupeKey,
    payload,
  })
  if (insErr && !/duplicate key/i.test(insErr.message)) {
    return ok({ received: true, warning: `event-store: ${insErr.message}` })
  }
  if (insErr) {
    // Duplicate: drop it only if the first copy was processed. A failed event
    // (processed=false) is processed again.
    const { data: prev, error: prevErr } = await sb.from('webhook_events')
      .select('processed').eq('dedupe_key', dedupeKey).maybeSingle()
    if (prevErr) return ok({ received: true, warning: `event-store: ${prevErr.message}`, dedupeKey })
    if (prev?.processed !== false) return ok({ received: true, deduped: true, dedupeKey })
  }

  // Record the outcome on the event row. processed=false = failed.
  const finish = async (processed: boolean, note: string | null, body: Record<string, unknown>) => {
    const { error } = await sb.from('webhook_events')
      .update({ processed, error: note }).eq('dedupe_key', dedupeKey)
    if (error) console.error('[cf-gonnaorder-webhook] event update failed', dedupeKey, error.message)
    return ok({ received: true, dedupeKey, ...body, ...(error ? { warning: `event-store: ${error.message}` } : {}) })
  }

  try {
    if (!externalId) return finish(true, 'no external order id', { ignored: 'no external order id' })
    if (IGNORE_TYPES.has(eventType)) return finish(true, 'intentionally ignored event', { ignored: eventType })
    if (!UPSERT_TYPES.has(eventType) && !CANCEL_TYPES.has(eventType)) {
      return finish(true, `unhandled event_type ${eventType}`, { ignored: 'unhandled event_type', eventType })
    }

    if (!storeId) return finish(false, 'no storeId in payload', { failed: 'no storeId' })

    // Current state of the order in GO (the payload has no status).
    let full: GoOrder | null
    try {
      full = await getOrder(storeId, externalId)
    } catch (e) {
      return finish(false, `getOrder failed: ${e instanceof Error ? e.message : String(e)}`, { failed: 'getOrder' })
    }
    if (!full) return finish(false, 'getOrder: order not found in GO', { failed: 'getOrder not found' })
    const goStatus = String(full.status ?? '').toUpperCase()

    // Our row, by the GO uuid (orders store the numeric id in external_order_id).
    const { data: row, error: rowErr } = await sb.from('orders')
      .select('id, external_order_id, raw_payload')
      .eq('source', 'gonnaorder').eq('external_uuid', externalId).maybeSingle()
    if (rowErr) return finish(false, `orders lookup: ${rowErr.message}`, { failed: 'orders lookup' })

    if (!row) {
      // Normal for SUBMITTED/UPDATED of open orders; the sync inserts CLOSED ones.
      return finish(true, null, { skipped: 'not in CF', goStatus })
    }
    if (!WRITE_STATUSES.has(goStatus)) {
      return finish(true, `status ${goStatus || 'none'} on existing row: skipped`, { skipped: 'status', goStatus })
    }

    // Fresh GO detail over the stored sync payload: the detail has no numeric
    // orderId and no customerEmail (needed by the employee match), the stored
    // search payload has both.
    const stored = (row.raw_payload ?? {}) as Record<string, unknown>
    const source = { ...stored, ...full, orderId: row.external_order_id as string } as GoOrder
    const ctx = await syncContext(sb)
    await upsertGoOrders(sb, ctx, storeId, [source], { items: false })

    // CANCEL event types only (never sent by GO so far): re-enable the voucher.
    let voucherNote: string | null = null
    if (CANCEL_TYPES.has(eventType)) {
      try {
        const voucherCode = full.voucherCode ?? null
        if (voucherCode) {
          const v = await findVoucherByCode(storeId, voucherCode)
          if (v?.id) {
            await updateVoucher({ storeId, voucherId: String(v.id), fields: { isActive: true } })
            voucherNote = `reenabled ${voucherCode}`
          }
        }
      } catch (e) {
        voucherNote = `voucher re-enable failed: ${e instanceof Error ? e.message : String(e)}`
      }
    }

    return finish(true, voucherNote, { action: 'upserted', externalId, eventType, goStatus })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return finish(false, msg, { failed: msg, eventType, externalId })
  }
}
