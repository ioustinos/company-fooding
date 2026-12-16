# Company Fooding — Project Log

Living journal of major decisions, milestones, and blockers. Append entries
**in reverse chronological order** (newest at the top).

Format per entry:

```
## YYYY-MM-DD — <one-line headline>
**Status:** Done / Blocked / In progress
**Linked tickets:** CF-N, CF-M
**Why:** What problem this solves or what triggered the work
**What:** What was actually built / changed
**Notes:** Anything the next session needs to know that isn't obvious from the code
```

One entry per major task — not per commit. A "major task" is anything that
changes architecture, ships a feature end-to-end, resolves a multi-day
investigation, or unblocks something else.

---

2026-12-15 · CF-122 · Connect an employee to a group · Done, ee5ccad on main (his «Yes, push»), deploy 6b2188c5aa5db3e7c5d4dd7e; migration 20261215155603 re-points employees.group_id and benefit_assignments.group_id to `groups`. QA PASS WITH NOTES. Group benefits for later joiners: CF-123, Backlog.
2026-12-12 · Permission mode for Claude chats · bypassPermissions (his choice), recorded in docs/TEAM-CHATS.md (uncommitted).
2026-12-12 · Team process wave 1 (WOR-50, 338caaa) · merged; HANDOFF trimmed to the 4 KB form (routes, open, waiting, limits). Older HANDOFF notes (4–5 Dec decisions, hook fixes, routes history) are in the entries below and in DECISIONS-ARCHIVE.md.

## 2026-12-11 — CF-121 live: Caterplan interviewer on Claude Opus 5.5; work on hold

- Released 23fe1ee to caterplan on Ioustinos's «Yes, push» (one-shot approval file, pushed by Dev Caterplan). Netlify deploy 6b1b353a132773502c9afb48 ready.
- QA production PASS: real interview on caterplan.netlify.app, final brief turn 45.0 s (limit 60 s, margin about 15 s), brief complete, no cut-off, Export works. Thinking depth «low» (at «medium» the final turn took 70 s). CF-121 Done.
- New Dev Engine chat f9c644c6 on Opus for CF-120 (old Sonnet chat archived). Fresh QA chat approved, not started.
- His hold (quota): no new work until he says resume. Resume list: docs/handoffs/RESUME-2026-12-11.md.

## 2026-12-05 — CF-118 live: cancelled orders never count in money totals

- Released d4d7d94 to main at 00:58 on Ioustinos's «Yes release» (one-shot approval file, pushed by Dev Engine). Netlify deploy 6b1345984533d079adb5ec33 ready; live bundle checked.
- Shared order rule in `netlify/functions/_shared/orders.ts`; every money sum leaves out cancelled orders and returns a cancelled count; 8 admin screens show it.
- Money sums now page past the API's 1,000-row cap (16e0c3e) (one company's Employees total was cut short before; it now equals SQL).
- A crash of Paradev at 00:06 cut the TM chat; QA's PASS on 16e0c3e was read back from the QA chat journal.
- Next: CF-120 · Give the benefit back on the voucher after a cancel (Dev Engine, Opus, ships switched off).

## 2026-12-04 — Team starts in Paradev; first release closes the Webhooks leak

**Status:** In progress
**Linked tickets:** CF-113, CF-114, CF-115, CF-116, CF-117, CF-118
**Why:** The 24 Nov team was installed but never started. Ioustinos moved Orexis to Paradev.
**What:**
- Orexis · Task Manager, QA, Dev App, Dev Engine, Data started in Paradev (routes in HANDOFF.md).
  The 28 Nov process commits (1203cfb, 40c01f5) are superseded and parked on a local backup branch;
  the process PR comes from the Workflow Manager.
- QA built the reuse map (08cd909): 101 jobs, 92 twins, 20 merge proposals, 11 deletions, 28 bugs/decisions.
- Dev site turned on (CF-113): Netlify builds `dev` to dev--company-fooding.netlify.app, sharing the
  production database for now (his decision); a separate dev DB later.
- CF-114 · Webhooks page leaked every company's events: released to main at c0d9954, live 12:58 UTC.
- His decisions: cancelled orders never count in money totals (CF-118); the forecast page chat goes
  off for everyone (CF-115); QA Test Co + 3 QA users (CF-117).
**Notes:** The push hook blocks any Bash text that names a push to main, including a message to a
lane. Send release instructions from a file. The kickoff's quoted hook probe never matches.

---

## 2026-11-24 — Team process installed (Task Manager, lanes, QA, guarded releases)

**Status:** Done (repo files + local setup; no external system changed)
**Why:** Same multi-session structure as Matchio (skill `dev-team-process`): one Task Manager that
Ioustinos talks to, lanes that build, QA that verifies and hunts twin code.
**What:**
- `docs/TEAM-PROCESS.md`: sessions Orexxis · Task Manager / Dev App / Dev Engine / Dev Caterplan /
  Data / QA, lane ownership, shared-code border, pipeline, hard rules. No client channel (no 3port),
  no dev site (Ioustinos: «Keep it off»), ONE database.
- `.claude/hooks/block-main-push.sh`: blocks pushes to `main` **and `caterplan`** (both are
  production) except one approved sha in `.claude/main-push-approved`. 22 test cases pass (skill
  self-test for main and caterplan, plus worktree / look-alike cases).
- `.claude/settings.json` (repo) + `../.claude/settings.json` (parent folder, absolute hook path):
  deny list extended (`git commit -a`, plain caterplan push); the earlier `<sha>:main` deny removed,
  since the hook now guards that form and it would have blocked approved releases.
- Git worktree `../company-fooding-caterplan` on branch `caterplan` for the Caterplan lane.
- Code graph (codebase-memory-mcp 0.12.1) indexed: 1,553 nodes, 4,842 edges; `trace_path` on
  `splitOrder` = 1 caller (`billingSplit.split`), same as grep.
- `docs/REUSE-MAP.md` stub (QA builds it), `docs/TM-KICKOFF.md`, `HANDOFF.md` (open work).
- CLAUDE.md: team block; rules 1–2 amended (lanes push to `dev` and move their own tickets without
  asking — Ioustinos: «Process wins for dev»); rule 10 now points to `../FOR-IOUSTINOS.md`.
- `../FOR-IOUSTINOS.md` decisions page created (outside the repo); `THINGS-FOR-YOU.md` merged into it.
**Notes:** QA sign-in = magic link to `ioustinos+cf-qa-<role>@wecook.gr` via the
`google-ioustinos-wecook` connector; the test company and users don't exist yet (decisions page
item 2). Local `netlify dev` routing must be fixed before QA can see screens (item 3).

---

## 2026-11-16 — Moved from Cowork to Claude Code; handoffs folded in

**Status:** Done (docs + local setup only; no system changed)
**Linked tickets:** CF-77, CF-78, CF-101
**Why:** Development moves from Cowork / claude.ai chats to Claude Code on the Mac.
Six Cowork chats wrote handoffs; their facts and decisions now live in `CLAUDE.md`
and here. Raw handoffs: `docs/handoffs/` (see `docs/CLAUDE-CODE-SETUP.md`).
**What:**
- Fresh `gh repo clone` on `dev`. Code is byte-identical to the old Cowork folder
  (`…/Projects/Wecook Enterprise Platform`, never a git repo); that folder is left as is.
