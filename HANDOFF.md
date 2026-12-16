# Orexis · Handoff

The TM is the only writer. Four parts: Active routes, Open, Waiting, Limits. Decisions for Ioustinos:
`FOR-IOUSTINOS.md`. History: `PROJECT_LOG.md`. Last update: 16 Dec 2026.

## Active routes

| Route | Agent · model | Workspace | Chat |
|---|---|---|---|
| Orexis · Task Manager | Claude · Opus 5.5 | 05274899-c63a-4cb0-b18b-67c014782c15 | 2c86143e-83f5-4567-8bd4-a0e1ac7ad694 |
| Orexis · QA | Claude · Opus 5.5 | 83c22b93-268e-4d64-be35-0de95d283333 | b0864f7c-0dd4-4bc2-920e-7073d194ed5e |
| Orexis · Dev App | Claude · Sonnet 5.5 | 00fe3548-401a-4bca-b344-8a59ed60dbdd | 7f5af525-6111-4dde-a784-cf73888c4721 |
| Orexis · Dev Engine | Claude · Opus 5.5 | 9b3fa2d4-a498-4119-8e55-81d653e218ac | f9c644c6-4b9f-41a1-a0f8-0d21a95b25fe |
| Orexis · Data | Claude · Sonnet 5.5 | ccd7ab14-31d5-4883-a281-4bf1d22bac80 | 98162b7a-8875-4636-b21f-fd1d5251dbdf |
| Orexis · Dev Caterplan | Claude · Opus 5.5 | 9b0c5f0b-7714-4607-9c92-17b77def0722 | 9c736be5-ffdc-414a-84d3-b5e74c9c7d79 |

## Open
- **Small follow-ups (need his word):** CF-124 status label vs button (Todo); Employees page scrolls sideways on a phone; edit page shows «No group» if the group list fails to load; rename the CF-122 migration file to 20261215155603; Data removes the QA CF-122 test records (10 employees, groups QAT1-3, activity rows).
- **CF-112** · GO customer + voucher on employee create: recorded and specified, not started. Renewal = CF-125 (Todo). The limit question is answered (16 Dec, in CF-125). Both wait for his start word.
- **CF-120** · Give the benefit back on the GonnaOrder voucher after a cancel: Dev Engine, In Progress. QA plan review: must-fix 1 done; must-fix 2 after a read-only GO check; plan change «no fallback voucher code» (HarborLab cancels get no refund) to settle. Ships switched off.
- **QA re-checks:** CF-116 webhook on prod after an order day (then C1 DONE); CF-118 and CF-119 on prod.
- Resume list: `docs/handoffs/RESUME-2026-12-11.md`.
- **Backlog, needs a ticket and his word:** CF-123 group benefit follows its members; local `netlify dev` routing (his «Leave it»); migration naming drift (item 5); Netlify region + secrets (6); data clean-ups (7); CF-104 n8n → CF refills; CF-80 dry-run flip; CF-107 Sentry (needs DSN); close CF-78 and CF-101 in Linear; super-admin vendor detail keeps the old company in the switcher; relink past orders on employee create; sync full window; non-CLOSED orders; calendar import; deal-rule propose/accept; `getCaller` with several company rows; Caterplan survey questions + lead destination.
- **Reuse folds:** P17 → CF-97, C11 → CF-101. QA's proposals HTML as a Paradev Page only on his yes.
- 2 QA test orders on QA Test Co add €10 / 1 order to super-admin totals until Data removes them.
- Trim FOR-IOUSTINOS.md (decisions-page check).

## Waiting
- **Ioustinos, on FOR-IOUSTINOS.md:** 18 SMTP 535 (urgent, his logins), 25 Caterplan spend cap, 30 CF-120 test voucher + n8n refresh time + are the HarborLab vouchers leftovers, 22 Athens dates (P1), 23, 17, 4, 11, 5, 6, 7.
- **Where lanes and QA test before PASS** (wave 1 check): dev site shares the prod DB; `netlify dev` broken.

## Limits
- **ON HOLD (11 Dec, his word).** No new work and no lane messages until he says resume.
- **No fresh chats (WOR-67, his word 14 Dec):** never ask for one, never start a replacement, never rename a chat ARC; ignore context reminders; chats compact in place.
- ONE database for local, dev site and prod: every test write is a prod write; tests only on QA Test Co.
- Pushes to main/caterplan: one-shot approval file; send the push order from a file (the hook reads Bash text).
- WOR-62 (merged 9023c0b): one QA verdict per final tree; a lane pushes only the reviewed sha while the base has not moved. Until WOR-63: no TM record commits between a PASS and that lane's push.
- A cancelled order never counts in a money total (his «Never in money», 4 Dec).
