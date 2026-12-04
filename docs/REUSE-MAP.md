# Orexis · Reuse map

**Last sweep:** `dev` 40c01f5 · `caterplan` aa9b11c · 2026-12-04 · QA (first run)
**Updated:** 2026-12-04 for CF-114 (c0d9954), CF-116 (85a7630), CF-115 (316958e) — all three live on production (`main` 316958e); CF-119 (473985d) on `dev`.
**Merge plans:** `docs/REUSE-PROPOSALS.md` (P = merge, D = delete, C = bug or decision).

**How to use it.** Before you write a function, component, hook, style, RPC or column, find its job
here. If the job is listed, use the piece in «Canonical». If that piece lacks something, add a
parameter to it. If the job is not listed, search the code graph by what the code does, not by name.
A new piece adds its row here in the same commit. QA rejects a diff that adds a second piece for a
job this map already has.

**Counts.** `G` = code graph (codebase-memory-mcp, distinct calling symbols, indexed at the shas
above). `g` = grep (files that use it, the defining file not counted). Netlify functions are called by
URL, so their callers are grep counts of the URL string. Line numbers are at 40c01f5.
**Size:** 101 jobs mapped (§1–9); 92 of them have one or more twins or copies alive (Twins column
not empty). Most are small UI copies; the costly ones are in REUSE-PROPOSALS Part A, top rows.
**Not settled** = QA cannot pick the canonical piece from the evidence; the question is in
REUSE-PROPOSALS Part C.

---

## 1 · Front end — helpers (`src/lib`)

