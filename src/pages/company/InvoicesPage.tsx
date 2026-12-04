import { useEffect, useMemo, useState } from 'react'
import { useAuthStore } from '../../store/useAuthStore'
import { useCompanyStore } from '../../store/useCompanyStore'
import { useUIStore } from '../../store/useUIStore'
import { Icon, Btn, KPI, Pill, InfoTip, moneyFull, ErrorBanner, friendlyError, CancelledCount, CancelledNote } from '../../lib/specui'
import { downloadInvoicePdf } from '../../lib/invoicePdf'

type Invoice = {
  vendor_id: string | null; vendor_name: string; month: string; orders: number;
  gross: number;
  benefit: number              // legacy alias = gross
  benefit_gross: number
  discount_cents: number
  benefit_net: number
  discount_pct: number
  discount_mixed?: boolean
  minimum_topup?: number       // extra owed to reach the deal's minimum commitment
  billed?: number              // what to invoice = net + minimum top-up
  extra: number; status: 'open' | 'current'
}
type Data = {
  period: { from: string; to: string }
  totals: {
    orders: number; gross: number; cancelled_count?: number;
    benefit: number; benefit_gross: number; discount_cents: number; benefit_net: number;
    minimum_topup?: number; billed?: number
    extra: number
  }
  invoices: Invoice[]
}

const monthLabel = (m: string, lang: 'el' | 'en') => {
  const [y, mo] = m.split('-')
  const d = new Date(Number(y), Number(mo) - 1, 1)
  return d.toLocaleDateString(lang === 'el' ? 'el-GR' : 'en-GB', { month: 'long', year: 'numeric' })
}

