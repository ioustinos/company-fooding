// cf-employees — list, create (single + bulk), edit/deactivate employees.
//
// GET   /api/cf-employees?companyId=<uuid>                 → list
// POST  /api/cf-employees  { companyId, display_name, email?, external_ref?, group_id? }   → create one
// POST  /api/cf-employees  { companyId, rows: [{display_name,email?,external_ref?,group_code?}] } → bulk
// PATCH /api/cf-employees  { id, display_name?, email?, external_ref?, status?, group_id? (null = no group) }  → edit/deactivate
//   - group_id (CF-122): must be an active, non-system group of the employee's company.
//   - super_admin → any company (companyId required for create); company_admin → own
//
// Writes via service role; authz enforced here.

import type { Context } from '@netlify/functions'
import { ok, badRequest, forbidden, methodNotAllowed, errorResponse } from './_shared/errors'
import { getCaller } from './_shared/auth'
import { supabaseAdmin } from './_shared/supabaseAdmin'
import { isCancelled, selectAll } from './_shared/orders'
import { logActivity } from './_shared/activity'

type InRow = { display_name?: string; email?: string; external_ref?: string; group_id?: string | null; group_code?: string }

// CF-122: a group can be set on an employee only if it is an active, non-system
// group of THAT company. Returns an error message, or null when it is fine.
type Sb = ReturnType<typeof supabaseAdmin>
async function groupProblem(sb: Sb, companyId: string, groupId: string): Promise<string | null> {
  const { data: g } = await sb.from('groups').select('company_id, status, is_system').eq('id', groupId).maybeSingle()
  if (!g || g.company_id !== companyId) return 'group not found in this company'
  if (g.is_system) return 'The system group cannot be assigned to a person'
  if (g.status !== 'active') return 'group is not active'
  return null
}