- Verified: Netlify ↔ GitHub **is linked** (production = `main`; `dev` has no branch
  deploy) — closes the CF-77 question. Supabase migrations: 23 remote vs 22 files,
  naming drift (see CLAUDE.md → Migrations). Repo is **public**.
- `CLAUDE.md` rewritten: sandbox-only rules removed (FUSE, `/tmp` push clones,
  `GIT_DIR`/`GIT_WORK_TREE`, PAT file, "no outbound HTTP"); standing rules kept.
- Added `.claude/settings.json` (deny push to main / force-push / `git add -A` /
  `netlify deploy --prod`; ask before `supabase db push`).

### History recovered from the handoffs (2026-10-01 → 2026-11-04)

**2026-10-01 → 10-02 — GO order reconciliation (Sep 2026).** A Queensway employee
added to CF after their September orders had synced had those orders unlinked
(`employee_id/company_id = NULL`) and missing from reports. Cause: orders are matched
only during a sync. Fix was Reconcile + a backfill. Comparing Ioustinos's sheet exports
against `orders` also found 4 missing Pollfish employees and two orders (7B-B2, 7P-6Z)
he asked to have in CF; all of these exist now (2026-11-16), added outside that chat.
Learned: scheduled sync reached only ~20 of its 30 lookback days (likely the function
timeout); only CLOSED orders sync; `order_token` isn't unique (match by GO uuid). Wrong
claims made in that chat were corrected (a "Resync vs Reconcile" assumption; two rows
"missing" because the parser skipped blank-UUID rows).

**2026-10-01 — Second owner login.** Created a second cf_owner admin login (company_admin
on Queensway Navigation, Paricom, Vsltec) by raw SQL, so someone could "play". It has
signed in (2026-10-06). The password was shared in chat — rotation unconfirmed.

**2026-10-01 → 10-05 — HarborLab onboarding + deal rules.** HarborLab = GO store 7085,
83 employees imported (85 now), benefits daily Mon–Fri reset (€2 from 14 Sep to 30 Sep,
€3 from 1 Oct), Wecook loyalty from 14 Sep, €50/day minimum on weekdays with orders.
Built `deal_rules` (migration 22) and the stored order split (migration 21) — see the
2026-10-05 and 2026-10-02 entries below. Fixed the sync: CF *did* have access to 7085;
store 5677 timed out first, so stores now run in parallel with chunked upserts.
Regenerated `package-lock.json` (`npm ci` was failing). Company admin login for
HarborLab created and used.

**2026-10-30 → 11-04 — Handoff polish → prod.** Shipped CF-100, CF-102, CF-103, CF-105,
CF-108 and CF-101 (role-gated Διαγνωστικά); fixed routing (`RoleLanding`), activity log
(`employee.activated` logged only on real transitions, before→after diffs), and
per-employee report grouping (key by `employee_id`, voucher only as fallback).
`dev` had diverged from `main` back to the scaffold; workspace drift was squashed onto
`main` and `dev` force-pushed to mirror it (2026-11-04, "promote to main"). CF-110
cancelled: CF invoices are indications only. Created an HarborLab-only preview admin
account by raw SQL (not in a migration). Decided the ~€1.72/order HarborLab catalogue
gap is the vendor's menu discount and stays out of CF columns.

**Caterplan (dates not in its handoff; live deploy of `aa9b11c` dated 2026-08-04) —
branch `caterplan`, site caterplan.netlify.app.** Public,
auth-free catering event-brief builder: AI interview → vendor-neutral RFP PDF, with an
owner-controlled lead-gen gate (`VITE_CATERPLAN_LOCK`, off). Same repo, own Netlify site.
Decided "Orexis" names the whole project; sub-features get their own names.

**Pricing Orexxis (cap-table tool).** A private claude.ai artifact, not in this repo;
its handoff is kept outside git (business-confidential).

### Open items carried over
- Remove obsolete `settings.billing` from the HarborLab agreement (`6f60405b…`) —
  approved 2026-10-05 to run after the deploy; no code reads it. Not yet run.
- Delete 4 duplicate `employee.activated` rows (2026-11-02) after counting them.
- Clean up or codify the HarborLab preview account; rotate the second admin's password;
  decide whether it stays cf_owner on production.
- CF-112 GO customer + voucher provisioning on employee create (Urgent, blocked on
  reverse-engineering GO endpoints). CF-104 n8n → CF refills (needs a
  `redemption_type` column, unfiled). CF-80 dry-run flip. CF-107 Sentry (needs DSN).
- Relink an employee's past orders on create; make the scheduled sync cover its window;
  decide on non-CLOSED orders. Company calendar import; rule propose/accept flow;
  employee portal badge still reads `vendors.discount_percentage`; `getCaller` with
  several `company_users` rows (`.maybeSingle()`, unverified).
- Close CF-78 and CF-101 in Linear. HarborLab office address still TBD on prod.
- Caterplan: real survey questions; wire lead destination (Klaviyo); branch strategy;
  commit or save `caterplan-skill/SKILL.md` (only in the old Cowork folder).
- Pricing tool: real "Cash investment" figure; test the investor export.

---

## 2026-10-30 — Runbook: rotating webhook & admin keys

**Status:** Doc only
**Linked tickets:** CF-105
**Why:** Two shared secrets gate inbound traffic and administrative sync
triggers: `CF_WEBHOOK_KEY` (GonnaOrder → CF webhook) and `CF_ADMIN_TOKEN`
(manual + cron sync of GO orders). If either leaks or an operator with
access leaves, we need a safe swap that doesn't drop events.

### `CF_WEBHOOK_KEY` — GonnaOrder → CF live-order webhook

Receiver: `netlify/functions/cf-gonnaorder-webhook.ts`. Secret is passed as
`?key=…` query param; mismatched key returns 401 (no body). GonnaOrder has
one webhook URL per store with this key baked in.

Rotation (zero-downtime):

1. Generate a new secret: `openssl rand -hex 32`.
2. In Netlify → company-fooding → Site settings → Environment variables,
   add `CF_WEBHOOK_KEY_NEXT` with the new value. **Keep `CF_WEBHOOK_KEY`
   on the old value** until GO is updated. Deploy — the function now
   accepts either key (see note below).
3. For every live store (currently 5677 Queensway, 5909 Pollfish, 7085
   HarborLab, +Paricom/Vsltec stores): log into GonnaOrder admin as
   `GONNAORDER_USERNAME`, open the store's **Integrations → Webhooks**,
   edit the saved URL to replace `?key=<old>` with `?key=<new>`, save.
4. Watch `webhook_events` in Supabase for 15 min — all new rows should
   be `source='gonnaorder'` with `processed=true`. If anything 401s,
   you missed a store.
5. Swap `CF_WEBHOOK_KEY` to the new value and remove
   `CF_WEBHOOK_KEY_NEXT`. Redeploy.