| Job | Canonical — use this | Twins still alive | For new work |
|---|---|---|---|
| Format money (cents → €) | `src/lib/specui.tsx` · `moneyFull(c, lang)` · G18 | `src/lib/helpers.ts:2` `fmtMoney` · G1 (admin ReportsPage; no null guard) · `specui.tsx:21` `money` · 0 · inline `(c/100).toFixed(2)`: `invoicePdf.ts:137`, `admin/CompaniesReportPage.tsx:76`, `company/EmployeesPage.tsx:298`, `company/CompanyReportsPage.tsx:328,332`, `company/BenefitEditPage.tsx:114`, `company/DealTerms.tsx:22` `euros` · raw `{discount} €` `VouchersHealthPage.tsx:123` · server label `cf-report.ts:171` | `moneyFull`. CSV / input values: add `centsToEurStr` beside it (P6). CLAUDE.md still names `fmtMoney`: wrong |
| Read euros the user typed → cents | `src/pages/company/DealTerms.tsx:23` `cents()` (accepts «6,50») · 1 | `BenefitEditPage.tsx:200` `Number(amount)` (rejects «6,50») · `BenefitEditPage.tsx:36` `centsToEur` (twin of `euros`) | Move `cents()` to `src/lib` (P6) |
| Today as a business date (Europe/Athens) | **Not settled — no correct client piece.** Server: `netlify/functions/_shared/dealRulesValidate.ts:109` `athensToday` · G2 | UTC `new Date().toISOString().slice(0,10)` · 12 client sites: `admin/ReportsPage.tsx:49`, `admin/CompaniesReportPage.tsx:24`, `invoicePdf.ts:161`, `CompanyReportsPage.tsx:38,57`, `ReconcilePage.tsx:230-231`, `DealTerms.tsx:70`, `InvoicesPage.tsx:49,192`, `BenefitEditPage.tsx:64,77`, `EmployeesPage.tsx:154`, `BenefitsPage.tsx:23,26` · local-time builders `CompanyDashboard.tsx:52` `fmtDate`, `CompanyReportsPage.tsx:67` `fmt` · `helpers.ts:13` `isoDate` (browser local, 0 outside callers) | Client `athensToday()` copied from the server one, in a new `src/lib/dates.ts` (P1) |
| Format a calendar day | **Not settled.** Best: `src/lib/dealRuleText.ts:42` `fmtDate` (noon-UTC, cannot shift a day; private) | `specCharts.tsx:15` `fmtLong` · `CompanyDashboard.tsx:35` `fmtShort` · inline `BenefitsPage.tsx:154` · `toLocaleString` in Activity:71, Topups:84,140, WebhookEvents:66 · locale ternary `lang==='el'?'el-GR':'en-GB'` ×17 in 11 files | `fmtDay(iso, lang, style)` in `src/lib/dates.ts` (P1) |
| Format a month | `src/lib/invoicePdf.ts:28` `monthLabel` · 1 | `InvoicesPage.tsx:32` `monthLabel` (character-for-character copy) · `specCharts.tsx:85` short variant | `monthLabel` in `src/lib/dates.ts` (P1) |
| «Time ago» + activity kind | `ActivityPage.tsx:15` `relTime`, `:9` `actKind` | `CompanyDashboard.tsx:87` `relTime`, `:80` `actKind` (copies) | Move both to `src/lib` (P18) |
| Add days / date math (client) | none used | `helpers.ts:20` `addDays` (local time, 0 callers) | Use `src/lib/dates.ts` (P1) |
| Translate text | De facto: inline `const L = (el, en) => …` · 36 copies in 32 files (g) | `src/lib/translations.ts:24` `makeTr` · G3 (2 in dead files, live only in NotFound; 9 of 15 keys unused) · 99 inline `lang==='el' ?` ternaries | `useL()` hook in `src/lib` (P7). Until then: `L(el, en)` |
| Call a Netlify function from the browser | **none** — 52 raw `fetch(` in 25 files (g), each builds `authorization: Bearer` | error idioms: `b.error \|\| \`HTTP ${status}\`` ×~36 · `admin/ReportsPage.tsx:62` `Report request failed (n)` (not readable by `friendlyError`) · silent `if (r.ok)` in Employees:92,111, Benefits:62, Groups:66, BenefitEdit:214-218, Invoices:71 | `api(path, {method, body})` in `src/lib` that throws `HTTP n` (P5) |
| Turn an error into a message | `src/lib/specui.tsx` · `friendlyError` · G12 | raw `e.message` in Topups:39, VouchersHealth:33, WebhookEvents:31, Reconcile:249, EmployeeEdit:72, Employees:80; all employee / admin / auth pages | `friendlyError` (P5) |
| CSV export | `src/lib/csv.ts` · `downloadCsv` · G3 | `EmployeeEditPage.tsx:155` `downloadSampleCsv` (no BOM → Excel breaks Greek) | `downloadCsv` (P18) |
| PDF export | `src/lib/invoicePdf.ts` · `downloadInvoicePdf` · 1 | — | `downloadInvoicePdf` (see C22) |
| Deal-rule text | `src/lib/dealRuleText.ts` · `ruleSentence` G3, `ruleState` G4, `ruleDates` G2, `ruleShort` G1, `KIND_LABEL` G2 | server `cf-report.ts:170` `minimum_label` (English, own format) · `DealRule`/`RuleKind` types re-declared from `_shared/dealRulesCore.ts` | `dealRuleText`; send raw rule fields from the server (P16) |
| Benefit cadence label / unwrap rule | `BenefitsPage.tsx:16` `ruleOf`, `:65` `cadenceLabel` | `BenefitEditPage.tsx:150` `cadenceLabel` · inline EmployeeEdit:275,322 · `Array.isArray(b.benefit_rules)` ×4 in 3 files | Move to `src/lib` (P18) |
| Initials for an avatar | `EmployeesPage.tsx:20` `initials` (word initials) | `BenefitEditPage.tsx:229` (no fallback) · first-2-chars in `AdminApp.tsx:14`, `CompanyApp.tsx:31`, `EmployeeApp.tsx:15` · `EmployeeProfilePage.tsx:30` | Move to `src/lib` (P8) |
| Greeting by hour | none | `EmployeeHomePage.tsx:47` = `CompanyDashboard.tsx:97` | Move to `src/lib` (P18) |
| GO store link | none | `https://gonnaorder.com/${shop_ids[0]}` in `EmployeeHomePage.tsx:126`, `EmployeeVendorsPage.tsx:67` | `goStoreUrl()` in `src/lib` (P18) |
| Status → tone + label | `Pill` (G12) for the drawing | per-page maps: Employees:226-228, EmployeeEdit:216, Groups:152, DealTerms `stateTone`/`stateLabel`, Invoices:272, Topups:125-132 · `status==='active'?'success':'neutral'` ×7 · raw untranslated enums in EmployeeOrders:65, EmployeeProfile:49, CompaniesReport:125, VendorDetail:69, Settings:176 | `<StatusPill kind status>` with bilingual maps (P10) |

## 2 · Front end — components and screens