export default function InvoicesPage() {
  const { session } = useAuthStore()
  const { selectedId } = useCompanyStore()
  const { lang } = useUIStore()
  const L = (el: string, en: string) => (lang === 'el' ? el : en)
  const token = session?.access_token

  const [data, setData] = useState<Data | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [from, setFrom] = useState('2026-03-01')
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10))
  const [tab, setTab] = useState<'all' | 'open' | 'current'>('all')
  const [company, setCompany] = useState<{ name: string; vat_number: string | null; billing_email: string | null } | null>(null)

  async function load() {
    if (!token || !selectedId) return
    setLoading(true); setError(null)
    try {
      const r = await fetch(`/api/cf-invoices?companyId=${selectedId}&from=${from}&to=${to}`, { headers: { authorization: `Bearer ${token}` } })
      if (!r.ok) { const b = await r.json().catch(() => ({})); throw new Error(b.error || `HTTP ${r.status}`) }
      setData(await r.json())
    } catch (e) { setError(friendlyError(e, lang)) }
    finally { setLoading(false) }
  }
  useEffect(() => { void load() /* eslint-disable-next-line */ }, [token, selectedId])

  // pull company profile for the PDF header
  useEffect(() => {
    if (!token || !selectedId) return
    ;(async () => {
      try {
        const r = await fetch(`/api/cf-company?companyId=${selectedId}`, { headers: { authorization: `Bearer ${token}` } })
        if (r.ok) { const d = await r.json(); setCompany(d.company) }
      } catch { /* ignore */ }
    })()
  }, [token, selectedId])

  function exportPdf(inv: Invoice) {
    if (!company) return
    downloadInvoicePdf({
      company,
      vendor: { name: inv.vendor_name, legal_name: null },
      invoice: {
        vendor_name: inv.vendor_name,
        month: inv.month,
        orders: inv.orders,
        gross: inv.gross,
        benefit: inv.benefit_gross,
        benefit_gross: inv.benefit_gross,
        discount_cents: inv.discount_cents,
        benefit_net: inv.benefit_net,
        discount_pct: inv.discount_pct,
        minimum_topup: inv.minimum_topup ?? 0,
        billed: inv.billed ?? inv.benefit_net,
        extra: inv.extra,
      },
      lang,
    })
  }

  const grouped = useMemo(() => {
    type Total = { gross: number; benefit_gross: number; discount_cents: number; benefit_net: number; minimum_topup: number; billed: number; extra: number; orders: number }
    if (!data) return [] as { month: string; rows: Invoice[]; total: Total }[]
    const map = new Map<string, { month: string; rows: Invoice[]; total: Total }>()
    for (const inv of data.invoices) {
      if (tab !== 'all' && inv.status !== tab) continue
      const g = map.get(inv.month) ?? { month: inv.month, rows: [], total: { gross: 0, benefit_gross: 0, discount_cents: 0, benefit_net: 0, minimum_topup: 0, billed: 0, extra: 0, orders: 0 } }
      g.rows.push(inv)
      g.total.gross += inv.gross
      g.total.benefit_gross += inv.benefit_gross
      g.total.discount_cents += inv.discount_cents
      g.total.benefit_net += inv.benefit_net
      g.total.minimum_topup += inv.minimum_topup ?? 0
      g.total.billed += inv.billed ?? inv.benefit_net
      g.total.extra += inv.extra
      g.total.orders += inv.orders
      map.set(inv.month, g)
    }
    return [...map.values()].sort((a, b) => b.month.localeCompare(a.month))
  }, [data, tab])

  return (
    <section className="p-4 md:p-8 space-y-6 max-w-[1100px]">
      <div className="flex items-start justify-between gap-6 flex-wrap">
        <div>
          <h1 className="font-display text-[26px] leading-[32px] sm:text-[36px] sm:leading-[44px] font-semibold">{L('Τιμολόγια', 'Invoices')}</h1>
          <p className="text-ink-soft mt-2 text-[15px]">{L('Αυτόματα παραγόμενα από τη χρήση παροχής ανά μήνα και συνεργάτη.', 'Auto-derived from benefit usage per month per vendor.')}</p>
        </div>
        <div className="flex items-end gap-2">
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-[0.08em] text-ink-faint font-semibold mb-1">{L('Από', 'From')}</span>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-10 px-3 bg-surface border border-line rounded-xs text-[13px] font-mono" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-[0.08em] text-ink-faint font-semibold mb-1">{L('Έως', 'To')}</span>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-10 px-3 bg-surface border border-line rounded-xs text-[13px] font-mono" />
          </div>
          <Btn variant="primary" size="md" disabled={loading} onClick={() => void load()}>{loading ? '…' : L('Εφαρμογή', 'Apply')}</Btn>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={() => void load()} lang={lang} />}
      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <KPI label={L('Σύνολο τιμολογίων', 'Invoices')} value={data.invoices.length} tone="brand" icon="file" />
            <KPI label={L('Δαπάνη', 'Spend')} value={moneyFull(data.totals.gross, lang)} tone="accent" icon="wallet"
              sub={<CancelledCount count={data.totals.cancelled_count} lang={lang} />} />
            <KPI
              label={
                <>
                  {L('Προς τιμολόγηση', 'To invoice')}{' '}
                  <InfoTip>{L(
                    'Το ποσό που αναμένεται να χρεώσει ο συνεργάτης. Ένδειξη μόνο — το επίσημο τιμολόγιο εκδίδεται από τον ίδιο μέσω του φορολογικού του συστήματος.',
                    'What the vendor is expected to invoice. For reference only — the actual invoice is issued by the vendor via their tax-authority system.',
                  )}</InfoTip>
                </>
              }
              value={moneyFull(data.totals.billed ?? data.totals.benefit_net, lang)}
              tone="success" icon="chart"
              sub={[
                data.totals.discount_cents > 0
                  ? L(`συνολικό ${moneyFull(data.totals.benefit_gross, lang)} − έκπτωση ${moneyFull(data.totals.discount_cents, lang)}`,
                      `total ${moneyFull(data.totals.benefit_gross, lang)} − discount ${moneyFull(data.totals.discount_cents, lang)}`)
                  : null,
                (data.totals.minimum_topup ?? 0) > 0
                  ? L(`+ ${moneyFull(data.totals.minimum_topup ?? 0, lang)} ελάχιστη χρέωση`, `+ ${moneyFull(data.totals.minimum_topup ?? 0, lang)} minimum commitment`)
                  : null,
              ].filter(Boolean).join(' · ') || L('αυτό χρεώνεται η εταιρεία', 'this is what the company is billed')}
            />
            <KPI label={L('Από υπαλλήλους', 'Paid by employees')} value={moneyFull(data.totals.extra, lang)} tone="warn" icon="users" sub={L('εκτός παροχής', 'beyond the benefit')} />
          </div>
          <CancelledNote count={data.totals.cancelled_count} lang={lang}
            extra={L('Το πλήθος αφορά όλη την περίοδο, και μήνες χωρίς άλλη παραγγελία.', 'The count covers the whole period, including months with no other order.')} />

          <div className="flex items-center gap-0.5 bg-bg border border-line rounded p-0.5 w-fit">
            {(['all', 'current', 'open'] as const).map((k) => (
              <button key={k} onClick={() => setTab(k)}
                className={`px-3 py-1.5 rounded-xs text-[12.5px] font-medium transition ${tab === k ? 'bg-surface shadow-sm text-ink' : 'text-ink-soft hover:text-ink'}`}>
                {k === 'all' ? L('Όλα', 'All') : k === 'current' ? L('Τρέχων μήνας', 'Current month') : L('Προηγούμενοι', 'Past months')}
              </button>
            ))}
          </div>

          {grouped.length === 0 ? (
            <div className="rounded-md border border-dashed border-line bg-surface p-12 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-brand-soft text-brand mb-3"><Icon name="file" /></div>
              <div className="font-display text-[20px] font-semibold">{L('Κανένα τιμολόγιο στην περίοδο', 'No invoices in this period')}</div>
            </div>
          ) : (
            <div className="space-y-6">
              {grouped.map((g) => (
                <div key={g.month} className="bg-surface border border-line rounded-md shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between p-4 border-b border-line">
                    <h2 className="font-display text-[18px] font-semibold flex items-center gap-2">
                      {monthLabel(g.month, lang)}
                      {g.month === new Date().toISOString().slice(0, 7) && <Pill tone="accent">{L('τρέχων', 'current')}</Pill>}
                    </h2>
                    <div className="text-right text-[12.5px]">
                      <div className="num text-[16px] font-semibold">{moneyFull(g.total.billed, lang)}</div>
                      <div className="text-ink-faint">
                        {[
                          g.total.discount_cents > 0
                            ? L(`συνολικό ${moneyFull(g.total.benefit_gross, lang)} − ${moneyFull(g.total.discount_cents, lang)}`,
                                `total ${moneyFull(g.total.benefit_gross, lang)} − ${moneyFull(g.total.discount_cents, lang)}`)
                            : null,
                          g.total.minimum_topup > 0
                            ? L(`+ ${moneyFull(g.total.minimum_topup, lang)} ελάχιστη χρέωση`, `+ ${moneyFull(g.total.minimum_topup, lang)} minimum`)
                            : null,
                        ].filter(Boolean).join(' · ') || L('παροχή προς τιμολόγηση', 'billable benefit')}
                      </div>
                    </div>
                  </div>
                  {/* 11-column table was too wide for the page container. Tidied to 8:
                      - Collapsed Συνολική + Έκπτωση into a sub-line under Χρεώσιμη.
                      - Collapsed Ελάχιστη χρέωση into a sub-line under Προς τιμολόγηση.
                      - Tightened cell padding + text, headers allowed to wrap.
                      - Container is overflow-x-auto as a safety net for narrow viewports. */}
                  <div className="overflow-x-auto">
                  <table className="w-full text-[13px]">
                    <thead className="bg-bg/40 border-b border-line">
                      <tr className="text-left text-[10.5px] uppercase tracking-[0.07em] text-ink-faint font-semibold align-bottom">
                        <th className="px-3 py-2">{L('Συνεργάτης', 'Vendor')}</th>
                        <th className="px-3 py-2 text-right">{L('Παρ.', 'Ord.')}</th>
                        <th className="px-3 py-2 text-right">{L('Δαπάνη', 'Spend')}</th>
                        <th className="px-3 py-2 text-right whitespace-normal leading-tight max-w-[110px]">
                          {L('Παροχή χρεώσιμη', 'Benefit chargeable')}{' '}
                          <InfoTip align="end">{L(
                            'Παροχή που αντλήθηκε, μείον τυχόν συμφωνημένη έκπτωση συνεργάτη. Αυτό είναι το ποσό που αντιστοιχεί στη χρήση — χωρίς τον ΦΠΑ και χωρίς την ελάχιστη χρέωση.',
                            'Benefit consumed, minus any agreed vendor discount. The amount tied to actual usage — before VAT and before any minimum top-up.',
                          )}</InfoTip>
                        </th>
                        <th className="px-3 py-2 text-right whitespace-normal leading-tight max-w-[110px]">
                          {L('Προς τιμολόγηση', 'To invoice')}{' '}
                          <InfoTip align="end">{L(
                            'Παροχή χρεώσιμη + τυχόν ελάχιστη χρέωση αν η παροχή δεν την κάλυψε. Ένδειξη — επίσημο τιμολόγιο εκδίδει ο συνεργάτης.',
                            'Chargeable benefit + any minimum top-up when benefit didn\'t meet it. Indicative — the official invoice comes from the vendor.',
                          )}</InfoTip>
                        </th>
                        <th className="px-3 py-2 text-right">{L('Επιπλέον', 'Extra')}</th>
                        <th className="px-3 py-2">{L('Κατάσταση', 'Status')}</th>
                        <th className="px-3 py-2 text-right">PDF</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {g.rows.map((inv) => {
                        const hasDiscount = inv.discount_cents > 0
                        const hasMin = (inv.minimum_topup ?? 0) > 0
                        const billed = inv.billed ?? inv.benefit_net
                        return (
                          <tr key={`${inv.vendor_id}-${inv.month}`} className="hover:bg-brand-soft/20">
                            <td className="px-3 py-2"><div className="flex items-center gap-2"><Icon name="shop" /><span className="font-medium">{inv.vendor_name}</span></div></td>
                            <td className="px-3 py-2 text-right num">{inv.orders}</td>
                            <td className="px-3 py-2 text-right num">{moneyFull(inv.gross, lang)}</td>
                            {/* Chargeable benefit = net benefit after vendor discount.
                                Sub-line shows the breakdown "συνολικό − έκπτωση" when a discount applies. */}
                            <td className="px-3 py-2 text-right">
                              <div className="num font-medium">{moneyFull(inv.benefit_net, lang)}</div>
                              {hasDiscount && (
                                <div className="text-[10.5px] text-ink-faint num leading-tight whitespace-nowrap">
                                  {L('από', 'from')} {moneyFull(inv.benefit_gross, lang)}
                                  {' − '}{moneyFull(inv.discount_cents, lang)}
                                  {!inv.discount_mixed && inv.discount_pct > 0 && <> ({inv.discount_pct}%)</>}
                                </div>
                              )}
                            </td>
                            {/* To invoice = billed amount. Sub-line surfaces the minimum top-up when it kicked in. */}
                            <td className="px-3 py-2 text-right">
                              <div className="num text-brand font-semibold">{moneyFull(billed, lang)}</div>
                              {hasMin && (
                                <div className="text-[10.5px] text-ink-faint num leading-tight whitespace-nowrap">
                                  {L('περιλ.', 'incl.')} +{moneyFull(inv.minimum_topup ?? 0, lang)} {L('ελάχιστη', 'minimum')}
                                </div>
                              )}
                            </td>
                            <td className="px-3 py-2 text-right num text-ink-soft">{moneyFull(inv.extra, lang)}</td>
                            <td className="px-3 py-2"><Pill tone={inv.status === 'current' ? 'accent' : 'warn'}>{inv.status === 'current' ? L('τρέχον', 'current') : L('εκκρεμές', 'open')}</Pill></td>
                            <td className="px-3 py-2 text-right">
                              <button onClick={() => exportPdf(inv)} disabled={!company} title={L('Κατέβασμα PDF', 'Download PDF')}
                                className="text-ink-faint hover:text-brand disabled:opacity-30 inline-flex items-center justify-center w-7 h-7 rounded hover:bg-brand-soft/40">
                                <Icon name="file" size={14} />
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