Note: the receiver today only honours `CF_WEBHOOK_KEY`. For a true dual-key
window during rotation, patch it to accept either `CF_WEBHOOK_KEY` **or**
`CF_WEBHOOK_KEY_NEXT`, deploy, do the GO cutover, then collapse. If you
can tolerate ≤2 min of dropped webhooks (events are also captured by
the hourly reconcile sync, so no permanent data loss), you can skip
the dual-key step and swap in-place: update GO stores first, then the
Netlify env var, redeploy immediately. GO retries 3× over ~10 min.

### `CF_ADMIN_TOKEN` — manual + cron sync + sensitive admin ops

Used by `cf-sync-gonnaorder`, `cf-sync-trigger`, `cf-topups-cron`,
`cf-scheduled-sync`. Sent as `authorization: Bearer <token>` header for
manual triggers; the Netlify scheduled functions read it from env.

Rotation:

1. Generate a new secret: `openssl rand -hex 32`.
2. In Netlify env, replace `CF_ADMIN_TOKEN`. Redeploy.
3. If anyone (ops, cron tools outside Netlify, your own CLI scripts) has
   the old token cached, update it there. There's no dual-key window —
   the handful of callers are in-house.
4. Trigger `/api/cf-sync-gonnaorder` manually with the new token to
   verify.

### Keys that live elsewhere (do NOT rotate here)

- `SUPABASE_SERVICE_ROLE_KEY` → Supabase dashboard. See the Supabase
  project settings → Project API Keys to regenerate. Netlify env must
  be updated the same minute, since this key is only ever on the
  server side.
- `VITE_SUPABASE_ANON_KEY` → safe to leak (RLS enforces). Rotate only
  if Supabase forces it.
- `GONNAORDER_USERNAME` / `GONNAORDER_PASSWORD` → the GO admin login
  used by `_shared/gonnaorder.ts` to mint a JWT. Change in GonnaOrder's
  admin UI, then Netlify env.
- `RESEND_FROM_ADDRESS` → not a secret.

### Audit trail

Each rotation: add a one-line entry to this log under today's date with
`**Rotated:** <key name>` and the operator initials. No PII — never
record the old or new value.

---

## 2026-10-05 — Deal terms: dated rules per deal drive all billing

**Status:** Done (migration 22 applied 2026-10-02, pushed to main)

**Why:** Billing rules lived in code / a free-form JSON setting and the 10%
discount sat on the vendor, so every company got it. Ioustinos: deal terms must
live in the database, per deal, editable in the admin — never in code.

**What:**
- **Migration 22:** `deal_rules` (typed, dated rows per agreement; kinds
  catalogue_discount / order_discount / benefit_invoice_discount /
  minimum_commitment / loyalty, with CHECK constraints per kind) and
  `company_calendar` (workdays; import UI still to build). RLS on, service-role only.
- **Seeded:** Queensway/Paricom/Vsltec benefit-invoice 10%, Pollfish 7%,
  HarborLab catalogue 15% + loyalty €20→€1 + minimum €50/day on days with orders.
- **`_shared/dealRulesCore.ts`** (pure math, 16 tests): per-order split (loyalty
  rule → benefit capped, excess = vendor loyalty) and `computeInvoice`:
  billed per period = max(minimum, benefit − invoice discount); minimum per
  day/week/month, fixed € or N orders × daily benefit, counting days with orders /
  calendar workdays / both. A week or month is charged its minimum once, in the
  range containing its first day.
- **`_shared/dealRules.ts`** loaders, **`_shared/dealRulesValidate.ts`** (validation +
  overlap guard, 16 tests), **`cf-deal-rules`** API (GET for admins; writes super_admin
  only: create / change-from-date / end / correct+delete only before start; activity log).
- **Reports, Reconcile, Invoices, invoice PDF, sync, webhook** all use the module.
  `vendors.discount_percentage` and `matchmaking_agreements.settings.billing` are no
  longer read for money. Invoices/Reconcile show minimum top-up + "to invoice".
- **Deal page:** new "Deal terms" section (plain-language sentences, history,
  add / change from a date / end / edit-before-start, live preview).

**Notes:**
- Effect vs. before: Pollfish 10% → 7% (Sep +€44.56); HarborLab gets the €50 floor
  (Sep €650, Oct 1–2 €100). Queensway/Paricom/Vsltec unchanged.
- Company admins / vendors can only read terms. Proposing + accepting changes
  between the two sides is the intended next step.
- Employee vendor page still shows `vendors.discount_percentage` (no employee has a
  login yet). `package-lock.json` is out of sync with package.json (npm ci fails).

## 2026-10-02 (round 2) — Store who funds each part of the discount (benefit / vendor loyalty / vendor discount)

**Status:** Done (migration 21 applied, pushed to main)

**Why:** GO gives one combined member-code discount per order. For HarborLab it
holds the €3 company benefit AND Wecook's loyalty (€1 per €20). Round 1 split
them only inside cf-report; every other page (invoices, dashboard, reconcile,
employee pages) still read the raw €4 as "benefit" and would bill it.

**What:**
- **Migration 21:** `orders.vendor_discount`, `orders.vendor_loyalty` (cents, default 0).
- **`_shared/billingSplit.ts`:** at write time, for agreements with
  `settings.billing.excess_over_cap = 'vendor_loyalty'`:
  benefit_applied = min(GO discount, day's daily cap — respecting valid_from/to
  and days_of_week), vendor_loyalty = the rest. Benefit is consumed first
  (confirmed with Ioustinos). vendor_discount = subtotal − GO discount − paid
  (the 15% item discount) for every order. Invariant:
  subtotal = vendor_discount + benefit_applied + vendor_loyalty + topup_amount.
- Used by `syncGonnaOrder.ts` and `cf-gonnaorder-webhook.ts` (webhook uses the
  company/agreement the sync already attached).
- **cf-report:** reads the stored split (no read-time recalculation).
- **cf-reconcile:** owner = CF's matched employee → voucher code → email;
  GO discount compared against benefit + loyalty; "to bill" = capped benefit;
  vendor discount % skipped when `vendor_discount_applies = false`.
- **Report pages:** "Vendor discount" (15% + loyalty on the company page) column
  so rows add up to what the employee paid.

**Notes:**
- Dry run before backfill: every one of 2,642 orders satisfies the invariant;
  only HarborLab rows change.
- Daily minimum (€50) is applied in cf-report only — not yet in reconcile/invoices.
- Deal rules live in `matchmaking_agreements.settings.billing` (DB) but have no
  admin UI yet; vendor discount % lives on `vendors.discount_percentage`.

## 2026-10-02 — HarborLab onboarding + sync fixes (matching, batching) + per-agreement billing rules

**Status:** Done (pushed to dev + main)

**Why:** New company HarborLab (GO store 7085, vendor Wecook). Their GO orders
carry no voucher code for member-code orders (only `customerEmail`), older
orders carry legacy voucher codes, and the HarborLab–Wecook deal has a €50/day
minimum and no vendor discount. Separately, the scheduled sync was being cut
off inside store 5677: Pollfish (5909) orders had not been refreshed since
2026-10-01 22:15 UTC and 7085 was never reached.