| Job | Canonical — use this | Twins still alive | For new work |
|---|---|---|---|
| Button | `specui.tsx` · `Btn` · G14 | full-width auth button ×4 (`LoginPage.tsx:67,96`, `ForgotPasswordPage.tsx:44`, `ResetPasswordPage.tsx:87`) · plain `<button>` `admin/ReportsPage.tsx:92` | `Btn` (add `full`, `title`; P10) |
| Text input / select | `specui.tsx` · `Field` G7 + `txtInputCls` G7 / `selectCls` G2 | literal copies Login:53,59,92, Forgot:40, Reset:78,83, 9× in BenefitEdit · `EmployeeVendorsPage.tsx:53` · `EmployeeEditPage.tsx:315` puts `txtInputCls` on a `<select>` | `Field` + class constants |
| Error banner | `specui.tsx` · `ErrorBanner` · G11 | hand-made red div ×12 in company pages (Topups:97, VouchersHealth:51, Webhook:51, Reconcile:365, VendorDetail:50…) + Login:65,94, Forgot:42, Reset:85, CompaniesReport:81, EmployeeHome:55, Orders:36, Vendors:56, Profile:37 · `admin/ReportsPage.tsx:96` inline style | `ErrorBanner` + `friendlyError` (P5) |
| KPI / stat card | `specui.tsx` · `KPI` · G8 | `admin/ReportsPage.tsx:31` `card` + 6 inline stat divs · Reconcile `HeadlineCard` (expandable) · label/value pairs ×13 in Benefits, Vendors, VendorDetail, EmployeeHome | `KPI`; add `<Stat>` for the small pair (P10) |
| Badge / chip | `specui.tsx` · `Pill` · G12 | tag chip `EmployeeVendorsPage.tsx:79` · Admin/Beta badges `AdminApp.tsx:21`, `CompanyApp.tsx:44` · dot-status Benefits:133, Vendors:108 | `Pill` |
| Chart | `src/lib/specCharts.tsx` · `SpendChart` · G3 | `specui.tsx:292` `Sparkbars` (0 callers) | `SpendChart` |
| Logo mark | `PlateMark` · G2 | `pages/auth/AuthShell.tsx:19-22` inline SVG · `public/favicon.svg` | `PlateMark` + `stroke` prop |
| Loading state | **none** | «Φόρτωση…/Loading…» text in 22 files · `App.tsx:16` `Loading` (English) vs `BootSplash` · InvoicesPage shows none | `<Loading>` in `specui` (P10) |
| Empty state | **none** | dashed box in 11 files · icon-circle box in 8 files | `<EmptyState icon title sub action>` (P10) |
| Page header | **none** | same h1 class in 15 company files (responsive 26→36px) · fixed 36px in 6 (employee ×3, admin ×2, AdminApp) · `admin/ReportsPage.tsx:84`, `NotFound.tsx` plain · back link ×3 · sticky save bar ×3 | `<PageHeader title sub actions back>` (P10) |
| Segmented tabs / filter chips | **none** | 7 files: Topups, Dashboard, EmployeeEdit, Invoices, Benefits, Employees, Reports | `<Segmented>` (P10) |
| Search box | **none** | 6 files: Reports, Employees (`bg-bg`), Vendors, Groups, BenefitEdit, employee Vendors | `<SearchInput>` (P10) |
| Date-range filter | `CompanyReportsPage.tsx:54-70` (only one with presets) | Invoices:130, Reconcile:364, `admin/CompaniesReportPage.tsx:63-72`, `admin/ReportsPage.tsx:90-92` · hard-coded default `'2026-03-01'` in 3 pages · `setPreset` uses UTC, `setMonthPreset` local | `<DateRange>` (P10) |
| Table | `ReconcilePage` · `BucketTable` (only reusable one) | same thead class ×15 in 10 files · `admin/ReportsPage.tsx:37-40` inline style objects · «Showing X of Y» ×4 · sort only in Employees · no pagination anywhere | class tokens now, `<DataTable>` later (P10) |
| Confirm a destructive action | **Not settled.** Newer: inline confirm state (DealTerms `confirmDelete`, Settings `confirmDel`) | browser `confirm()` Benefits:56, Groups:60 · none at all: Employees:257 toggle, EmployeeEdit unassign | `<ConfirmInline>` (P10) |
| Reports screen over `/api/cf-report` | `src/pages/company/CompanyReportsPage.tsx` (orexi design, i18n) | `src/pages/admin/ReportsPage.tsx` (all companies; English only, inline styles) | Add an «all companies» scope to CompanyReports (P11) |
| Employee data for the 4 employee tabs | `/api/cf-employee-home` | fetched again by each of `EmployeeHomePage:38`, `EmployeeOrdersPage:21`, `EmployeeVendorsPage:27`, `EmployeeProfilePage:22` | `useEmployeeHome()` hook (P12) |
| Lists (employees / benefits / groups / company) | `useCompanyStore` for companies · G17 | employees: Employees:47, BenefitEdit:93 · benefits: Benefits:45, Employees:60, EmployeeEdit:82 · groups: Groups:33, BenefitEdit:94 · company: Settings:46, Invoices:70 · `CompanyApp.tsx:214` loads companies itself | Hooks `useBenefits(companyId)` etc. (P12) |
| Money split on screen (benefit / extra / vendor part) | server fields `orders.vendor_discount`, `vendor_loyalty`, `topup_amount` + `CompanyReportsPage.tsx:23` `vendorPart` | `CompanyDashboard.tsx:30` `extra = gross − benefit` · `EmployeeOrdersPage.tsx:59` `paid = subtotal − benefit_applied` (both wrong, C7) | Read `topup_amount` |
| Discount % on screen | server `discount_pct` / `discount_mixed` (Invoices) | `CompanyReportsPage.tsx:160` recomputes a blended % | Server fields |

