import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '../../store/useAuthStore'
import { useCompanyStore } from '../../store/useCompanyStore'
import { useUIStore } from '../../store/useUIStore'
import { Icon, Btn, FormSection, Field, Pill, txtInputCls, selectCls, moneyFull, ErrorBanner, friendlyError } from '../../lib/specui'

type Mode = 'one' | 'csv'
type Employee = { id: string; display_name: string; email: string | null; external_ref: string | null; status: string; company_id?: string; group_id?: string | null; office?: { label_el: string | null; label_en: string | null } | null }
type Assignment = {
  id: string; benefit_id: string; assigned_at: string; gonnaorder_voucher_code: string | null
  benefits: { name_el: string; name_en: string; credit_amount: number; status: string; benefit_rules?: { topup_cadence: string } | { topup_cadence: string }[] | null } | null
}
type GroupLite = { id: string; code: string; name_el: string; name_en: string; status: string; is_system: boolean }
type Order = { id: string; status?: string | null; delivery_date: string | null; subtotal: number; benefit_applied: number; topup_amount: number; vendors: { name: string } | null }

export default function EmployeeEditPage() {
  const { session } = useAuthStore()
  const { selectedId } = useCompanyStore()
  const { lang } = useUIStore()
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)
  const L = (el: string, en: string) => (lang === 'el' ? el : en)
  const token = session?.access_token
  const [params] = useSearchParams()
  const [mode, setMode] = useState<Mode>(isEdit ? 'one' : (params.get('mode') === 'csv' ? 'csv' : 'one'))

  // one-person fields
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [empId, setEmpId] = useState('')
  const [voucher, setVoucher] = useState('')
  const [status, setStatus] = useState<'active' | 'inactive'>('active')
  const [office, setOffice] = useState<string | null>(null)
  const [groupId, setGroupId] = useState('')            // '' = no group (CF-122)
  const [groups, setGroups] = useState<GroupLite[]>([])
  const [empCompanyId, setEmpCompanyId] = useState<string | null>(null)   // the employee's own company (edit)
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(isEdit)
  const [unassigning, setUnassigning] = useState<string | null>(null)
  // Available-benefits picker (inline on this page — assign without round-trip to Benefits list).
  type BenefitLite = { id: string; name_el: string; name_en: string; credit_amount: number; status: string; benefit_rules?: { topup_cadence: string }[] | { topup_cadence: string } | null }
  const [availableBenefits, setAvailableBenefits] = useState<BenefitLite[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerChoice, setPickerChoice] = useState<string>('')
  const [assigningBenefit, setAssigningBenefit] = useState(false)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)
  const touch = () => setDirty(true)

  // load existing employee + their assignments + recent orders
  async function loadDetail() {
    if (!token || !isEdit || !id) return
    setLoading(true); setErr(null)
    try {
      const r = await fetch(`/api/cf-employees?id=${id}`, { headers: { authorization: `Bearer ${token}` } })
      if (!r.ok) { const b = await r.json().catch(() => ({})); throw new Error(b.error || `HTTP ${r.status}`) }
      const d = await r.json()
      const e = d.employee as Employee
      if (!e) throw new Error(L('Δεν βρέθηκε ο υπάλληλος', 'Employee not found'))
      const parts = (e.display_name || '').split(/\s+/)
      setFirstName(parts[0] || '')
      setLastName(parts.slice(1).join(' '))
      setEmail(e.email || '')
      setEmpId('')
      setVoucher(e.external_ref || '')
      setStatus(e.status === 'active' ? 'active' : 'inactive')
      setOffice(lang === 'el' ? (e.office?.label_el ?? null) : (e.office?.label_en ?? null))
      setGroupId(e.group_id ?? '')
      setEmpCompanyId(e.company_id ?? null)
      setAssignments(d.assignments ?? [])
      setOrders(d.orders ?? [])
      setDirty(false)
    } catch (er) { setErr(er instanceof Error ? er.message : 'Failed to load') }
    finally { setLoading(false) }
  }
  useEffect(() => { void loadDetail() /* eslint-disable-next-line */ }, [token, isEdit, id, lang])

  // Groups of this company for the «Group» select (CF-122). Reuses GET /api/cf-groups.
  const groupsCompanyId = isEdit ? empCompanyId : selectedId
  useEffect(() => { if (!isEdit) setGroupId('') }, [selectedId, isEdit])   // add mode: a group of the other company must not stay selected
  useEffect(() => {
    if (!token || !groupsCompanyId) return
    ;(async () => {
      try {
        const r = await fetch(`/api/cf-groups?companyId=${groupsCompanyId}`, { headers: { authorization: `Bearer ${token}` } })
        if (!r.ok) return
        const d = await r.json()
        setGroups(d.groups ?? [])
      } catch { /* non-fatal; the select shows only «No group» */ }
    })()
  }, [token, groupsCompanyId])
  // Assignable = active, not the system group ALL; plus the person's current group even if archived (so it does not vanish).
  const groupOptions = groups.filter((g) => !g.is_system && (g.status === 'active' || g.id === groupId))

  // Load active benefits for this company so the picker can offer them.
  useEffect(() => {
    if (!token || !selectedId || !isEdit) return
    ;(async () => {
      try {
        const r = await fetch(`/api/cf-benefits?companyId=${selectedId}`, { headers: { authorization: `Bearer ${token}` } })
        if (!r.ok) return
        const d = await r.json()
        const list = (d.benefits ?? d ?? []) as BenefitLite[]
        setAvailableBenefits(list.filter((b) => b.status === 'active'))
      } catch { /* non-fatal; picker simply shows empty */ }
    })()
  }, [token, selectedId, isEdit])

  // Benefits available to assign = active for this company, minus ones already active on this employee.
  const assignedBenefitIds = new Set(assignments.map((a) => a.benefit_id))
  const assignableBenefits = availableBenefits.filter((b) => !assignedBenefitIds.has(b.id))

  async function assignBenefit() {
    if (!token || !id || !pickerChoice) return
    setAssigningBenefit(true); setErr(null)
    try {
      const r = await fetch('/api/cf-benefit-assign', {
        method: 'POST',
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify({ benefitId: pickerChoice, target: 'employee', employeeId: id }),
      })
      if (!r.ok) { const b = await r.json().catch(() => ({})); throw new Error(b.error || `HTTP ${r.status}`) }
      // refresh assignments
      await loadDetail()
      setPickerOpen(false)
      setPickerChoice('')
    } catch (e) { setErr(friendlyError(e, lang)) }
    finally { setAssigningBenefit(false) }
  }

  async function unassign(assignmentId: string) {
    if (!token) return
    setUnassigning(assignmentId)
    try {
      const r = await fetch('/api/cf-benefit-assign', {
        method: 'DELETE',
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify({ assignmentId }),
      })
      if (!r.ok) { const b = await r.json().catch(() => ({})); throw new Error(b.error || `HTTP ${r.status}`) }
      setAssignments((arr) => arr.filter((a) => a.id !== assignmentId))
    } catch (e) { setErr(friendlyError(e, lang)) }
    finally { setUnassigning(null) }
  }

  // csv
  const [csv, setCsv] = useState('')
  const [bulkMsg, setBulkMsg] = useState<string | null>(null)
  const [bulkBusy, setBulkBusy] = useState(false)

  async function saveOne() {
    if (!token || !selectedId) return
    const name = `${firstName} ${lastName}`.trim()
    if (!name) { setErr(L('Το ονοματεπώνυμο είναι υποχρεωτικό', 'Name is required')); return }
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setErr(L('Μη έγκυρο email', 'Invalid email')); return }
    setSaving(true); setErr(null)
    try {
      const payload = isEdit
        ? { id, display_name: name, email: email || '', external_ref: voucher || empId || '', status, group_id: groupId || null }
        : { companyId: selectedId, display_name: name, email: email || undefined, external_ref: voucher || empId || undefined, group_id: groupId || undefined }
      const r = await fetch('/api/cf-employees', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(d.error || `HTTP ${r.status}`)
      navigate('/company/employees')
    } catch (e) { setErr(friendlyError(e, lang)) }
    finally { setSaving(false) }
  }

  function downloadSampleCsv() {
    const sample = [
      'display_name,email,employee_id,group_code',
      'Μαρία Παπαδοπούλου,maria.p@acme.gr,HR-0001,ENG',
      'Γιώργος Αθανασίου,giorgos.a@acme.gr,HR-0002,SALES',
      'Νίκος Παππάς,,HR-0042,',
    ].join('\n')
    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'orexi-employees-sample.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  async function importCsv() {
    if (!token || !selectedId) return
    const lines = csv.split('\n').map((l) => l.trim()).filter(Boolean)
    if (lines.length === 0) { setBulkMsg(L('Καμία γραμμή', 'No rows')); return }
    // skip a header row if it looks like one
    const start = /display_name/i.test(lines[0]) ? 1 : 0
    const parsed = lines.slice(start).map((line) => {
      const [display_name, em, eid, gcode] = line.split(',').map((s) => (s ?? '').trim())
      return { display_name, email: em || undefined, external_ref: eid || undefined, group_code: gcode || undefined }
    }).filter((r) => r.display_name)
    if (parsed.length === 0) { setBulkMsg(L('Καμία έγκυρη γραμμή', 'No valid rows')); return }
    setBulkBusy(true); setBulkMsg(null)
    try {
      const r = await fetch('/api/cf-employees', {
        method: 'POST',
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify({ companyId: selectedId, rows: parsed }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(d.error || `HTTP ${r.status}`)
      const b = d.bulk
      const unknown: Array<{ name: string; code: string }> = b.unknown_group_codes ?? []
      const errs: string[] = [
        ...unknown.map((u) => L(`${u.name}: άγνωστος κωδικός ομάδας «${u.code}»`, `${u.name}: unknown group code «${u.code}»`)),
        ...(b.errors ?? []),
      ]
      const base = L(`Προστέθηκαν ${b.inserted}, παραλείφθηκαν ${b.skipped}`, `Added ${b.inserted}, skipped ${b.skipped}`)
      // Rows with a problem (e.g. an unknown group code) are NOT imported; say which, so they can be fixed and re-sent.
      setBulkMsg(errs.length
        ? `${base}. ${L(`${errs.length} γραμμές δεν εισήχθησαν:`, `${errs.length} rows were not imported:`)}\n${errs.slice(0, 10).join('\n')}${errs.length > 10 ? '\n…' : ''}`
        : base)
      if (b.inserted > 0 && errs.length === 0) setTimeout(() => navigate('/company/employees'), 800)
    } catch (e) { setBulkMsg(friendlyError(e, lang)) }
    finally { setBulkBusy(false) }
  }

  return (
    <>
      <section className="p-8 max-w-[860px] pb-0">
        <Link to="/company/employees" className="inline-flex items-center gap-1.5 text-[13px] text-ink-soft hover:text-ink mb-5">
          <span className="rotate-180"><Icon name="chevron_r" /></span>{L('Υπάλληλοι', 'Employees')}
        </Link>
        <div className="mb-6 flex items-start justify-between gap-6">
          <div>
            <h1 className="font-display text-[26px] leading-[32px] sm:text-[36px] sm:leading-[44px] font-semibold">
              {isEdit ? `${firstName} ${lastName}`.trim() || L('Επεξεργασία υπαλλήλου', 'Edit employee') : L('Νέος υπάλληλος', 'New employee')}
            </h1>
            <p className="text-ink-soft mt-2 text-[15px]">
              {isEdit
                ? L('Επεξεργαστείτε τα στοιχεία ή απενεργοποιήστε τον λογαριασμό.', 'Edit details or deactivate the account.')
                : L('Προσθέστε ένα άτομο ή κάντε μαζική εισαγωγή από CSV.', 'Add one person or bulk-import from CSV.')}
            </p>
          </div>
          {isEdit && (
            <div className="flex items-center gap-2">
              {office && <span className="text-[12.5px] text-ink-soft">{office}</span>}
              <Pill tone={status === 'active' ? 'success' : 'neutral'}>{status === 'active' ? L('Ενεργός', 'Active') : L('Ανενεργός', 'Inactive')}</Pill>
            </div>
          )}
        </div>

        {!isEdit && (
          <div className="flex items-center gap-0.5 bg-bg border border-line rounded p-0.5 mb-6 w-fit">
            <button onClick={() => setMode('one')} className={`px-4 py-1.5 rounded-xs text-[13px] font-medium transition ${mode === 'one' ? 'bg-surface shadow-sm text-ink' : 'text-ink-soft hover:text-ink'}`}>{L('Ένα άτομο', 'One person')}</button>
            <button onClick={() => setMode('csv')} className={`px-4 py-1.5 rounded-xs text-[13px] font-medium transition ${mode === 'csv' ? 'bg-surface shadow-sm text-ink' : 'text-ink-soft hover:text-ink'}`}>{L('Εισαγωγή CSV', 'Import CSV')}</button>
          </div>
        )}
      </section>

      {isEdit && loading && <div className="p-8 max-w-[860px] text-ink-soft">{L('Φόρτωση…', 'Loading…')}</div>}

      <section className="p-8 pt-0 max-w-[860px] pb-40 space-y-4">
        {mode === 'one' ? (
          <>
            <FormSection title={L('Στοιχεία ατόμου', 'Person')} sub={L('Όνομα υποχρεωτικό. Τα υπόλοιπα μπορούν να μπουν αργότερα.', 'Name is required. Everything else can be added later.')}>
              <div className="grid md:grid-cols-2 gap-4">
                <Field label={L('Όνομα', 'First name')}>
                  <input className={txtInputCls} value={firstName} onChange={(e) => { setFirstName(e.target.value); touch() }} placeholder="Μαρία" />
                </Field>
                <Field label={L('Επώνυμο', 'Last name')}>
                  <input className={txtInputCls} value={lastName} onChange={(e) => { setLastName(e.target.value); touch() }} placeholder="Παπαδοπούλου" />
                </Field>
                <Field label={L('Email εργασίας', 'Work email')} hint={L('Προαιρετικό — εδώ θα πάει η πρόσκληση αν την στείλετε.', 'Optional — the invite would land here.')}>
                  <input className={txtInputCls} type="email" value={email} onChange={(e) => { setEmail(e.target.value); touch() }} placeholder="name@acme.gr" />
                </Field>
                <Field label={L('Κωδικός εργαζομένου (HR)', 'Employee ID (HR)')} hint={L('Βοηθά στο matching με payroll.', 'Helps match against payroll.')}>
                  <input className={txtInputCls} value={empId} onChange={(e) => { setEmpId(e.target.value); touch() }} placeholder="HR-0042" />
                </Field>
                <Field label={L('Ομάδα', 'Group')} hint={L('Προαιρετικό. Οι ομάδες φτιάχνονται στο «Ομάδες».', 'Optional. Groups are created under «Groups».')}>
                  <select className={selectCls} value={groupId} onChange={(e) => { setGroupId(e.target.value); touch() }}>
                    <option value="">{L('Καμία ομάδα', 'No group')}</option>
                    {groupOptions.map((g) => (
                      <option key={g.id} value={g.id}>{g.code} — {lang === 'el' ? g.name_el : g.name_en}{g.status !== 'active' ? ` (${L('αρχειοθετημένη', 'archived')})` : ''}</option>
                    ))}
                  </select>
                </Field>
              </div>
            </FormSection>

            <FormSection title={L('Κωδικός voucher GonnaOrder', 'GonnaOrder voucher code')} sub={L('Συνδέει τις παραγγελίες του υπαλλήλου με τις παροχές του.', 'Links the employee’s orders to their benefits.')}>
              <Field label={L('Voucher code', 'Voucher code')} hint={L('Αν αφεθεί κενό, χρησιμοποιείται ο HR κωδικός.', 'If blank, the HR ID will be used.')}>
                <input className={txtInputCls + ' font-mono'} value={voucher} onChange={(e) => { setVoucher(e.target.value); touch() }} placeholder="employee_name" />
              </Field>
            </FormSection>

            {isEdit && (
              <>
                <FormSection title={L('Κατάσταση', 'Status')} sub={L('Ενεργός = παραγγελίες μετράνε προς την παροχή. Ανενεργός = αναστολή.', 'Active = orders count toward the benefit. Inactive = paused.')}>
                  <div className="flex items-center gap-3">
                    <Btn variant={status === 'active' ? 'primary' : 'secondary'} size="md" onClick={() => { setStatus('active'); touch() }}>{L('Ενεργός', 'Active')}</Btn>
                    <Btn variant={status === 'inactive' ? 'danger' : 'secondary'} size="md" onClick={() => { setStatus('inactive'); touch() }}>{L('Απενεργοποίηση', 'Deactivate')}</Btn>
                  </div>
                </FormSection>

                <FormSection title={L('Παροχές', 'Benefits')} sub={L('Ενεργές αναθέσεις. Πατήστε × για να ακυρώσετε.', 'Active assignments. Click × to unassign.')}>
                  {assignments.length === 0 ? (
                    <div className="text-[13px] text-ink-faint">{L('Κανένα ενεργό benefit', 'No active benefits')}</div>
                  ) : (
                    <div className="space-y-2">
                      {assignments.map((a) => {
                        const b = a.benefits
                        if (!b) return null
                        const rule = Array.isArray(b.benefit_rules) ? b.benefit_rules[0] : b.benefit_rules
                        const cadLabel = rule?.topup_cadence === 'monthly' ? L('κάθε μήνα', 'every month')
                          : rule?.topup_cadence === 'weekly' ? L('κάθε εβδομάδα', 'every week')
                          : rule?.topup_cadence === 'daily' ? L('καθημερινά', 'every day')
                          : rule?.topup_cadence === 'one_time' ? L('μία φορά', 'one-off') : ''
                        return (
                          <div key={a.id} className="flex items-center gap-3 p-3 border border-line rounded">
                            <div className="w-9 h-9 rounded bg-accent-soft text-accent flex items-center justify-center shrink-0"><Icon name="wallet" /></div>
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-[14px] truncate">{lang === 'el' ? b.name_el : b.name_en}</div>
                              <div className="text-[12px] text-ink-soft num">{moneyFull(b.credit_amount, lang)} · {cadLabel}</div>
                            </div>
                            {a.gonnaorder_voucher_code && (
                              <span className="text-[10.5px] font-mono bg-bg border border-line text-ink-faint px-1.5 py-0.5 rounded-xs shrink-0">{a.gonnaorder_voucher_code}</span>
                            )}
                            <button onClick={() => void unassign(a.id)} disabled={unassigning === a.id}
                              className="w-7 h-7 rounded-xs flex items-center justify-center text-ink-faint hover:text-danger hover:bg-danger/5 disabled:opacity-50"
                              title={L('Ακύρωση', 'Unassign')}>
                              <Icon name="x" />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Inline picker — assign a new benefit without leaving this page */}
                  <div className="mt-3">
                    {!pickerOpen ? (
                      <span className="inline-block"
                        title={assignableBenefits.length === 0
                          ? (availableBenefits.length === 0
                              ? L('Δεν υπάρχουν ενεργές παροχές — φτιάξτε μία από «Παροχές»', 'No active benefits — create one from "Benefits"')
                              : L('Όλες οι ενεργές παροχές έχουν ήδη ανατεθεί', 'All active benefits are already assigned'))
                          : undefined}>
                        <Btn variant="secondary" size="md" onClick={() => setPickerOpen(true)}
                          disabled={assignableBenefits.length === 0}>
                          <Icon name="plus" /><span>{L('Προσθήκη παροχής', 'Add benefit')}</span>
                        </Btn>
                      </span>
                    ) : (
                      <div className="flex items-center gap-2 p-3 border border-line rounded bg-bg/40">
                        <select
                          className={txtInputCls + ' flex-1'}
                          value={pickerChoice}
                          onChange={(e) => setPickerChoice(e.target.value)}
                          disabled={assigningBenefit}>
                          <option value="">{L('— Επιλέξτε παροχή —', '— Select a benefit —')}</option>
                          {assignableBenefits.map((b) => {
                            const rule = Array.isArray(b.benefit_rules) ? b.benefit_rules[0] : b.benefit_rules
                            const cad = rule?.topup_cadence === 'monthly' ? L('κάθε μήνα', 'every month')
                              : rule?.topup_cadence === 'weekly' ? L('κάθε εβδομάδα', 'every week')
                              : rule?.topup_cadence === 'daily' ? L('καθημερινά', 'every day')
                              : rule?.topup_cadence === 'one_time' ? L('μία φορά', 'one-off') : ''
                            const name = lang === 'el' ? b.name_el : b.name_en
                            return (
                              <option key={b.id} value={b.id}>
                                {name} · {moneyFull(b.credit_amount, lang)}{cad ? ` · ${cad}` : ''}
                              </option>
                            )
                          })}
                        </select>
                        <Btn variant="primary" size="md"
                          disabled={!pickerChoice || assigningBenefit}
                          onClick={() => void assignBenefit()}>
                          {assigningBenefit ? L('Ανάθεση…', 'Assigning…') : L('Ανάθεση', 'Assign')}
                        </Btn>
                        <Btn variant="secondary" size="md"
                          disabled={assigningBenefit}
                          onClick={() => { setPickerOpen(false); setPickerChoice('') }}>
                          {L('Άκυρο', 'Cancel')}
                        </Btn>
                      </div>
                    )}
                  </div>
                </FormSection>

                <FormSection title={L('Πρόσφατες παραγγελίες', 'Recent orders')} sub={L('Οι τελευταίες 30 παραγγελίες του υπαλλήλου.', 'The employee’s last 30 orders.')}>
                  {orders.length === 0 ? (
                    <div className="text-[13px] text-ink-faint">{L('Καμία παραγγελία ακόμη', 'No orders yet')}</div>
                  ) : (
                    <div className="border border-line rounded overflow-hidden">
                      <table className="w-full text-[13px]">
                        <thead className="bg-bg/40 border-b border-line">
                          <tr className="text-left text-[11px] uppercase tracking-[0.08em] text-ink-faint font-semibold">
                            <th className="px-3 py-2">{L('Ημ/νία', 'Date')}</th>
                            <th className="px-3 py-2">{L('Συνεργάτης', 'Vendor')}</th>
                            <th className="px-3 py-2 text-right">{L('Σύνολο', 'Total')}</th>
                            <th className="px-3 py-2 text-right">{L('Παροχή', 'Benefit')}</th>
                            <th className="px-3 py-2 text-right">{L('Επιπλέον', 'Extra')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {orders.map((o) => (
                            <tr key={o.id} className={o.status === 'cancelled' ? 'opacity-60 line-through' : ''}>
                              <td className="px-3 py-2 font-mono text-[12px]">{o.delivery_date}{o.status === 'cancelled' && <span className="ml-2 no-underline inline-block"><Pill tone="danger">{L('Ακυρωμένη', 'Cancelled')}</Pill></span>}</td>
                              <td className="px-3 py-2 truncate">{o.vendors?.name ?? '—'}</td>
                              <td className="px-3 py-2 text-right num">{moneyFull(o.subtotal, lang)}</td>
                              <td className="px-3 py-2 text-right num text-brand">{moneyFull(o.benefit_applied, lang)}</td>
                              <td className="px-3 py-2 text-right num text-ink-soft">{o.topup_amount > 0 ? moneyFull(o.topup_amount, lang) : '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </FormSection>
              </>
            )}

            {err && <ErrorBanner message={err} lang={lang} />}
          </>
        ) : (
          <>
            <FormSection title={L('Δείγμα CSV', 'Sample CSV')} sub={L('Κατεβάστε το πρότυπο για να δείτε τις σωστές στήλες.', 'Download the template to see the exact columns.')}>
              <div className="flex items-center gap-3 flex-wrap">
                <Btn variant="primary" size="md" onClick={downloadSampleCsv}><Icon name="file" /><span>{L('Κατέβασμα δείγματος CSV', 'Download sample CSV')}</span></Btn>
                <span className="text-[12.5px] text-ink-soft font-mono">orexi-employees-sample.csv · UTF-8</span>
              </div>
            </FormSection>

            <FormSection title={L('Μορφή αρχείου', 'File format')} sub={L('Πρώτη γραμμή = headers (προαιρετικά). Στήλες:', 'First row = headers (optional). Columns:')}>
              <div className="bg-bg/50 border border-line rounded p-4 text-[12.5px] font-mono leading-[18px] text-ink-soft overflow-x-auto">
                <div><span className="text-ink font-semibold">display_name</span>,<span className="text-ink font-semibold">email</span>,employee_id,group_code</div>
                <div className="mt-1.5">Μαρία Παπαδοπούλου,maria.p@acme.gr,HR-0001,ENG</div>
                <div>Γιώργος Αθανασίου,giorgos.a@acme.gr,HR-0002,SALES</div>
              </div>
              <p className="mt-3 text-[12.5px] text-ink-soft">{L('Υποχρεωτικό:', 'Required:')} <span className="font-mono text-ink">display_name</span>. {L('Προαιρετικά:', 'Optional:')} <span className="font-mono text-ink">email</span>, <span className="font-mono text-ink">employee_id</span> (γίνεται voucher), <span className="font-mono text-ink">group_code</span> ({L('κωδικός ομάδας από τη σελίδα «Ομάδες»· άγνωστος κωδικός = η γραμμή δεν εισάγεται και αναφέρεται', 'a group code from the «Groups» page; an unknown code = the row is not imported and is reported')}). {L('Αρχεία με 3 στήλες λειτουργούν κανονικά.', 'Files with 3 columns still work.')}</p>
            </FormSection>

            <FormSection title={L('Επικόλληση CSV', 'Paste CSV')} sub={L('Επικολλήστε τις γραμμές απευθείας εδώ.', 'Paste the rows directly here.')}>
              <textarea rows={10} value={csv} onChange={(e) => setCsv(e.target.value)}
                placeholder={'display_name,email,employee_id,group_code\nΜαρία Παπαδοπούλου,maria@acme.gr,HR-001,ENG\nΓιώργος Αντωνίου,,HR-002,'}
                className="w-full px-3 py-2 bg-surface border border-line rounded-xs text-[13px] font-mono placeholder:text-ink-faint focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15" />
              {bulkMsg && <div className="mt-3 text-sm text-ink-soft whitespace-pre-line">{bulkMsg}</div>}
            </FormSection>
          </>
        )}
      </section>

      <div className="sticky bottom-0 bg-surface/95 backdrop-blur border-t border-line">
        <div className="max-w-[860px] px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="text-[12.5px] text-ink-soft">
            {mode === 'csv'
              ? L('Άμεση εισαγωγή στην εταιρεία (διπλά παραλείπονται).', 'Direct import into the company (duplicates skipped).')
              : (dirty ? L('Μη αποθηκευμένες αλλαγές', 'You have unsaved changes') : L('Συμπληρώστε τα στοιχεία και αποθηκεύστε.', 'Fill in the fields and save.'))}
          </div>
          <div className="flex items-center gap-2">
            <Btn variant="secondary" size="md" onClick={() => navigate('/company/employees')}>{L('Ακύρωση', 'Cancel')}</Btn>
            {mode === 'csv' ? (
              <Btn variant="primary" size="md" disabled={bulkBusy} onClick={importCsv}>
                <Icon name="check" /><span>{bulkBusy ? L('Εισαγωγή…', 'Importing…') : L('Εισαγωγή', 'Import')}</span>
              </Btn>
            ) : (
              <Btn variant="primary" size="md" disabled={saving} onClick={saveOne}>
                <Icon name="check" /><span>{saving ? L('Αποθήκευση…', 'Saving…') : (isEdit ? L('Αποθήκευση', 'Save changes') : L('Δημιουργία υπαλλήλου', 'Create employee'))}</span>
              </Btn>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