**What:**
- **Data (Supabase, via MCP):** company HarborLab, office (address TBD), system
  group ALL, agreement with Wecook → store 7085, benefits "Daily meal €2"
  (14–30 Sep, archived) and "Daily meal €3" (from 1 Oct), both daily Mon–Fri,
  reset; 83 employees (external_ref = GO member code HL-xxxx); both benefits
  assigned to all. The €2 assignments carry the legacy voucher code (email
  local part) in `gonnaorder_voucher_code`.
- **Agreement billing rules** in `matchmaking_agreements.settings.billing`:
  `daily_minimum_cents`, `vendor_discount_applies`, `excess_over_cap`. HarborLab:
  5000 / false / 'vendor_loyalty'. Human-readable version in `notes`.
- **syncGonnaOrder.ts:** employee resolution = voucher code vs external_ref →
  voucher code vs any benefit_assignments code → customerEmail vs employee email.
  Codes/emails claimed by two employees resolve to no match (verified: none today).
  Shops now sync in parallel; orders upsert in chunks of 200; order_items only
  replaced when the payload carries items; unmatched audit rows batched.
- **cf-report.ts:** per-agreement billing — benefit capped at the day's daily cap
  with excess reported as `loyalty` (vendor-funded, Wecook €1 per €20 spent),
  vendor discount skipped when `vendor_discount_applies=false`, and
  `billed = Σ(company, day with orders) max(daily_minimum, net benefit)`.
  New fields: totals/perCompany/perDay `loyalty`, `billed`, `min_topup`.
  Companies without settings are unchanged.
- **Admin ReportsPage:** shows Vendor loyalty + Billed cards and columns only when present.

**Notes:**
- HarborLab Sep 14 – Oct 1 (pulled live from GO): 147 closed orders, 49 employees,
  benefit €285 (after removing €23 loyalty), billed €700 (14 days × €50 floor).
- GO `/orders/search` on 7085 returns no `voucherCode`; the order detail has it
  only for legacy-voucher orders. Member-code orders have no code anywhere → email match.
- `cf-report` still counts cancelled orders in its consumption totals (pre-existing);
  billing excludes them.

---

## 2026-05-26 (round 6) — Per-benefit voucher style + webhook enrichment via getOrder

**Status:** Done (live on main, commit `d34070d`).

**What:**
- Ioustinos clarified: voucher model is per-benefit. Some benefits = monetary
  (€5/day for Queensway), others = percentage. The n8n scripts he shared
  were API-shape references, not the canonical model.
- **Migration 19** applied: `benefit_rules.voucher_discount_type`
  ('absolute' | 'percentile') + `voucher_discount_pct`. Seeded the Queensway
  benefit to `percentile/5` to match the live GO vouchers (which the n8n
  daily refresh maintains as PERCENTILE 5% MULTI_USE). Other companies stay
  on the 'absolute' default.
- **cf-topups** now reads voucher_discount_type per benefit:
  - `absolute` → CREATE w/ discountType=ABSOLUTE, discount + initialValue =
    topup_amount/100 EUR.
  - `percentile` → CREATE w/ discountType=PERCENTILE, discount = pct.
  - The UPDATE branch **always preserves the existing voucher's discount +
    discountType** — we refresh dates only, never silently change billing.
    Queensway is safe.
- **cf-benefits POST/PUT** persists voucher_discount_type + pct.
- **BenefitEditPage**: 'Voucher style' radio in the Amount section — Fixed
  amount per cycle / Percentage discount — with % field when percentile.
- **getOrder(storeId, uuid)** added to `_shared/gonnaorder.ts`. Tries
  `GET /stores/{id}/orders/{uuid}` first, falls back to scanning a few search
  pages.
- **cf-gonnaorder-webhook** now enriches every UPSERT-style event via
  getOrder before upserting — webhook UPDATE payloads omit voucherCode,
  voucherDiscount, and orderItems, but the detail endpoint includes them.
  Records `error: 'enrichment via getOrder failed…'` on the
  webhook_events row when fallback to slim payload was used (for forensics).

**Open queue:**
- **Test cycle** for Panagiotis Kastrinos (Queensway) — assignment
  `9463ef69-ace9-4885-85e3-a96a2887a516`, voucher code `p.kastrinos`,
  store 5677. Dry-run via cf-topups → expected action **WOULD UPDATE**
  (voucher exists), preserving the existing PERCENTILE 5% values, just
  refreshing startDate=now / endDate=+6mo / isActive=true.
- **Disable n8n refresh on Queensway** before flipping `cf-topups`
  dryRun:false (otherwise both will PUT the same vouchers daily). Owner:
  Ioustinos, when ready.
- **Brevo SMTP wiring** — pending, will tackle when Ioustinos picks
  sending domain (wecook.gr / orexi.gr / …).

---

## 2026-05-26 (round 5) — GonnaOrder webhook, Employee portal, Invoices, Activity log, Recharts, CSV export

**Status:** Done (live on main, multiple commits this round)

**Why:** Ioustinos asked for a full sweep — turn the GO webhook on, build the
half of the product employees see, derive invoices from benefit usage, add an
audit log, swap the spec's CSS bar chart for a real chart library, and add
CSV export. Plus an opinion on the webhook vs scheduler architecture.

**What:**
- **GonnaOrder webhook (live!)** — `cf-gonnaorder-webhook` endpoint at
  `/api/cf-gonnaorder-webhook?key=<CF_WEBHOOK_KEY>`. Key set as non-secret
  Netlify env var (scope=functions, all contexts). Handles ORDER_SUBMITTED /
  UPDATED / CONFIRMED / PAID / DELIVERED / CLOSED (upsert via
  `parseOrder`) and ORDER_CANCELLED / DELETED (status=`cancelled`, never
  destructive). Idempotent via `webhook_events.dedupe_key`
  (`gonnaorder|<event>|<external_id>`). Always 200 to GO (errors land on the
  row instead, so no retry storms). GET is a health-check.
- **Migration 18** applied: `activity_events` (audit feed) + `webhook_events`
  (forensic dedupe store).
- **Architectural decision (webhook vs scheduler):** keep both. Webhook is
  push (instant, state transitions captured), scheduler is the daily
  reconciliation pass that catches dropped webhooks. Per-cycle "used"
  calculations *exclude* cancelled orders so the math stays clean.
- **Employee portal** — new `EmployeeApp` shell (orexi top bar + sub-nav),
  `cf-employee-home` endpoint (active benefits with current-cycle used /
  remaining + recent orders + matched vendors), four pages: Home (greeting +
  balance cards with cycle progress + vendor CTAs + recent orders),
  Orders (full history table), Vendors (card grid linking out to GO),
  Profile (details + lang toggle + sign-out).
  Cycle window helper handles monthly / weekly / daily / one_time.
- **Invoices** — `cf-invoices` derives (vendor × month) buckets from
  `orders.benefit_applied` (excluding cancelled). `InvoicesPage` at
  `/company/invoices` with KPI cards + monthly groups + per-vendor rows +
  current/open status pills. Side-nav entry added under Finance.
- **Bulk assign-benefit** — Employees roster floating toolbar now has an
  "Assign benefit" dropdown listing active benefits; click → POSTs
  `cf-benefit-assign target=employees` for selected ids.