## 3 · Front end — shells, sign-in, roles

| Job | Canonical — use this | Twins still alive | For new work |
|---|---|---|---|
| Land a user by role | `src/App.tsx:37` `RoleLanding` (super_admin → `/admin`) | `LoginPage.tsx:28-32` and `ResetPasswordPage.tsx:48-49` (super_admin → `/company`, C9) · `EmployeeApp.tsx:16` `isAdmin` · `Header.tsx:26` (dead) | `landingFor(role)` in `src/lib`, used by all three (P9) |
| Guard a route by role | `src/components/guards/RoleGuard.tsx` · used 3× in App | `CompanyApp.tsx:204` `SuperOnly` (defined inside render, redirects to `/company`) · `CompanyApp` `isSuper` computed 3× · diag filter `CompanyApp.tsx:124` | `RoleGuard` (fix fail-open, C10) |
| Sign in / out / magic link / reset | `src/store/useAuthStore.ts` actions (`signIn` G2, `signOut` G4, `sendMagicLink`, `requestPasswordReset`, `updatePassword`) | `ResetPasswordPage.tsx:32` calls `supabase.auth.getSession()` directly | Store actions only |
| Current user / company | `useAuthStore` (G37) via `/api/cf-me` · `useCompanyStore` (G17) | — | `session?.access_token`, `selectedId` |
| App top bar (logo, avatar, menu, sign-out) | `src/CompanyApp.tsx:25` `TopBar` (works on mobile) | `AdminApp.tsx:10` `TopBar` · `EmployeeApp.tsx:11` `TopBar` · `components/layout/Header.tsx` (dead) | One `<AppTopBar>` (P8) |
| Side nav | `src/CompanyApp.tsx:107` `SideNav` (groups, mobile drawer) | `AdminApp.tsx:56` `SideNav` (no drawer, no mobile) · `EmployeeApp.tsx:64` `SubNav` (tabs, different on purpose) | `<SideNav groups>` (P8) |
| Mobile nav open state | `CompanyApp.tsx:208` local `navOpen` | `useUIStore` `sidebarOpen`/`toggleSidebar`/`setSidebar` (0 users) | local state |
| Language toggle | none (same markup ×5) | `AdminApp.tsx:26`, `CompanyApp.tsx:72`, `EmployeeApp.tsx:31`, `auth/AuthShell.tsx:43`, `EmployeeProfilePage.tsx:72` · `Header.tsx:31` (dead) | `<LangToggle>` (P8) |

## 4 · Server — auth, requests, responses (`netlify/functions`)

