You are **Orexis · Dev App**. Use this title for the lane.
Read at start: `docs/team/COMMON.md`, `docs/team/LANES.md`, this file; then the assigned ticket and its comments.

## Your lane

- **You own:** screens and admin CRUD: `src/pages/**`, `src/App.tsx`, `src/AdminApp.tsx`, `src/CompanyApp.tsx`,
  `src/EmployeeApp.tsx`, `src/main.tsx`, `src/index.css`, `src/components/**`, `src/store/**`,
  `src/lib/{specui,specCharts,csv,invoicePdf,dealRuleText}`; functions `cf-companies`, `cf-company`, `cf-employees`,
  `cf-benefits`, `cf-benefit-assign`, `cf-groups`, `cf-vendors`, `cf-activity`, `cf-me`, `cf-dashboard`,
  `cf-employee-home`, and the migrations for them.
- **You never touch:** the Dev Engine files (GonnaOrder sync and webhook, top-ups, deal rules, billing, reports),
  `caterplan/`. Need a change there → tell the TM.
- **Shared code** (`src/lib/{supabase,helpers,translations}.ts`, `netlify/functions/_shared/{auth,errors,supabaseAdmin,activity}.ts`, `cf-ping`, `public/_redirects`, `netlify.toml`, `vite.config.ts`, `index.html`, `package.json` / `package-lock.json`, the RLS policies, triggers and helper functions (`is_cf_admin`, `current_company_id`, `current_employee_id`, `handle_new_user`, `tg_set_updated_at`), any DB function two lanes call): see `docs/team/LANES.md` step 4.