- **Archive button on benefit cards** — hover-reveal × on each card flips
  status via new `cf-benefits PATCH { status }`. Archive tab already filters.
- **Recharts swap** — added `recharts@^2.13.0`, new `src/lib/specCharts.tsx`
  with `SpendChart` (stacked benefit + extra bar chart, custom orexi-styled
  tooltip). Replaces Sparkbars on Dashboard, also added to Reports Overview
  tab.
- **Activity log** — `_shared/activity.ts` helper (fire-and-forget),
  `cf-activity` endpoint (GET list). Instrumented: benefit created/updated/
  archived/reactivated, benefit assigned (all + employees) / unassigned,
  employee created / updated / activated / deactivated / bulk_imported,
  group created / updated / archived. Dashboard's Activity card now shows
  these events (falls back to recent orders if none yet). New
  `/company/activity` page with full feed.
- **CSV export** — `src/lib/csv.ts` (UTF-8 BOM, proper quoting). Buttons
  added on Employees roster (filtered) + Reports Per-employee + Reports
  Orders.

**Notes for next session:**
- **Real top-up scheduler (deferred deliberately):** with the webhook now
  feeding orders in real time, the scheduler's role shifts to (a) creating
  / updating GO vouchers based on benefit_rules and (b) daily reconciliation
  vs GO's order set. I'm holding the flip of `CF_TOPUPS_DRY_RUN` until
  Ioustinos has wired the webhook on the Queensway store and we've observed
  a few real ORDER_* payload shapes — the actual GO event field names firm
  up the parser without guesswork. Plan when ready:
  1. Observe 10-20 real webhook payloads in `webhook_events`.
  2. Refine `parseOrder` field-name fallbacks if needed.
  3. Implement GO voucher CRUD client (mint / top-up / read balance) in
     `_shared/gonnaorder.ts` (currently only orders search exists).
  4. Refactor `cf-scheduled-sync` from "pull orders" to "two passes —
     reconcile orders + mint/top-up vouchers from `benefit_rules` anchor".
  5. Test on one Queensway employee for 1 cycle with `CF_TOPUPS_DRY_RUN=true`
     (already on). Diff intended vs actual.
  6. Flip flag for that one employee, observe for 24h.
  7. Roll out company-wide.
- **Auth gap (Brevo not wired):** the `setup-transactional-emails` skill has
  the full Brevo + Supabase walkthrough (~15 min hands-on + 24h DNS). CF
  currently uses Supabase's built-in mailer which only delivers to team
  members. Plus: login page is bare-bones, no forgot-password, no magic-link.
  Punch list documented in the round-5 chat response.

**Verify:** 4 deploys this round push. `tsc -b` clean for every touched file
(only pre-existing `cf-explain.ts` error remains). Esbuild bundle 3.3 MB
(recharts adds ~1 MB; still acceptable for B2B desktop). Migration 18 + 17 +
16 applied in earlier rounds today.

---

## 2026-05-26 (round 4) — Reports v2 + bulk actions + Vendor detail + Groups end-to-end

**Status:** Done (live on main, commit `6abaca5`)

**What:**
- **Reports v2** — KPI cards (orders / total spend / benefit % / extra),
  date-range filter with 7/30/90-day presets, three tabs (Overview per-day,
  Per employee, Orders), search on the latter two, footers that sum the
  filtered values. Same `cf-report` data contract.
- **Bulk actions on Employees roster** — row checkboxes are real now; header
  checkbox toggles all visible; floating dark action bar appears with
  Activate / Deactivate / Clear; sequential PATCH with success/failure
  summary.
- **Vendor detail page** — `cf-vendors` got `GET ?id=` returning the agreement
  + 90-day totals + top 10 orderers + recent orders for that
  (company × vendor) pair. New `VendorDetailPage` at `/company/vendors/:id`
  with header card, 4 KPIs (orders / spend / benefit % / active users),
  Agreement details + Top orderers side panels, Recent orders table. Vendor
  cards on the index now link to it.
- **Groups end-to-end** —
  - **Migration 17 applied** to Supabase (groups table per-company, unique
    code, name_el/en, status, is_system; FK from employees.group_id; seeded
    one `ALL` is_system row per company). Saved locally as
    `supabase/migrations/17_groups.sql`.
  - `cf-groups` endpoint: GET (list w/ people counts; `ALL` auto-counts all
    active employees), POST, PATCH, DELETE (soft-archive). System groups
    protected.
  - `GroupsPage` (new) at `/company/groups` — list with code chip, people
    count, status pill; inline create form; archive button; system-group
    lock.
  - `BenefitEditPage` — "Specific group" assignment is **real now**. Loads
    cf-groups, shows multi-select chips with member counts. On save with
    mode=group, expands selected groups → union of member employee ids and
    posts via cf-benefit-assign target=`employees`. Removed "coming soon".
  - SideNav: Groups entry added under Management.

**Notes:**
- 14 functions now (`cf-groups` is new). `tsc -b` clean for all touched
  files; esbuild bundle 2.24 MB.
- Active employees still have `group_id = null` — once Ioustinos creates a
  real group (e.g. ENG) and patches employees to it, the picker count will
  reflect.

---

## 2026-05-26 (round 3) — Top-up anchor persisted end-to-end, employee detail enriched, Settings to spec

**Status:** Done (live on main, commit `7c4d70f`)

**What:**
- **Migration 16 applied** to Supabase (anchor cols on `benefit_rules`:
  `topup_dom`, `topup_dom_eom`, `topup_dow`, `topup_time`). Ioustinos explicitly
  approved by saying "go" in chat after the plan was listed.
- **Anchor wired end-to-end.** `cf-benefits` POST + PUT now run
  `normAnchor(cadence)` so only the fields relevant to the chosen cadence are
  stored (monthly→dom or eom; weekly→dow; daily/one_time→time only). GET single
  + list return the 4 cols. `BenefitEditPage` loads them on edit and includes
  them in the save payload. The scheduler can now read the real anchor (still
  in dry-run via `CF_TOPUPS_DRY_RUN`).
- **Employee detail page is real.** `cf-employees` got a new `GET ?id=` that
  returns the employee + active assignments (with benefit name + cadence) +
  last 30 orders (with vendor name). `EmployeeEditPage` edit mode now loads
  via that endpoint and shows: Status section (Active/Deactivate), Assigned
  benefits list (× to unassign — live), Recent orders table (date / vendor /
  total / benefit / extra). Office label rendered in the page header.
- **`cf-benefit-assign` DELETE** — soft-unassigns (`unassigned_at = now()`)
  with company-admin tenant check via `benefits.company_id`.
- **SettingsPage** rebuilt to `page_co_profile`: FormSection-based Basic info
  (name + VAT + status pill), Billing (email), Offices list with default pill
  and address. Sticky save bar with dirty state and inline validation. Same
  cf-company GET/PATCH contract, no schema change.

**Notes:**
- Three deploys in this run (`855bdf6` → `be538ad` → `a021df5` → `7c4d70f`),
  all green; 13 functions live; `*/30` sync cron intact; secret scan clean
  on each.