| Job | Canonical — use this | Twins still alive | For new work |
|---|---|---|---|
| Who is calling | `_shared/auth.ts` · `getCaller` · G21 | DB `is_cf_admin()`, `current_company_id()`, `current_employee_id()` (RLS only; no app path reaches them; they differ: SQL checks `status='active'`, TS does not) | `getCaller(req)` |
| Require a role | `_shared/auth.ts:86` · `requireRole` · 1 caller (`cf-webhook-events`, CF-114 c0d9954) | inline `caller.role !== 'super_admin' && caller.role !== 'company_admin'` in 15 functions (activity:18, benefits:91, benefit-assign:24, companies:19, company:37, dashboard:33, deal-rules:59, employees:22, groups:23, invoices:45, reconcile:94, report:63, topups:21, vendors:33, vouchers-health:23) · super-admin-only inline: companies-report:19, sync-trigger-background:26 | `requireRole(caller, [...])` (P4) |
| Scope to the caller's company | **none shared.** Best model: `cf-groups.ts:53` `verifyOwn` | `resolveCompany` closures cf-benefits:95, cf-employees:26, cf-groups:27, cf-company:41 · inline ternary in activity:23, dashboard:40, invoices:51, reconcile:102, report:73, topups:26, vendors:94, vouchers-health:27 · load-then-compare in benefit-assign:38,63, benefits:115,225,280, company:113,136, deal-rules:68, employees:43,182, vendors:55 (~25 copies) | `scopeCompany(caller, param)` + `assertOwns(caller, companyId)` in `_shared/auth.ts` (P4) |
| Shared-secret check | **none** | `cf-sync-gonnaorder.ts:28-35` (`CF_ADMIN_TOKEN` → 401) · `cf-topups.ts:42-44` (→ 403) · `cf-gonnaorder-webhook.ts:49-61` (`CF_WEBHOOK_KEY` in the query string) | `requireSecret(req, envName)` (P4) |
| JSON / error response | `_shared/errors.ts` · `ok` G22, `errorResponse` G21, `badRequest`, `forbidden`, `methodNotAllowed` | `cf-gonnaorder-webhook.ts:41` `bad()` · `cf-scheduled-sync.ts:28,35` · `cf-sync-trigger-background.ts:22,27,33` · `cf-topups-cron.ts:21,24` · `errors.ts:44` rebuilds `jsonResponse` | `errors.ts`; export `jsonResponse` for other codes |
| Read the request body | none | `await req.json().catch(() => ({}))` ×~12 (silent `{}`) · `cf-sync-gonnaorder.ts:39` (checks content-type, 400) | Return 400 on bad JSON (P4) |
| Service-role Supabase client | `_shared/supabaseAdmin.ts` · `supabaseAdmin` · G22 | — | `supabaseAdmin()` |
| Read more than 1000 rows | **none exists** | every list read uses `.limit(N)` with N up to 50000 (C5) | `selectAll(query)` with `.range()` paging in `_shared` (P2) |
| Upsert many rows | `_shared/syncGonnaOrder.ts:204` `UPSERT_CHUNK` (private) | `cf-employees.ts:132` bulk insert one row at a time | Export `chunked(rows, n, fn)` |
| Activity log | `_shared/activity.ts` · `logActivity` · G5 | `syncGonnaOrder.ts:324` writes `audit_log` directly (write-only table, D7) | `logActivity` |
| CORS | none — every function is same-origin (`cf-explain` and its `*` CORS deleted, CF-115 316958e) | — | Same-origin; no CORS |
| Anthropic call | **none in this app** (`cf-explain` deleted, CF-115 316958e; the forecast chat is off by his decision) | `caterplan/netlify/functions/caterplan-chat.mts` (other product, other branch) | Ask the TM first; a new one needs auth + size caps (see CF-115 plan review) |

## 5 · Server — GonnaOrder

| Job | Canonical — use this | Twins still alive | For new work |
|---|---|---|---|
| GO login + token cache | `_shared/gonnaorder.ts` · `authenticate` / `ensureToken` · G3/G2 | `scripts/fetch-go-orders.py:77-84` (likely broken: reads `GONNAORDER_*` from `.env.local`) | TS client |
| GO HTTP call | `_shared/gonnaorder.ts:251` · `requestWithAuth` · G4 | `gonnaorder.ts:84` `postWithAuth` (= `requestWithAuth('POST')`) · G2 | `requestWithAuth` (P14) |
| List GO orders | `gonnaorder.ts:134` · `listOrders` · G2 (sync, reconcile) | `gonnaorder.ts:197` `getOrder` fallback page scan · `fetch-go-orders.py:87-120` | `listOrders` |
| List GO vouchers | `gonnaorder.ts:317` · `listVouchers` · G2 | `findVoucherByCode` wraps it; reads ONE page of 100 (C23) | `listVouchers` after it pages |
| Dedupe GO orders | `_shared/parseGonnaOrder.ts:138` · `dedupGoOrders` · G1 | `fetch-go-orders.py:116-120` · sync `uniqueRows` `syncGonnaOrder.ts:291` | `dedupGoOrders` |
| Parse a GO order | `_shared/parseGonnaOrder.ts` · `parseOrder` · G2 (sync, webhook) | `cf-reconcile.ts:201-217` inline (date = `wishTime.slice(0,10)` UTC; own `cents()` :74) | `parseOrder` (P15) |
| EUR → cents (server) | `parseGonnaOrder.ts:54` `eurToCents` (private) | `cf-reconcile.ts:74` `cents` · `cf-benefits.ts:64` `eurToCentsOpt` · inline cf-benefits:162,229 | Export one with `{nullable}` (P15) |
| Store ids of a company | **Not settled.** Best: `cf-reconcile.ts:108-113` (all shops, deduped) | `cf-vouchers-health.ts:33-38` (same) · `_shared/topups.ts:35` `shopIdForCompany` (first shop of first agreement only) · nested selects in cf-employee-home:132, cf-vendors | Extract the reconcile version to `_shared` (P14) |
| Match an order to an employee | `_shared/syncGonnaOrder.ts:345` · `buildEmployeeLookup` · G1 (ambiguous = no match) | `cf-reconcile.ts:127-194` (assignment codes only, first claimant wins) · `cf-vouchers-health.ts:49,61` (case-sensitive) · `_shared/topups.ts:75` (prefers assignment code) | Export `buildEmployeeLookup` (P3) |
| Store a webhook event | `cf-gonnaorder-webhook.ts:109` (dedupe `event\|uuid\|updatedAt`; a failed duplicate is processed again — CF-116 85a7630) | — | Same |
| Upsert GO orders | `_shared/syncGonnaOrder.ts` `loadSyncContext` + `upsertGoOrders` (`onConflict 'source,external_order_id'`) · sync, scheduled sync, background backfill, webhook (CF-116 85a7630) | `scripts/sql/upsert-go-orders.sql` (frozen one-off, no split columns, D5) | `runSync()`, or `loadSyncContext` + `upsertGoOrders` for a few orders |

