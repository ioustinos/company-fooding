import { useEffect, useState } from 'react'
import { useAuthStore } from '../../store/useAuthStore'
import { useCompanyStore } from '../../store/useCompanyStore'
import { useUIStore } from '../../store/useUIStore'
import { Icon, KPI, Btn, InfoTip, moneyFull, ErrorBanner, friendlyError, CancelledCount, CancelledNote } from '../../lib/specui'
import { SpendChart } from '../../lib/specCharts'
import { downloadCsv } from '../../lib/csv'

// vendor_discount + loyalty = discounts funded by the vendor (not the company):
// Αξία − Έκπτωση προμηθευτή − Παροχή = Πληρωμή υπαλλήλου.
type VendorPart = { vendor_discount?: number; loyalty?: number }
type Report = {
  // billed / min_topup come from dealRulesCore: billed = max(minimum, net) per period.
  // perCompany[i].minimum is a human label like '€50/ημέρα' when the company's deal has a minimum.
  totals: { orders: number; cancelled_count?: number; gross: number; benefit: number; net_benefit?: number; topup: number; billed?: number; min_topup?: number } & VendorPart
  perCompany?: Array<{ company?: string; minimum?: string | null; minimum_amount_cents?: number | null; minimum_period?: string | null; billed?: number; min_topup?: number }>
  perEmployee: ({ name: string; voucher: string; orders: number; gross: number; benefit: number; net_benefit?: number; topup: number } & VendorPart)[]
  perDay: ({ date: string; orders: number; employees: number; gross: number; benefit: number; net_benefit?: number; topup: number } & VendorPart)[]
  orders: ({ date: string | null; token: string | null; voucher: string | null; employee: string | null; gross: number; benefit: number; net_benefit?: number; topup: number; status?: string } & VendorPart)[]
  orderCountTotal: number
}

const vendorPart = (r: VendorPart) => (r.vendor_discount ?? 0) + (r.loyalty ?? 0)

type Tab = 'overview' | 'employees' | 'orders'