export default async (req: Request, _ctx: Context) => {
  try {
    const caller = await getCaller(req)
    if (!caller || (caller.role !== 'super_admin' && caller.role !== 'company_admin')) {
      return forbidden('Admins only')
    }
    const sb = supabaseAdmin()
    const resolveCompany = (v: string | null) => (caller.role === 'company_admin' ? caller.companyId : v)

    if (req.method === 'GET') {
      const url = new URL(req.url)
      const id = url.searchParams.get('id')

      // ---- single employee + their active benefits + recent orders ----
      if (id) {
        const { data: e, error: empErr } = await sb
          .from('employees')
          .select('id, company_id, display_name, email, external_ref, status, group_id, default_office_id, created_at, ' +
                  'company_offices:default_office_id(label_el, label_en)')
          .eq('id', id)
          .maybeSingle()
        if (empErr) throw new Error(empErr.message)
        if (!e) return badRequest('employee not found')
        const emp = e as unknown as { company_id: string; company_offices: { label_el: string | null; label_en: string | null } | null } & Record<string, unknown>
        if (caller.role === 'company_admin' && emp.company_id !== caller.companyId) return forbidden('Not your employee')

        // active benefit assignments with benefit name
        const { data: assigns } = await sb
          .from('benefit_assignments')
          .select('id, benefit_id, assigned_at, gonnaorder_voucher_code, ' +
                  'benefits(name_el, name_en, credit_amount, status, ' +
                  'benefit_rules(topup_cadence))')
          .eq('employee_id', id)
          .is('unassigned_at', null)

        // recent orders (last 30)
        const { data: orders } = await sb
          .from('orders')
          .select('id, delivery_date, subtotal, benefit_applied, topup_amount, status, vendors(name)')
          .eq('employee_id', id)
          .order('delivery_date', { ascending: false })
          .limit(30)

        const office = { label_el: emp.company_offices?.label_el ?? null, label_en: emp.company_offices?.label_en ?? null }
        return ok({
          employee: { ...emp, office, company_offices: undefined },
          assignments: assigns ?? [],
          orders: orders ?? [],
        })
      }

      const companyId = resolveCompany(url.searchParams.get('companyId'))
      if (!companyId) return badRequest('companyId required')

      const { data, error } = await sb
        .from('employees')
        .select('id, display_name, email, external_ref, status, group_id, default_office_id, created_at, ' +
                'company_offices:default_office_id(label_el, label_en)')
        .eq('company_id', companyId)
        .order('display_name')
      if (error) throw new Error(error.message)
      const emps = (data ?? []) as unknown as Array<{ id: string; default_office_id: string | null; company_offices: { label_el: string | null; label_en: string | null } | null } & Record<string, unknown>>

      if (emps.length > 0) {
        // CF-122: group label per employee (separate read of `groups`; an embed would follow the FK to another table)
        const { data: gRows } = await sb.from('groups').select('id, code, name_el, name_en').eq('company_id', companyId)
        const groupById = new Map(((gRows ?? []) as Array<{ id: string; code: string; name_el: string; name_en: string }>).map((g) => [g.id, g]))
        for (const e of emps as Array<Record<string, unknown>>) {
          const g = e.group_id ? groupById.get(e.group_id as string) : undefined
          e.group_code = g?.code ?? null; e.group_name_el = g?.name_el ?? null; e.group_name_en = g?.name_en ?? null
        }
        const ids = emps.map((e) => e.id)
        // active benefit assignments per employee
        const { data: aRows } = await sb.from('benefit_assignments')
          .select('employee_id').in('employee_id', ids).is('unassigned_at', null)
        const benefitsCount = new Map<string, number>()
        for (const a of (aRows ?? []) as Array<{ employee_id: string }>) benefitsCount.set(a.employee_id, (benefitsCount.get(a.employee_id) ?? 0) + 1)
        // lifetime spend per employee (orders.subtotal). CF-118: cancelled orders
        // never count in money; counted per employee instead.
        // Paged: the API caps one read at 1,000 rows (Queensway Navigation has 2,185 orders).
        const oRows = await selectAll<{ employee_id: string; subtotal: number; status: string | null }>((f, t) =>
          sb.from('orders').select('employee_id, subtotal, status').in('employee_id', ids).order('id').range(f, t))
        const spend = new Map<string, number>()
        const cancelled = new Map<string, number>()
        for (const o of oRows) {
          if (isCancelled(o)) cancelled.set(o.employee_id, (cancelled.get(o.employee_id) ?? 0) + 1)
          else spend.set(o.employee_id, (spend.get(o.employee_id) ?? 0) + (o.subtotal ?? 0))
        }

        for (const e of emps as Array<Record<string, unknown> & { id: string; company_offices: { label_el: string | null; label_en: string | null } | null }>) {
          e.benefits_count = benefitsCount.get(e.id) ?? 0
          e.spend = spend.get(e.id) ?? 0
          e.cancelled_count = cancelled.get(e.id) ?? 0
          e.office_label_el = e.company_offices?.label_el ?? null
          e.office_label_en = e.company_offices?.label_en ?? null
          delete (e as Record<string, unknown>).company_offices
        }
      }
      return ok({ employees: emps })
    }

    if (req.method === 'POST') {
      const body = (await req.json().catch(() => ({}))) as
        { companyId?: string; rows?: InRow[] } & InRow
      const companyId = resolveCompany(body.companyId ?? null)
      if (!companyId) return badRequest('companyId required')

      // default office for delivery routing
      const { data: office } = await sb
        .from('company_offices').select('id').eq('company_id', companyId).eq('is_default', true).maybeSingle()
      const officeId = office?.id ?? null

      const toRow = (r: InRow) => ({
        company_id: companyId,
        display_name: (r.display_name ?? '').trim(),
        email: r.email?.trim() || null,
        external_ref: r.external_ref?.trim() || null,
        default_office_id: officeId,
        status: 'active',
        group_id: null as string | null,   // CF-122: set only after a check (single: groupProblem; bulk: group_code)
      })

      // BULK
      if (Array.isArray(body.rows)) {
        // CF-122: the group of a bulk row comes ONLY from group_code (a group_id in a row is ignored).
        // An unknown code is returned in `unknown_group_codes` (the screen writes the sentence, in its
        // language) and the row is NOT imported (never silently dropped, never placed in the wrong group).
        const { data: gRows } = await sb.from('groups').select('id, code').eq('company_id', companyId).eq('status', 'active').eq('is_system', false)
        const groupByCode = new Map(((gRows ?? []) as Array<{ id: string; code: string }>).map((g) => [g.code.toUpperCase(), g.id]))
        const results = { inserted: 0, skipped: 0, errors: [] as string[], unknown_group_codes: [] as Array<{ name: string; code: string }> }
        const valid: ReturnType<typeof toRow>[] = []
        for (const inRow of body.rows) {
          const row = toRow(inRow)
          if (!row.display_name) continue
          const code = (inRow.group_code ?? '').trim().toUpperCase()
          if (code) {
            const gid = groupByCode.get(code)
            if (!gid) { results.unknown_group_codes.push({ name: row.display_name, code: inRow.group_code!.trim() }); continue }
            row.group_id = gid
          }
          valid.push(row)
        }
        if (valid.length === 0 && results.unknown_group_codes.length === 0) return badRequest('No valid rows (display_name required on each)')
        // upsert on (company_id, lower(external_ref)) would be ideal; insert + skip dups
        for (const r of valid) {
          const { error } = await sb.from('employees').insert(r)
          if (error) {
            if (error.code === '23505' || error.message.includes('duplicate')) results.skipped++
            else results.errors.push(`${r.display_name}: ${error.message}`)
          } else results.inserted++
        }
        if (results.inserted > 0) {
          void logActivity(sb, caller, companyId, 'employee.bulk_imported', {
            target_type: 'employee',
            summary_el: `Εισάχθηκαν ${results.inserted} υπάλληλοι από CSV (${results.skipped} διπλοί)`,
            summary_en: `Imported ${results.inserted} employees from CSV (${results.skipped} duplicates)`,
            payload: results,
          })
        }
        return ok({ bulk: results })
      }

      // SINGLE
      const row = toRow(body)
      if (!row.display_name) return badRequest('display_name required')
      if (body.group_id) {
        const p = await groupProblem(sb, companyId, body.group_id); if (p) return badRequest(p)
        row.group_id = body.group_id
      }
      const { data, error } = await sb.from('employees').insert(row)
        .select('id, display_name, email, external_ref, status, group_id').single()
      if (error) {
        if (error.code === '23505' || error.message.includes('duplicate')) {
          return badRequest('An employee with that email or voucher code already exists in this company')
        }
        throw new Error(error.message)
      }
      void logActivity(sb, caller, companyId, 'employee.created', {
        target_type: 'employee', target_id: data.id,
        summary_el: `Προστέθηκε υπάλληλος ${data.display_name}`,
        summary_en: `Added employee ${data.display_name}`,
      })
      return ok({ employee: data })
    }

    if (req.method === 'PATCH') {
      const b = (await req.json().catch(() => ({}))) as
        { id?: string; display_name?: string; email?: string; external_ref?: string; status?: string; group_id?: string | null }
      if (!b.id) return badRequest('id required')

      // Read current state up-front so we can both auth-check the company
      // and compare before/after fields (the frontend always re-sends every
      // field on save, so we can't trust the body alone — we'd fire
      // 'employee.activated' on every tweak).
      const { data: before } = await sb.from('employees')
        .select('company_id, status, display_name, email, external_ref, group_id')
        .eq('id', b.id).maybeSingle()
      if (!before) return badRequest('employee not found')
      if (caller.role === 'company_admin' && before.company_id !== caller.companyId) return forbidden('Not your employee')

      const patch: Record<string, string | null> = {}
      if (b.display_name !== undefined) { if (!b.display_name.trim()) return badRequest('display_name cannot be empty'); patch.display_name = b.display_name.trim() }
      if (b.email !== undefined) patch.email = b.email.trim() || null
      if (b.external_ref !== undefined) patch.external_ref = b.external_ref.trim() || null
      if (b.status !== undefined) { if (!['active', 'inactive'].includes(b.status)) return badRequest('status must be active|inactive'); patch.status = b.status }
      // CF-122: group_id (null = no group). The screen re-sends every field on save, so a group is
      // checked only when it CHANGES (an employee may stay in a group that was archived later).
      if (b.group_id !== undefined) {
        const gid = b.group_id || null
        if (gid !== (before.group_id ?? null)) {
          if (gid) { const p = await groupProblem(sb, before.company_id, gid); if (p) return badRequest(p) }
          patch.group_id = gid
        }
      }
      if (Object.keys(patch).length === 0) return badRequest('nothing to update')

      const { data, error } = await sb.from('employees').update(patch).eq('id', b.id)
        .select('id, display_name, email, external_ref, status, company_id').single()
      if (error) {
        if (error.code === '23505') return badRequest('Voucher code already used by another employee')
        throw new Error(error.message)
      }

      // Pick the right activity kind by what ACTUALLY changed, not by what
      // the body sent. Status transitions win over plain-field edits so the
      // feed clearly shows activate / deactivate events; otherwise, record
      // 'employee.updated' with a short "what changed" summary. If literally
      // nothing changed (same submit, no field delta), skip the activity
      // altogether — we don't log no-ops.
      // Diffs with explicit before→after per field, so the activity feed
      // can show "email 'x@y' → 'x2@y'" instead of a vague "updated".
      type Diff = { field: string; before: string; after: string }
      const diffs: Diff[] = []
      const q = (s: string | null | undefined) => s && s.length ? `«${s}»` : '—'
      if (patch.display_name !== undefined && patch.display_name !== before.display_name)
        diffs.push({ field: 'name', before: before.display_name ?? '', after: (patch.display_name as string) ?? '' })
      if (patch.email !== undefined && patch.email !== before.email)
        diffs.push({ field: 'email', before: before.email ?? '', after: (patch.email as string) ?? '' })
      if (patch.external_ref !== undefined && patch.external_ref !== before.external_ref)
        diffs.push({ field: 'voucher', before: before.external_ref ?? '', after: (patch.external_ref as string) ?? '' })
      if (patch.group_id !== undefined && patch.group_id !== (before.group_id ?? null)) {
        const ids = [before.group_id, patch.group_id].filter(Boolean) as string[]
        const { data: gs } = ids.length ? await sb.from('groups').select('id, code').in('id', ids) : { data: [] }
        const codeOf = new Map(((gs ?? []) as Array<{ id: string; code: string }>).map((g) => [g.id, g.code]))
        diffs.push({ field: 'group', before: before.group_id ? (codeOf.get(before.group_id) ?? '') : '', after: patch.group_id ? (codeOf.get(patch.group_id) ?? '') : '' })
      }
      const statusChanged = patch.status !== undefined && patch.status !== before.status

      const labelEl = (f: string) => f === 'name' ? 'όνομα' : f === 'email' ? 'email' : f === 'group' ? 'ομάδα' : 'κωδικός voucher'
      const labelEn = (f: string) => f === 'name' ? 'name' : f === 'email' ? 'email' : f === 'group' ? 'group' : 'voucher code'

      let kind: 'employee.activated' | 'employee.deactivated' | 'employee.updated' | null = null
      let summary_el = '', summary_en = ''
      if (statusChanged && patch.status === 'active') {
        kind = 'employee.activated'
        summary_el = `Ενεργοποιήθηκε υπάλληλος ${data.display_name}`
        summary_en = `Activated employee ${data.display_name}`
      } else if (statusChanged && patch.status === 'inactive') {
        kind = 'employee.deactivated'
        summary_el = `Απενεργοποιήθηκε υπάλληλος ${data.display_name}`
        summary_en = `Deactivated employee ${data.display_name}`
      } else if (diffs.length > 0) {
        kind = 'employee.updated'
        const pieces_el = diffs.map((d) => `${labelEl(d.field)} ${q(d.before)} → ${q(d.after)}`)
        const pieces_en = diffs.map((d) => `${labelEn(d.field)} ${q(d.before)} → ${q(d.after)}`)
        summary_el = `Ενημερώθηκε ${data.display_name}: ${pieces_el.join(', ')}`
        summary_en = `Updated ${data.display_name}: ${pieces_en.join(', ')}`
      }

      if (kind) {
        void logActivity(sb, caller, data.company_id, kind, {
          target_type: 'employee', target_id: data.id,
          summary_el, summary_en,
          // Keep the raw diffs on the row too — lets us render a richer
          // per-event drawer later without re-querying.
          payload: diffs.length > 0 ? { diffs } : undefined,
        })
      }
      return ok({ employee: data })
    }

    return methodNotAllowed(['GET', 'POST', 'PATCH'])
  } catch (e) {
    return errorResponse(e)
  }
}