---

## 2026-05-26 (round 2) — Demo benefits seeded, dashboard chart fixed, Employees + Vendors rebuilt to spec

**Status:** Done (live on main)

**Why:** Ioustinos opened the site and saw two issues — the dashboard "only
pulled a few days" of data, and there were no benefits visible — plus he
explicitly asked to keep building ("you should not have paused before doing
employees… build as much as you can").

**What:**
- **Demo benefits seeded** (direct SQL, atomic CTE, idempotent): one
  *"Καθημερινό γεύμα / Daily meal · €5/day, Mon–Fri, reset"* benefit per
  company (Queensway, Vsltec, Paricom) + rule rows + active assignments to all
  active employees (63 total). Matches the observed €4.67–€5 avg benefit per
  order in the synced data. So the Benefits page now shows a real card per
  company and the roster shows `1` in the benefits column.
- **Dashboard chart fixed.** Was hardcoded to last-30-days from today; data
  spans Mar 2 → May 25 (51 days with orders). Rebuilt as `buildSeries(trend,
  from)`: continuous daily window from the earliest order date through today,
  zero-filled. Window total + date labels follow the real range.
- **EmployeesPage** rebuilt to `page_co_employees`: header w/ Invite + Import
  CSV buttons, segmented status tabs (All/Active/Invited/Inactive with live
  counts), search, sortable table (name + avatar + email, office, benefits
  count chip, lifetime-used spend, status pill), row click → edit, status
  toggle inline, empty state, footer summing the filtered spend.
- **EmployeeEditPage** (new) at `/company/employees/new` and `/:id`:
  One-person form + CSV-import mode toggle (also via `?mode=csv`). Edit mode
  loads the employee, adds a Status section (Active/Deactivate) and a Summary
  card (active benefits + total used). Uses PATCH for updates.
- **VendorsPage** rebuilt to `page_co_vendors`: 3 KPI cards
  (partners/active/GO-connected with %), search, 2-col card grid with shop
  icon, legal name, toned tag chips, big discount % with applies-to caption,
  delivery windows, sticker mode, containers, GO store id, connected/pending
  pill.
- **cf-employees GET** now joins `company_offices` and aggregates
  `benefits_count` + lifetime `spend` per employee — so the roster table is
  real data, not stubbed.
- **cf-dashboard GET** now returns `recent[]` (already shipped earlier this
  day, used by the dashboard activity feed).

**Notes:**
- Three deploys to main today: `855bdf6`, `be538ad`, `a021df5` — all green.
- Branding: header reads "orexi" (matches spec). Confirmed by Ioustinos.
- Migration 16 (anchor cols) still local-only, awaiting approval.
- Groups still placeholder; system needs a groups table + UI to graduate the
  "Specific group" benefit-assignment mode.
- Per-row checkboxes in the roster are visual only — no bulk-action toolbar yet.

---

## 2026-05-26 — Matched the orexi spec for real: design-system primitives + spec-faithful Dashboard, Benefits list & full Benefit editor

**Status:** Done (live on main) · one follow-up needing approval (migration 16)
**Linked tickets:** CF-33, CF-34 (benefits), CF-37 (dashboard)

**Why:** The first company panel worked but didn't *look* like the orexi spec
(`public/spec/index.html`) — it had the theme but different layouts, and the
benefit creation was a flat form, not the spec's multi-section editor with its
embedded logic. Ioustinos was explicit: "MATCH the spec site we built… not only
replicate layouts but assumed/described functionality and wiring. the benefits
have so many different options and a whole logic embedded." Built overnight on
the standing autonomy grant.

**What:**
- **`src/lib/specui.tsx`** — ported the orexi design-system primitives to React:
  `Icon` (same SVG path set), `PlateMark`, `Pill`, `Btn`, `KPI` (left tone bar via
  `var(--tone)`), `FormSection`, `Field`, `RadioCard`, `Sparkbars` (benefit+extra
  stacked), `ActIcon`, `money`/`moneyFull`. Class strings copied from the spec.
- **`CompanyApp` shell** — spec header (plate logo + "orexi" wordmark + Beta pill +
  EL/EN segmented toggle + avatar dropdown w/ sign-out) and the grouped sidebar
  (Overview / Management / Finance / Settings) with icons + active states. New
  routes: `/company/benefits/new` and `/company/benefits/:id`.
- **CompanyDashboard** — rebuilt to `page_co_dashboard`: greeting + 4 KPI cards +
  30-day stacked sparkbars (continuous window, zero-filled) + live activity feed +
  quick-action cards. `cf-dashboard` now also returns `recent[]` (last 8 orders).
- **BenefitsPage** — rebuilt to `page_co_benefits`: header + New-benefit button,
  Active/Archived tabs, 2-col card grid (type, carryover badge, amount, cadence,
  assigned count, computed next-top-up), empty state.
- **BenefitEditPage** (new) — the centerpiece, `page_co_benefit_edit` with the
  embedded logic: Basics; Amount & cadence with the **cadence-dependent anchor
  panel** (monthly day-of-month + "last day"; weekly day picker; daily time; one-off
  date) + live **preview** string + carryover radio cards; Usage rules (daily cap,
  per-order min/max, days-of-week pills); Assignment (all / group / pick) with a
  **live searchable employee picker**, selected-chips, select-all/clear, and a
  **people + cost/cycle preview**; Validity; sticky save bar with dirty state.
  Create + edit modes, wired to `cf-benefits` (POST/PUT) and `cf-benefit-assign`.
- **Backend:** `cf-benefits` now persists the full option set (description, daily_cap,
  per_order_min/max, days_of_week, valid_to) and supports `GET ?id=` (single +
  assigned employee ids) and `PUT` (update + rule upsert). `cf-benefit-assign`
  gained `target='employees'` (id list) for the picker.

**Notes for next session:**
- **Migration 16 is written but NOT applied** (`supabase/migrations/16_benefit_rules_anchor.sql`).
  It adds `topup_dom / topup_dom_eom / topup_dow / topup_time` to `benefit_rules`.
  The benefit editor *captures* the anchor and shows the preview, but the anchor is
  **not persisted yet** — needs Ioustinos's approval (Show Before Execute), then wire
  the 4 fields into `cf-benefits` POST/PUT + the form payload. Cosmetic until the
  scheduler leaves dry-run (`CF_TOPUPS_DRY_RUN`).
- **Branding:** header now shows "orexi" (matching the spec) rather than "Company
  Fooding". Trivial to flip back if the rebrand timing changes.
- **Groups:** the Assignment "Specific group" card is present for spec parity but
  shows a "coming soon" state — no groups table/UI yet (employees have `group_id`
  but it's unpopulated). All + pick are fully wired.
- **Verify:** `tsc -b` clean for all touched files (only pre-existing `cf-explain.ts`
  error remains, non-gating since build = `vite build`). Full app bundles clean via
  esbuild. Deploy `855bdf6` on main → Netlify state `ready`, 13 functions live,
  `*/30` sync cron intact. The sandbox can't run `vite build` itself (mounted
  node_modules is macOS-native; rolldown/esbuild binaries are darwin) — Netlify's
  linux runner builds fine.

---

## 2026-05-25 — Company panel built & live (dashboard, employees, benefits, vendors, settings, reports)

**Status:** Done
**Linked tickets:** CF-4, CF-33, CF-34, CF-35, CF-37, CF-67

**Why:** The deployed app was shells; Ioustinos wants a real, clicking company
experience to put in front of customers (Queensway) within a week — add
employees, create benefits, pull GonnaOrder data, see a live report. Built it
overnight on full initiative per his "GO, build for me" instruction.

**What — the orexi design, made real on the CF stack, wired to Supabase:**
- **Design system:** orexi theme (colors + Fraunces/Inter) via Tailwind CDN in index.html
  (CDN for beta; migrate to a PostCSS build before prod).
- **Company switcher:** `useCompanyStore` + `cf-companies` fn. super_admin picks any of the
  3 companies; company_admin is locked to their own. Lives in the company top bar.
- **Pages (all under /company, orexi-styled, live data):**
  - Dashboard — `cf-dashboard`: KPIs, spend trend, by-weekday, top users, by-vendor.
  - Reports — `cf-report` (company-scoped): totals + per-employee + order log + date filter.
  - Employees — `cf-employees`: list, single add (email validation), **bulk CSV import**,
    activate/deactivate. Voucher code = GO link.
  - Benefits — `cf-benefits`: list + create (writes benefit + benefit_rules), assigned count,
    **assign-to-all-employees** via `cf-benefit-assign` (idempotent; sets voucher code).
  - Vendors — `cf-vendors`: read-only cards (discount, agreement terms, GO store, delivery).
  - Settings — `cf-company`: editable company profile + offices list.
- **Auth/routing:** super_admin allowed into /company; login routes admins to /company.

**New functions (13 total now live):** cf-companies, cf-company, cf-dashboard, cf-employees,
cf-benefits, cf-benefit-assign, cf-vendors (+ earlier cf-me, cf-report, cf-ping,
cf-sync-gonnaorder, cf-scheduled-sync, cf-explain).

**Deploys:** main `2232ccd` (core) → `d30022e` (vendors+settings) → `aa76dbf` (bulk import +
assignment). All green, secret scan clean, scheduled sync still registered.

**Notes:**
- Could NOT runtime-test the UI from the sandbox (egress blocks the Netlify site). Builds are
  green and schemas were verified before each function; first human click-through is the real test.
- Benefit assignment writes `benefit_assignments` rows but does NOT mint real GonnaOrder
  vouchers yet (that's the scheduler/n8n side). For the demo, assignment + voucher-code linkage
  is enough to show the loop.
- Admin (super-admin platform) pages remain placeholders except /admin/reports — the company
  side was the priority.
- Tailwind CDN shows a console "not for production" warning — fine for beta, swap to PostCSS build later.

---

## 2026-05-25 — Reports in-app: real auth role resolution + admin reports page (live data)

**Status:** Done
**Linked tickets:** CF-12, CF-37

**Why:** The frontend was a shell — logging in resolved no role (RoleGuard
couldn't admit anyone) and there was no reports screen, so the Queensway data
was only visible via Supabase/PDF. Goal: log in → see the live report in the app.

**What:**
- `_shared/auth.ts` — real `getCaller()`: resolves role via service-role queries
  (cf_admins → super_admin, company_users → company_admin+companyId, employees →
  employee). Single source of truth for "who is calling".
- `cf-me.ts` — GET, returns the caller's resolved identity. Browser calls it after
  login so role resolution stays server-side (no client RLS dependency).
- `cf-report.ts` — GET, admin-gated. Aggregates orders into totals / perCompany /
  perEmployee / perDay / order-log JSON. super_admin sees all companies;
  company_admin locked to own company. Service-role read, authz via getCaller.
- `useAuthStore.ts` — `resolveAppUser()` now calls `/api/cf-me` (was a null stub).
- `pages/admin/ReportsPage.tsx` — renders the report (totals cards + 4 tables) with
  a date-range filter. Wired into AdminApp at `/admin/reports` + nav link.
- `LoginPage.tsx` — post-login redirect by role (super_admin → /admin/reports).
- Seeded `ioustinos@wecook.gr` into auth.users (+ identity, email pre-confirmed),
  auto-linked the 3 company_users via the handle_new_user trigger, seeded cf_admins
  as cf_owner (super_admin).

**Notes:**
- This is the real CF-12 (auth) + CF-37 (reports) work, previously only scaffolded.
- `cf-report` aggregates in-memory from up to 5000 order rows — fine at current scale;
  move to SQL GROUP BY / an RPC if order volume grows large.
- Other admin pages (Companies, Vendors, Invoices, Settings) are still Placeholders.

---

## 2026-05-25 — GonnaOrder scheduled sync live in production (every 30 min)

**Status:** Done
**Linked tickets:** CF-48, CF-75

**Why:** Reports need to reflect recent GonnaOrder activity without anyone
manually triggering a sync. A server-side scheduler keeps the `orders` mirror
relatively live.

**What:**
- `netlify/functions/_shared/syncGonnaOrder.ts` — extracted `runSync()` core from
  cf-sync-gonnaorder so the HTTP endpoint and the scheduled job share identical logic.
- `netlify/functions/cf-scheduled-sync.ts` — Netlify Scheduled Function, cron
  `*/30 * * * *` (UTC). Calls `runSync({ since: 3 days ago, dryRun: false })`. No HTTP
  auth (invoked internally by Netlify's scheduler). 3-day lookback covers late/amended
  orders; idempotent upsert makes overlap harmless. Stores `raw_payload` for new orders.
- `cf-sync-gonnaorder.ts` — slimmed to the HTTP wrapper + admin-token auth, delegates to
  shared `runSync`.
- Pushed to `dev` (`126453a`) then to `main` (`c94eb65`). Production deploy `6a13f83a`
  green; Netlify registered `function_schedules: [{cron: "*/30 * * * *", name:
  "cf-scheduled-sync"}]`. First automatic run 2026-05-25 07:30 UTC.

**Notes:**
- **Netlify runs scheduled functions ONLY on the production deploy** — never on branch/
  preview deploys. Confirmed: dev branch deploys aren't enabled on this site anyway
  (`dev--company-fooding.netlify.app` 404s), so verification happened directly on main.
- This is "relatively live", not real-time. For true real-time, switch to GonnaOrder
  webhooks (CF-47) — the scheduled pull is the pragmatic v1.
- Watch runs: Netlify → Functions → cf-scheduled-sync → Logs. Each logs
  `[cf-scheduled-sync] done {...totals} since <date>`.

---

## 2026-05-15 — Retroactive setup-tech-stack catch-up: PROJECT_LOG, .auto-memory, redirect fix, repo wiring

**Status:** In progress (CF-77)
**Linked tickets:** CF-77

**Why:** Project was bootstrapped without invoking the `setup-tech-stack` skill,
so a chunk of the Phase 2–5 scaffold work was missing: no `PROJECT_LOG.md`, no
`.auto-memory/` workspace files, the `/api/*` redirect was misplaced in
`netlify.toml` instead of `public/_redirects`, the Netlify site wasn't linked
to the GitHub repo, and the `.env.example` referenced the wrong GonnaOrder env
vars. Doing the retrofit now so future sessions inherit a clean baseline.

**What (so far):**
- `public/_redirects` — added `/api/* → /.netlify/functions/:splat 200` BEFORE the SPA fallback (per conventions.md, `_redirects` evaluates BEFORE `netlify.toml`)
- `netlify.toml` — stripped the `/api/*` redirect (now empty of `[[redirects]]` blocks)
- `.env.example` — replaced `GONNAORDER_API_KEY` / `GONNAORDER_WEBHOOK_SECRET` (wrong — GO uses login+JWT) with `GONNAORDER_USERNAME` / `GONNAORDER_PASSWORD`. Added `CF_ADMIN_TOKEN` placeholder. Fixed `GONNAORDER_API_BASE` to the correct host `https://admin.gonnaorder.com/api/v1`.
- `.gitignore` — added `.auto-memory/` (contains `github_credentials.sh` with the PAT — must never be committed)
- `.auto-memory/github_credentials.sh` — populated with the fine-grained PAT for `ioustinos/company-fooding` (chmod 600, gitignored)
- `.auto-memory/project_company-fooding_*.md` — context, infra_details, workflow files seeded with current IDs (Supabase project, Netlify site, Linear team/project, repo URL)
- `PROJECT_LOG.md` — this file
- `CLAUDE.md` — Infrastructure section refreshed with the current Supabase project ID, Netlify site ID, and GitHub repo URL

**Remaining (in this retro):**
- First push of tonight's work via FUSE-safe `GIT_DIR`/`GIT_WORK_TREE` pattern
- Link Netlify site to `ioustinos/company-fooding` GitHub repo (currently unlinked — manual deploys only)
- Smoke test `https://company-fooding.netlify.app/api/cf-ping` after first prod deploy

**Notes:**
- The `setup-tech-stack` skill at `…/rpm/plugin_*/skills/setup-tech-stack/` is read-only from my sandbox; a patch for section 2B.2 (Classic → fine-grained PAT preference) is in `scripts/skill-patches/manual-checkpoints-2B.2-fine-grained-PAT.md` for Ioustinos to apply to the plugin source manually.

---

## 2026-05-15 — Queensway Group: first-customer onboarding + Mar–May orders backfill

**Status:** Done
**Linked tickets:** CF-70, CF-71, CF-72, CF-73, CF-74, CF-75

**Why:** First real customer in CF — Wecook (vendor) onboards Queensway Group, a
holding-style customer with three sister legal entities (Queensway Navigation,
Paricom, Vsltec) that share one office, one canteen, and one GonnaOrder store
but invoice separately. We needed Mar 2 → today's historical orders in CF's
`orders` table to produce a first invoicing report.

**What:**
- **3 new migrations:**
  - Migration 13 — `vendors.gonnaorder_merchant_id` dropped (Base44-era column, doesn't map to GO's actual model; GO's parent-store concept deferred until needed)
  - Migration 14 — `employees.email` nullable + `(company_id, lower(external_ref))` unique partial index (voucher code is primary identifier for orgs without per-employee emails)
  - Migration 15 — `agreement_shops` uniqueness scoped per-agreement instead of globally per shop (allows the same GO store to serve multiple legal entities)
- **Seeded customer data:** Wecook vendor (5% discount on benefit_price, tags `[daily, cooked, healthy, traditional]`), 3 companies, 1 shared office, 3 matchmaking agreements all pointing to GO shop `5677`, 63 employees, `ioustinos@wecook.gr` as company_admin (invited) on each company.
- **Real GonnaOrder client** in `netlify/functions/_shared/gonnaorder.ts` (replaces the stub): login-then-JWT auth (no static API key), `listOrders` paginated with sort+early-stop on `since`, 401 retry. Handles all 3 GO response shapes (array / `{data}` / `{content}`).
- **Field mapper** `netlify/functions/_shared/parseGonnaOrder.ts` — GO → CF row, money × 100 + `Math.round` for cents, Europe/Athens for delivery date/time, `CLOSED` → `delivered` status mapping.
- **`cf-sync-gonnaorder` Netlify function** — `POST /api/cf-sync-gonnaorder` body `{ since, shopId?, dryRun? }`, defaults dryRun=true, gated on `X-CF-Admin-Token` header (temporary until JWT super-admin role lands per CF-12).
- **587 historical orders backfilled** via `scripts/sql/upsert-go-orders.sql` (idempotent INSERT ON CONFLICT). 100% matched to employees. Per-company totals (gross / benefit / topup): Queensway Navigation 474 orders €3019.50 / €2213.50 / €806.00; Vsltec 101 orders €706.00 / €483.50 / €222.50; Paricom 12 orders €105.50 / €60.00 / €45.50.
- **Queensway PDF report** at `reports/queensway-report.pdf` — cover with totals, per-company invoice summary, per-employee breakdown, daily activity, full 587-row order log. Brand colors per `wecook.gr` palette.

**Notes:**
- `order_items` was NOT populated — GO's `/orders/search` returns order headers only; per-order GET needed for line items. Filed as CF-76 (Todo).
- `raw_payload` was dropped from the bulk insert to keep batch SQL under MCP token limits. Available via re-sync if needed (the JSON dump from `scripts/fetch-go-orders.py` is the source of truth).
- The sync function was bypassed for the backfill (driven from this session via Supabase MCP + scripts/sql instead). Function exists and works; full deploy + smoke test pending.
- `reports/` folder added to `.gitignore` — generated artifacts.

---

## 2026-05-15 — GonnaOrder integration architectural review

**Status:** Done
**Linked tickets:** CF-70, CF-72

**Why:** Original schema baked in assumptions from Base44 (a single-tenant
predecessor) that don't generalize to multi-customer CF. Two concrete
mismatches surfaced when onboarding Queensway: (1) `vendors.gonnaorder_merchant_id`
implied one GO merchant ID per vendor, but GO's actual entity for our use case
is the store (= vendor × company relationship); (2) `agreement_shops.gonnaorder_shop_id`
was globally unique, which blocks the common case of one canteen serving
multiple sister companies that invoice separately.

**What (decisions, not code — code is in the migrations log entry above):**
- A GonnaOrder "store" represents a single (vendor × company) relationship. The store id lives on `agreement_shops.gonnaorder_shop_id` (already correct).
- GO has a parent-store concept that owns child stores. CF defers modelling it until needed (menu inheritance, cross-store list queries). When we add it, it'll be a deliberate column (e.g. `gonnaorder_parent_store_id`), not the catch-all merchant_id.
- One GO store can be referenced by multiple matchmaking_agreements (one per CF company sharing the canteen). Order ingestion routes by `employee → company`, not by walking store back to agreement.

**Notes:**
- Memory file: `project_cf_gonnaorder_store_model.md` documents the decision.
- Order ingestion code (`cf-sync-gonnaorder.ts`) implements the routing.
- SPEC.md §4.3 still says "unique across platform" for `agreement_shops.gonnaorder_shop_id` — flagged for a future doc-fix ticket.