export default function CompanyReportsPage() {
  const { session } = useAuthStore()
  const { selectedId } = useCompanyStore()
  const { lang } = useUIStore()
  const L = (el: string, en: string) => (lang === 'el' ? el : en)
  const token = session?.access_token

  const [data, setData] = useState<Report | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [from, setFrom] = useState('2026-03-01')
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10))
  const [tab, setTab] = useState<Tab>('overview')
  const [search, setSearch] = useState('')

  async function load() {
    if (!token || !selectedId) return
    setLoading(true); setError(null)
    try {
      const r = await fetch(`/api/cf-report?companyId=${selectedId}&from=${from}&to=${to}`, { headers: { authorization: `Bearer ${token}` } })
      if (!r.ok) { const b = await r.json().catch(() => ({})); throw new Error(b.error || `HTTP ${r.status}`) }
      setData(await r.json())
    } catch (e) { setError(friendlyError(e, lang)) }
    finally { setLoading(false) }
  }
  useEffect(() => { void load() /* eslint-disable-next-line */ }, [token, selectedId])

  function setPreset(days: number) {
    const t = new Date()
    const f = new Date(); f.setDate(t.getDate() - days + 1)
    setFrom(f.toISOString().slice(0, 10)); setTo(t.toISOString().slice(0, 10))
  }

  // Month presets: offset 0 = this month, -1 = past (previous) month, etc.
  // Always covers the full month (1st through last day), regardless of today.
  function setMonthPreset(offset: number) {
    const now = new Date()
    const first = new Date(now.getFullYear(), now.getMonth() + offset, 1)
    const last = new Date(now.getFullYear(), now.getMonth() + offset + 1, 0)
    // Normalize to YYYY-MM-DD in local time to avoid TZ off-by-one.
    const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    setFrom(fmt(first))
    setTo(fmt(last))
  }

  const hasVendor = !!data && vendorPart(data.totals) > 0
  const benefitShare = data && data.totals.gross > 0
    ? Math.round((data.totals.benefit / data.totals.gross) * 100) : 0
  const avgPerOrder = data && data.totals.orders > 0
    ? data.totals.gross / data.totals.orders : 0

  const filteredEmployees = data?.perEmployee.filter((e) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return e.name.toLowerCase().includes(q) || (e.voucher || '').toLowerCase().includes(q)
  }) ?? []

  const filteredOrders = data?.orders.filter((o) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (o.employee || '').toLowerCase().includes(q) || (o.voucher || '').toLowerCase().includes(q) || (o.token || '').toLowerCase().includes(q)
  }) ?? []

  return (
    <section className="p-4 md:p-8 space-y-6 max-w-[1100px]">
      {/* header */}
      <div className="flex items-start justify-between gap-6 flex-wrap">
        <div>
          <h1 className="font-display text-[26px] leading-[32px] sm:text-[36px] sm:leading-[44px] font-semibold">{L('Αναφορές', 'Reports')}</h1>
          <p className="text-ink-soft mt-2 text-[15px]">{L('Ζωντανά δεδομένα — συγχρονισμός κάθε 30′ από GonnaOrder.', 'Live data — synced from GonnaOrder every 30 min.')}</p>
        </div>
        <div className="flex items-end gap-2">
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-[0.08em] text-ink-faint font-semibold mb-1">{L('Από', 'From')}</span>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)}
              className="h-10 px-3 bg-surface border border-line rounded-xs text-[13px] font-mono focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-[0.08em] text-ink-faint font-semibold mb-1">{L('Έως', 'To')}</span>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)}
              className="h-10 px-3 bg-surface border border-line rounded-xs text-[13px] font-mono focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15" />
          </div>
          <Btn variant="primary" size="md" disabled={loading} onClick={() => void load()}>{loading ? '…' : L('Εφαρμογή', 'Apply')}</Btn>
        </div>
      </div>

      {/* date presets — month presets first (most useful for invoicing),
          then rolling-window presets */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <button onClick={() => setMonthPreset(0)}
          className="h-8 px-3 border border-line bg-surface rounded-xs text-[12.5px] font-medium text-ink-soft hover:text-ink hover:border-ink-soft">
          {L('Τρέχων μήνας', 'This month')}
        </button>
        <button onClick={() => setMonthPreset(-1)}
          className="h-8 px-3 border border-line bg-surface rounded-xs text-[12.5px] font-medium text-ink-soft hover:text-ink hover:border-ink-soft">
          {L('Προηγούμενος μήνας', 'Past month')}
        </button>
        <span className="text-ink-faint text-[11px] mx-1">·</span>
        {([
          [L('Τελευταίες 7 ημέρες', 'Last 7 days'), 7],
          [L('Τελευταίες 30 ημέρες', 'Last 30 days'), 30],
          [L('Τελευταίοι 90 ημέρες', 'Last 90 days'), 90],
        ] as [string, number][]).map(([label, n]) => (
          <button key={n} onClick={() => setPreset(n)}
            className="h-8 px-3 border border-line bg-surface rounded-xs text-[12.5px] font-medium text-ink-soft hover:text-ink hover:border-ink-soft">
            {label}
          </button>
        ))}
      </div>

      {error && <ErrorBanner message={error} onRetry={() => void load()} lang={lang} />}
      {loading && !data && <div className="text-ink-soft">{L('Φόρτωση…', 'Loading…')}</div>}

      {data && (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <KPI label={L('Παραγγελίες', 'Orders')} value={data.totals.orders.toLocaleString()}
              tone="warn" icon="shop" sub={<>{L(`μ.ό. ${moneyFull(avgPerOrder, lang)}/παρ.`, `${moneyFull(avgPerOrder, lang)} avg/order`)} · <CancelledCount count={data.totals.cancelled_count} lang={lang} /></>} />
            <KPI label={L('Συνολική δαπάνη', 'Total spend')} value={moneyFull(data.totals.gross, lang)}
              tone="accent" icon="wallet" sub={`${from} → ${to}`} />
            {(() => {
              // Big number = gross benefit covered. Subline composes 3 pieces:
              //   1. '%' of total spend the benefit covered (always)
              //   2. post-discount net benefit (when a vendor discount applies)
              //   3. '+€X ελάχιστη χρέωση' when the deal's minimum-commitment
              //      rule kicked in for this period (so admins can see where
              //      the invoice total came from without hunting around).
              // Pieces 2 and 3 are composed via a filter so a company with
              // only a discount OR only a minimum OR both reads naturally.
              const gross = data.totals.benefit
              const net = data.totals.net_benefit ?? gross
              const hasDiscount = gross > 0 && net < gross
              const discountPct = hasDiscount ? Math.round(((gross - net) / gross) * 100) : 0
              const minTopup = data.totals.min_topup ?? 0
              const hasMinTopup = minTopup > 0
              const parts: string[] = [`${benefitShare}%`]
              if (hasDiscount) {
                parts.push(L(
                  `${moneyFull(net, lang)} μετά την έκπτωση ${discountPct}%`,
                  `${moneyFull(net, lang)} after ${discountPct}% discount`
                ))
              }
              if (hasMinTopup) {
                // Append the deal's own minimum label (e.g. '€50/ημέρα') so the
                // user sees WHY the top-up applied, not just how much.
                const dealMin = (data.perCompany ?? [])[0]?.minimum
                const minPiece = L(
                  `+${moneyFull(minTopup, lang)} ελάχιστη χρέωση`,
                  `+${moneyFull(minTopup, lang)} minimum charge`
                )
                parts.push(dealMin ? `${minPiece} (${dealMin})` : minPiece)
              }
              return (
                <KPI label={<>{L('Καλύφθηκε από παροχή', 'Covered by benefit')} <InfoTip>{L(
                    'Το μέρος της δαπάνης που κάλυψε η παροχή της εταιρείας. Αν ο συνεργάτης έχει έκπτωση ή ελάχιστη χρέωση, εμφανίζονται στην υποσημείωση.',
                    'The portion of spend covered by the company benefit. Vendor discounts and minimum charges show in the sub-line.',
                  )}</InfoTip></>} value={moneyFull(gross, lang)}
                  tone="success" icon="chart" sub={parts.join(' · ')} />
              )
            })()}
            <KPI label={L('Πληρωμή υπαλλήλων', 'Employees paid')} value={moneyFull(data.totals.topup, lang)}
              tone="brand" icon="users" sub={L('επιπλέον της παροχής', 'extra beyond benefit')} />
          </div>
          <CancelledNote count={data.totals.cancelled_count} lang={lang} />

          {/* Minimum-charge line — only renders when the company's deal has a
              minimum commitment rule. Shows the rule in plain text, plus
              (when triggered) the top-up amount for the current period. */}
          {(() => {
            const co = (data.perCompany ?? [])[0]
            const minLabel = co?.minimum
            if (!minLabel) return null
            const triggered = (data.totals.min_topup ?? 0) > 0
            return (
              <div className={`rounded-md border px-4 py-3 text-[13px] flex items-center justify-between gap-4 flex-wrap ${
                triggered ? 'border-warn/40 bg-warn/5' : 'border-line bg-surface'
              }`}>
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-brand-soft text-brand"><Icon name="shop" /></span>
                  <div>
                    <div className="font-semibold inline-flex items-center gap-1.5">
                      {L('Ελάχιστη χρέωση', 'Minimum charge')} <span className="num">{minLabel}</span>
                      <InfoTip>{L(
                        'Συμφωνημένο ελάχιστο ποσό που χρεώνεται η εταιρεία για την περίοδο. Αν η παροχή πέσει κάτω από αυτό, η διαφορά προστίθεται στο τιμολόγιο.',
                        'Agreed minimum the company is charged per period. If benefit falls below it, the shortfall is added to the invoice.',
                      )}</InfoTip>
                    </div>
                    <div className="text-[12px] text-ink-soft">
                      {triggered
                        ? L(`Ενεργοποιήθηκε για αυτή την περίοδο — πρόσθετη χρέωση +${moneyFull(data.totals.min_topup ?? 0, lang)}.`,
                            `Triggered for this period — extra charge +${moneyFull(data.totals.min_topup ?? 0, lang)}.`)
                        : L('Δεν ενεργοποιήθηκε (η παροχή κάλυψε το ελάχιστο).', 'Not triggered (benefit covered the minimum).')}
                    </div>
                  </div>
                </div>
                {typeof data.totals.billed === 'number' && (
                  <div className="text-right">
                    <div className="text-[11px] uppercase tracking-[0.08em] text-ink-faint font-semibold">{L('Προς τιμολόγηση', 'To invoice')}</div>
                    <div className="num text-[16px] font-semibold text-brand">{moneyFull(data.totals.billed, lang)}</div>
                  </div>
                )}
              </div>
            )
          })()}

          {/* tabs */}
          <div className="flex items-center gap-0.5 bg-bg border border-line rounded p-0.5 w-fit">
            {(['overview', 'employees', 'orders'] as Tab[]).map((k) => (
              <button key={k} onClick={() => setTab(k)}
                className={`px-3 py-1.5 rounded-xs text-[12.5px] font-medium transition ${tab === k ? 'bg-surface shadow-sm text-ink' : 'text-ink-soft hover:text-ink'}`}>
                {k === 'overview' ? L('Επισκόπηση', 'Overview') : k === 'employees' ? L('Ανά υπάλληλο', 'Per employee') : L('Παραγγελίες', 'Orders')}
                <span className="num text-ink-faint ml-1">{k === 'overview' ? data.perDay.length : k === 'employees' ? data.perEmployee.length : data.orderCountTotal}</span>
              </button>
            ))}
          </div>

          {tab === 'overview' && (
            <>
              <div className="bg-surface border border-line rounded-md shadow-sm p-5">
                <div className="flex items-start justify-between mb-3 flex-wrap gap-3">
                  <div>
                    <h2 className="font-display text-[18px] font-semibold">{L('Δαπάνες στην περίοδο', 'Spend over period')}</h2>
                    <p className="text-[11.5px] text-ink-faint font-mono mt-0.5">{from} → {to}</p>
                  </div>
                  <div className="flex items-center gap-4 text-[11.5px] text-ink-soft">
                    <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-brand"></span>{L('Παροχή', 'Benefit')}</span>
                    <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-accent"></span>{L('Επιπλέον', 'Extra')}</span>
                    <span className="inline-flex items-center gap-1.5"><span className="w-3 h-[1.5px] bg-ink-soft"></span>{L('Παραγγελίες', 'Orders')}</span>
                  </div>
                </div>
                {(() => {
                  // Pass the per-day minimum threshold so the chart can draw
                  // a reference line. Only when the deal uses a fixed-amount
                  // minimum with period='day' — weekly/monthly minimums don't
                  // map cleanly to a daily bar height.
                  const co = (data.perCompany ?? [])[0]
                  const minPerDay = (co?.minimum_period === 'day' && typeof co?.minimum_amount_cents === 'number')
                    ? co.minimum_amount_cents : null
                  return (
                    <SpendChart
                      data={data.perDay.map((d) => ({
                        date: d.date,
                        benefit: d.benefit,
                        extra: Math.max(0, d.gross - d.benefit - vendorPart(d)),
                        orders: d.orders,
                      }))}
                      lang={lang} height={240} minPerDayCents={minPerDay} />
                  )
                })()}
              </div>
            <div className="bg-surface border border-line rounded-md shadow-sm">
              <div className="p-4 border-b border-line">
                <h2 className="font-display text-[18px] font-semibold">{L('Ανά ημέρα', 'Per day')}</h2>
              </div>
              {data.perDay.length === 0 ? (
                <div className="p-6 text-ink-faint text-center">{L('Καμία δραστηριότητα στην περίοδο', 'No activity in the period')}</div>
              ) : (
                <table className="w-full text-[13.5px]">
                  <thead className="bg-bg/40 border-b border-line">
                    <tr className="text-left text-[11px] uppercase tracking-[0.08em] text-ink-faint font-semibold">
                      <th className="px-4 py-2.5">{L('Ημέρα', 'Day')}</th>
                      <th className="px-4 py-2.5 text-right">{L('Παρ.', 'Ord.')}</th>
                      <th className="px-4 py-2.5 text-right">{L('Υπάλληλοι', 'Employees')}</th>
                      <th className="px-4 py-2.5 text-right">{L('Δαπάνη', 'Spend')}</th>
                      {hasVendor && <th className="px-4 py-2.5 text-right">{L('Έκπτωση προμηθευτή', 'Vendor discount')}</th>}
                      <th className="px-4 py-2.5 text-right">{L('Παροχή', 'Benefit')}</th>
                      <th className="px-4 py-2.5 text-right">{L('Επιπλέον', 'Extra')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {data.perDay.map((d) => (
                      <tr key={d.date} className="hover:bg-brand-soft/20">
                        <td className="px-4 py-2 font-mono text-[12px]">{d.date}</td>
                        <td className="px-4 py-2 text-right num">{d.orders}</td>
                        <td className="px-4 py-2 text-right num text-ink-soft">{d.employees}</td>
                        <td className="px-4 py-2 text-right num">{moneyFull(d.gross, lang)}</td>
                        {hasVendor && <td className="px-4 py-2 text-right num text-ink-soft">{vendorPart(d) > 0 ? moneyFull(vendorPart(d), lang) : '—'}</td>}
                        <td className="px-4 py-2 text-right num text-brand">{moneyFull(d.benefit, lang)}</td>
                        <td className="px-4 py-2 text-right num text-ink-soft">{moneyFull(d.topup, lang)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            </>
          )}

          {(tab === 'employees' || tab === 'orders') && (
            <div className="flex items-center gap-3 flex-wrap">
              <div className="max-w-xs relative flex-1 min-w-[200px]">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"><Icon name="search" /></span>
                <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
                  placeholder={tab === 'employees' ? L('Αναζήτηση υπαλλήλου ή voucher…', 'Search employee or voucher…') : L('Αναζήτηση παραγγελίας…', 'Search order…')}
                  className="w-full h-10 pl-10 pr-3 bg-surface border border-line rounded-xs text-[14px] placeholder:text-ink-faint focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15" />
              </div>
              <Btn variant="secondary" size="md" onClick={() => {
                const stamp = `${from}-${to}`
                if (tab === 'employees') {
                  downloadCsv(`employees-${stamp}.csv`,
                    ['name', 'voucher', 'orders', 'spend_eur', 'vendor_discount_eur', 'benefit_eur', 'topup_eur'],
                    filteredEmployees.map((e) => [e.name, e.voucher, e.orders, (e.gross / 100).toFixed(2), (vendorPart(e) / 100).toFixed(2), (e.benefit / 100).toFixed(2), (e.topup / 100).toFixed(2)]))
                } else {
                  downloadCsv(`orders-${stamp}.csv`,
                    ['date', 'token', 'voucher', 'employee', 'total_eur', 'vendor_discount_eur', 'benefit_eur', 'topup_eur'],
                    filteredOrders.map((o) => [o.date ?? '', o.token ?? '', o.voucher ?? '', o.employee ?? '', (o.gross / 100).toFixed(2), (vendorPart(o) / 100).toFixed(2), (o.benefit / 100).toFixed(2), (o.topup / 100).toFixed(2)]))
                }
              }}><Icon name="file" /><span>{L('Εξαγωγή CSV', 'Export CSV')}</span></Btn>
            </div>
          )}

          {tab === 'employees' && (
            <div className="bg-surface border border-line rounded-md shadow-sm overflow-hidden">
              <table className="w-full text-[13.5px]">
                <thead className="bg-bg/40 border-b border-line">
                  <tr className="text-left text-[11px] uppercase tracking-[0.08em] text-ink-faint font-semibold">
                    <th className="px-4 py-2.5">{L('Υπάλληλος', 'Employee')}</th>
                    <th className="px-4 py-2.5">{L('Voucher', 'Voucher')}</th>
                    <th className="px-4 py-2.5 text-right">{L('Παρ.', 'Ord.')}</th>
                    <th className="px-4 py-2.5 text-right">{L('Δαπάνη', 'Spend')}</th>
                    {hasVendor && <th className="px-4 py-2.5 text-right">{L('Έκπτωση προμηθευτή', 'Vendor discount')}</th>}
                    <th className="px-4 py-2.5 text-right">{L('Παροχή', 'Benefit')}</th>
                    <th className="px-4 py-2.5 text-right">{L('Επιπλέον', 'Extra')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredEmployees.map((e, i) => (
                    <tr key={i} className="hover:bg-brand-soft/20">
                      <td className="px-4 py-2 truncate">{e.name}</td>
                      <td className="px-4 py-2 font-mono text-[12px] text-ink-soft">{e.voucher}</td>
                      <td className="px-4 py-2 text-right num">{e.orders}</td>
                      <td className="px-4 py-2 text-right num">{moneyFull(e.gross, lang)}</td>
                      {hasVendor && <td className="px-4 py-2 text-right num text-ink-soft">{vendorPart(e) > 0 ? moneyFull(vendorPart(e), lang) : '—'}</td>}
                      <td className="px-4 py-2 text-right num text-brand">{moneyFull(e.benefit, lang)}</td>
                      <td className="px-4 py-2 text-right num text-ink-soft">{moneyFull(e.topup, lang)}</td>
                    </tr>
                  ))}
                  {filteredEmployees.length === 0 && (
                    <tr><td colSpan={hasVendor ? 7 : 6} className="px-4 py-6 text-center text-ink-faint">{L('Κανείς δεν παρήγγειλε ακόμη', 'Nobody ordered yet')}</td></tr>
                  )}
                </tbody>
              </table>
              <div className="p-3 border-t border-line text-[12px] text-ink-soft flex items-center justify-between">
                <span>{L(`Εμφάνιση ${filteredEmployees.length} από ${data.perEmployee.length}`, `Showing ${filteredEmployees.length} of ${data.perEmployee.length}`)}</span>
                <span className="text-ink-faint">{L('Σύνολο δαπάνης:', 'Total spend:')} <span className="num text-ink font-semibold ml-1">{moneyFull(filteredEmployees.reduce((a, e) => a + e.gross, 0), lang)}</span></span>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="bg-surface border border-line rounded-md shadow-sm overflow-hidden">
              <table className="w-full text-[13px]">
                <thead className="bg-bg/40 border-b border-line">
                  <tr className="text-left text-[11px] uppercase tracking-[0.08em] text-ink-faint font-semibold">
                    <th className="px-4 py-2.5">{L('Ημ/νία', 'Date')}</th>
                    <th className="px-4 py-2.5">{L('Token', 'Token')}</th>
                    <th className="px-4 py-2.5">{L('Υπάλληλος', 'Employee')}</th>
                    <th className="px-4 py-2.5 text-right">{L('Σύνολο', 'Total')}</th>
                    {hasVendor && <th className="px-4 py-2.5 text-right">{L('Έκπτωση προμηθευτή', 'Vendor discount')}</th>}
                    <th className="px-4 py-2.5 text-right">{L('Παροχή', 'Benefit')}</th>
                    <th className="px-4 py-2.5 text-right">{L('Επιπλέον', 'Extra')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredOrders.map((o, i) => {
                    // No-voucher order: employee ate without using their voucher.
                    // Shown for visibility but not billable (benefit stays 0).
                    const noVoucher = !o.voucher || o.voucher.trim() === ''
                    return (
                      <tr key={i} className="hover:bg-brand-soft/20">
                        <td className="px-4 py-2 font-mono text-[12px]">{o.date ?? '—'}</td>
                        <td className="px-4 py-2 font-mono text-[12px] text-ink-soft truncate">{o.token ?? '—'}</td>
                        <td className="px-4 py-2 truncate">
                          <span>{o.employee ?? (o.voucher ?? '—')}</span>
                          {noVoucher && (
                            <span className="ml-2 inline-block px-1.5 py-0.5 rounded-xs text-[10px] font-semibold uppercase tracking-[0.05em] bg-ink-faint/10 text-ink-soft align-middle"
                              title={L('Παραγγελία χωρίς voucher — εμφάνιση για ορατότητα, δεν τιμολογείται', 'No-voucher order — shown for visibility, not billable')}>
                              {L('χωρίς voucher', 'no voucher')}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2 text-right num">{moneyFull(o.gross, lang)}</td>
                        {hasVendor && <td className="px-4 py-2 text-right num text-ink-soft">{vendorPart(o) > 0 ? moneyFull(vendorPart(o), lang) : '—'}</td>}
                        <td className="px-4 py-2 text-right num text-brand">{noVoucher ? '—' : moneyFull(o.benefit, lang)}</td>
                        <td className="px-4 py-2 text-right num text-ink-soft">{o.topup > 0 ? moneyFull(o.topup, lang) : '—'}</td>
                      </tr>
                    )
                  })}
                  {filteredOrders.length === 0 && (
                    <tr><td colSpan={hasVendor ? 7 : 6} className="px-4 py-6 text-center text-ink-faint">{L('Καμία παραγγελία', 'No orders')}</td></tr>
                  )}
                </tbody>
              </table>
              <div className="p-3 border-t border-line text-[12px] text-ink-soft flex items-center justify-between">
                <span>{L(`Εμφάνιση ${filteredOrders.length} από ${data.orderCountTotal}`, `Showing ${filteredOrders.length} of ${data.orderCountTotal}`)}</span>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  )
}