## 6 · Server — money, dates, deal rules, reports

| Job | Canonical — use this | Twins still alive | For new work |
|---|---|---|---|
| Today in Europe/Athens (server) | `_shared/dealRulesValidate.ts:109` · `athensToday` · G2 | `parseGonnaOrder.ts:61` `isoDateAthens` (same, private) · UTC `toISOString().slice(0,10)`: companies-report:23, dashboard:39, invoices:50,75, reconcile:98-99, report:251 `isoToday`, vouchers-health:51, `_shared/topups.ts:63`, benefits:175, vendors:61 · server-local: `cf-employee-home.ts:26` | `athensToday()` moved to `_shared/dates.ts` (P1) |
| Add days, week / month bounds | `_shared/dealRulesCore.ts` · `addDays` G4, `weekStart`, `monthStart`, `periodBounds` (UTC-noon safe) | `cf-invoices.ts:36` `monthEnd` (copy of core's private one) · `cf-employee-home.ts:25` `cycleWindow` (local time) · `cf-dashboard.ts:76` weekday via `T00:00Z` | `periodBounds` + `addDays` from `_shared/dates.ts` (P1) |
| Split an order (discount / benefit / loyalty / top-up) | `_shared/dealRulesCore.ts` · `splitOrder` via `_shared/billingSplit.ts` `loadBillingSplitter` · G2 (sync, webhook) | — | `loadBillingSplitter(sb).split()` |
| Invoice amount from deal rules | `_shared/dealRulesCore.ts` · `computeInvoice` · G3 (invoices, report, reconcile) | `cf-report.ts:50` `rowDiscount` (per-row copy of `dayDiscount`) · callers feed it differently (C12) | `computeInvoice` (P16) |
| Load deal rules | `_shared/dealRules.ts` · `loadRules` · G5 | `cf-deal-rules.ts:39` `loadDealRules`, `:46` `loadRule` | `loadRules(sb, ids)` (P16) |
| Benefit cap / remaining balance | **Not settled.** Billing: `_shared/dealRules.ts:39` `loadBenefitCaps` + `benefitCapOn` (honours `daily_cap`, days of week) | `cf-employee-home.ts:96-123` (`credit_amount − used`; ignores `daily_cap`, `days_of_week`, `carryover`) | Decision C15, then one function (P13) |
| Top-up schedule (cadence, carryover, anchor) | **Not implemented** | `_shared/topups.ts` `runTopups` ignores `topup_cadence`, refreshes every assignment daily with `amount: 0` · anchor fields saved by `cf-benefits.ts:45` `normAnchor` are read by nothing | Decision C14 |
| Aggregate orders for a report | **Not settled.** Newest and richest: `cf-report.ts` | `cf-dashboard.ts:44-90` · `cf-companies-report.ts:34-49` (N+1 per company) · `cf-invoices.ts:55-90` · `cf-vendors.ts:62-83` · `cf-employees.ts:90-93` (lifetime spend) · `cf-employee-home.ts:103-110` — 7 copies; cancelled rule now ONE piece: `_shared/orders.ts` `splitCancelled` (CF-118 2b1bcee + 2d1cf28, 7 callers); `cf-employees` spend reads one page = 1,000-row cap, Queensway spend shown at about half (found 2026-12-04, P2 selectAll); per-employee key differs (`employee_id` vs `voucher_code ?? name` vs `display_name`) | Cancelled orders: always `splitCancelled` from `_shared/orders.ts` (C13 decided). Then `loadOrders(scope, from, to)` + `aggregate()` in the same file (P2) |
| Discount % per deal | `deal_rules` (`order_discount`, `catalogue_discount`) → `orders.vendor_discount` | `vendors.discount_percentage` + `discount_applies_to` (one % for all companies) · read by `cf-vendors.ts:47,101,125`, `cf-employee-home.ts:130` → `EmployeeVendorsPage.tsx:84` · `cf-reconcile.ts:396` hard-codes `applies_to` | `deal_rules` (P17; CF-97 «Close the loop on vendor.discount_percentage» is In Progress) |
| Email (Resend) | none — `RESEND_FROM_ADDRESS` is set, no code uses it | — | Build one `_shared/email.ts` when needed |

## 7 · Database (`jipkzmtkmpwsuuihghol`)

The browser makes **zero** `.from()` / `.rpc()` calls (only auth). Every read and write goes through
functions with the service role, which bypasses RLS. RLS is defence-in-depth only.

| Job | Canonical — use this | Twins still alive | For new work |
|---|---|---|---|
| Touch `updated_at` | `public.tg_set_updated_at()` · 22 triggers `set_updated_at` | none (17_groups calls `touch_updated_at()`, which does not exist → `groups` has no trigger) | `create trigger set_updated_at … execute function tg_set_updated_at()` |
| Tenant check in RLS | helpers `is_cf_admin()`, `current_company_id()`, `current_employee_id()` · 22 policies | `(select company_id from employees where id = current_employee_id())` ×4 policies | Helpers. Note: `authenticated` cannot EXECUTE them (C20) |
| GO order id | `orders.external_order_id` (numeric GO `orderId`) + unique `(source, external_order_id)` | `orders.external_uuid` (partial unique, used by reconcile) · `orders.order_token` (not unique) · `webhook_events.external_order_id` holds the **uuid** (same name, other meaning) | Upsert by `(source, external_order_id)`; match GO by `external_uuid` |
| Voucher code of an employee | **Not settled.** `employees.external_ref` (unique per company, case-insensitive) | `benefit_assignments.gonnaorder_voucher_code` (copied at assign, `cf-benefit-assign.ts:96`; read by sync, reconcile, topups, vouchers-health, employee-home) · snapshots in `benefit_topups`, `orders.voucher_code` (fine) | Decision C16 |
| Company of an order | `orders.company_id` | `employees.company_id`, `matchmaking_agreements.company_id` | `orders.company_id` |
| Benefit amount | **Not settled.** `benefit_rules.topup_amount` (top-ups read it) | `benefits.credit_amount` (same cents; `cf-benefits.ts:174,190,238,252` writes both) · `benefit_rules.daily_cap` · fallback chain `dealRules.ts:56` | Decision C15 |
| Employee groups | **Not settled.** Code: `public.groups` (5 rows) via `cf-groups` | `public.employee_groups` (0 rows, 0 readers) — but FKs `employees.group_id` and `benefit_assignments.group_id` point at it; no code writes `group_id` (0 set) | Decision C18 |
| Event / audit log | `activity_events` (written by `logActivity`, read by `cf-activity`) | `audit_log` (142,009 rows, all `order_unmatched_voucher`, 0 readers) | `logActivity` (D7) |
| Status columns | **Not settled.** enums (`agreement_status`, `benefit_status`, `invoice_status`, `topup_status`, `deal_rule_*`) | text CHECKs (companies, vendors, employees, groups, employee_groups, company_users, `benefit_rules.voucher_discount_type`) | Follow the newest migration (22 uses enums) until decided |
| Upsert GO orders (SQL) | the TS sync (§5) | `scripts/sql/upsert-go-orders.sql` (D5, C6) | `runSync()` |

## 8 · Caterplan (`caterplan/`, branch `caterplan`)

Separate product, site and package. Sharing code with the main app needs a shared package that
does not exist; do not merge across the two. Anthropic call, JSON helper and CSS tokens exist in both
on purpose (different brand, streaming vs not).

| Job | Canonical — use this | Twins still alive | For new work |
|---|---|---|---|
| HTML escape + inline markdown | `caterplan/src/lib/brief.ts` · `esc`, `inline` (handles `*em*`) | `caterplan/src/App.tsx:562` `escHtml` (exact twin), `:565` `inlineMd` (bold only) | Export from `brief.ts` (P19) |
| Parse the `<brief>` block | `brief.ts` · `parseAssistant` · 2 | `brief.ts` `splitBrief` (0 uses) | `parseAssistant` |
| Allowed models | `caterplan/netlify/functions/caterplan-chat.mts:6` `ALLOWED` / `DEFAULT_MODEL` (the guard) | `caterplan/src/App.tsx:31` `MODELS` | Change both together (P19) |
| Brief slot labels | `caterplan/src/lib/schema.ts` `SKELETON` | `caterplan/netlify/functions/system-prompt.txt` JSON template (~l.225) + prose labels (~l.48-127) · `requiredTotal: 10` hard-coded | Change both together; `mergeBrief` drops a renamed label silently |
| JSON response | `caterplan-lead.mts:47` `json()` | — | `json()` |

## 9 · Styles

| Job | Canonical — use this | Twins still alive | For new work |
|---|---|---|---|
| Design tokens | `index.html` Tailwind config (orexi) + `:root { --brand… }` | `src/index.css:1-8` `--cf-*` palette (old blue) · `public/spec/index.html` config (has `borderRadius` + `boxShadow` the app lacks, C21) | One config, copied from the spec (P20) |
| Warning / soft colours | **none** | `#A37620` ×10 in 9 files · `#FBF1DA` ×4 · `#F6E1E1` ×3 · `#E5F1EB` ×3 | Add `warn`, `warn-soft`, `danger-soft`, `success-soft` tokens |
| Chart colours | Tailwind tokens | hex in `specCharts.tsx`: `#2D4F3C`, `#D97948`, `#8D9B93`, `#5A6B63`, `#E3DED4` · slate fallbacks in `admin/ReportsPage.tsx` | Tokens |
| Card shell | **none** | `bg-surface border border-line rounded-md shadow-sm` ×30 | `.card` class or `<Card>` |
| Eyebrow label | **none** | same class string ×32 | `.eyebrow` class |
| Text sizes | **none** | 22 arbitrary `text-[Npx]` (13px ×86, 12.5px ×68, 12px ×51, 11px ×46) · 7 `tracking-[…em]` | A type scale in the config |
| Page wrapper | `p-4 md:p-8 … max-w-[1100px]` ×13 | `p-8 max-w-[1100px] mx-auto` · admin `max-w-[1200px]` or none | Inside `<PageHeader>`/`<Page>` (P10) |

## 10 · Dead code (0 callers by graph AND grep, string refs included)

| What | Where | Proposal |
|---|---|---|
| Old employee home + its header | `src/pages/EmployeeHome.tsx`, `src/components/layout/Header.tsx` | D1 |
| Helpers | `src/lib/helpers.ts` `addDays`, `clamp`, `isTodayOrFuture` (+ `isoDate`, `fmtMoney` after P1/P6) · `specui.tsx` `money`, `Sparkbars` · `useUIStore` `sidebarOpen`, `toggleSidebar`, `setSidebar` · 9 unused `translations.ts` keys · `csv.ts` `toCsv` export (internal only) | D2 |
| Forecast copy | `CF_FORECAST_SIMULATOR.html` (byte-identical to `public/forecast.html`) | D3 |
| Server | `_shared/gonnaorder.ts:340` `_resetGonnaOrderAuth` · `cf-sync-gonnaorder.ts` (no URL caller; manual curl only) · `cf-topups.ts` POST branch (no UI caller) · exported-but-internal: `monthStart`, `weekStart`, `periodBounds`, `isoDow`, `benefitCapOn`, `RULE_KINDS`, `jsonResponse`, `buildEmployeeLookup` | D4 |
| Script | `scripts/sql/upsert-go-orders.sql` · `scripts/fetch-go-orders.py` (likely broken) | D5, D11 |
| Tables / view | `employee_groups`, `benefit_ledger`, `order_benefit_uses`, `invoices`, `invoice_line_items` (0 rows) · `settings` (never read) · `company_calendar` (read, 0 rows, no writer) · view `my_benefits` | D6 |
| Columns | `benefit_rules.blackout_dates`, `allowed_vendor_ids`, `allowed_tags`, `blocked_tags`, `topup_dom`, `topup_dom_eom`, `topup_dow`, `topup_time` (written, never read), `carryover` (read, unused) · `order_benefit_uses.rule_version_hash` · `audit_log.actor_role` · `vendors.contact_email` · `company_offices.lat`, `lng` · `cf_admins.role` · `company_users.role` (never read; TS maps all to `company_admin`) · enum values `discount_target.final_price`, `invoice_status.disputed` | D6 |
| Write-only table | `audit_log` (142,009 rows) | D7 |
| Redundant indexes | `idx_employees_company`, `idx_groups_company`, `idx_employee_groups_company`, `idx_agreement_shops_agreement` (left-prefix of a unique index) | D8 |
| CSS | `--cf-success` · `.check-pill` · `--cf-surface`, `--cf-green` read but never defined (`admin/ReportsPage.tsx`) | D9 |
| Caterplan | `brief.ts` `splitBrief` · `caterplan/deploy.sh` + README «Deploy» (wrong site name, `netlify deploy --prod`) | D10 |

Not dead (looks dead to the graph): `cf-gonnaorder-webhook` (GO calls it), `cf-scheduled-sync` / `cf-topups-cron` (`config.schedule`), `cf-ping`
(health check), `splitter.split` (method call).
