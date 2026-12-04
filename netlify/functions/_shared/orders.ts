// The one rule for cancelled orders (CF-118 · Cancelled orders never count in
// money totals). Ioustinos, 4 Dec 2026: «Never in money».
//
// A cancelled order never counts in any money total (spend, benefit, top-up,
// discount, invoice, minimum). Functions that total orders select `status`,
// split the rows with splitCancelled(), sum only `live`, and return
// `cancelled_count` next to their totals so screens can show it.
//
// Note: only orders cancelled AFTER they closed are in CF (the sync loads
// CLOSED orders; the webhook flips existing rows to cancelled, CF-116).
// Orders cancelled before closing never reach CF and are not counted here.

export const CANCELLED_STATUS = 'cancelled'

export function isCancelled(o: { status?: string | null }): boolean {
  return (o.status ?? '').toLowerCase() === CANCELLED_STATUS
}

export function splitCancelled<T extends { status?: string | null }>(
  rows: readonly T[],
): { live: T[]; cancelled_count: number } {
  const live: T[] = []
  let cancelled_count = 0
  for (const r of rows) {
    if (isCancelled(r)) cancelled_count++
    else live.push(r)
  }
  return { live, cancelled_count }
}

// ── paging (CF-118 · REUSE-PROPOSALS C5) ────────────────────────────────────
// The Supabase API returns at most 1,000 rows per request, whatever
// `.limit()` says (verified 2026-12-04: limit(10000) → 1000 rows). A money
// sum over a long range must page. selectAll() runs `page(from, to)` for
// 1,000-row pages until a short page comes back.
//
// The query MUST have a total order, or pages can skip or repeat rows:
// finish it with `.order('id')` (add it after any other `.order()`).
//
//   const rows = await selectAll<Row>((from, to) =>
//     sb.from('orders').select('...').eq('company_id', id).order('id').range(from, to))

const PAGE_SIZE = 1000
const MAX_PAGES = 500 // 500,000 rows: a runaway guard, not a limit anyone should hit

export async function selectAll<T>(
  page: (from: number, to: number) => PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>,
): Promise<T[]> {
  const out: T[] = []
  for (let i = 0; i < MAX_PAGES; i++) {
    const { data, error } = await page(i * PAGE_SIZE, i * PAGE_SIZE + PAGE_SIZE - 1)
    if (error) throw new Error(`Failed to load orders (page ${i + 1}): ${error.message}`)
    const rows = (data ?? []) as T[]
    out.push(...rows)
    if (rows.length < PAGE_SIZE) return out
  }
  throw new Error(`selectAll: more than ${MAX_PAGES * PAGE_SIZE} rows; narrow the range`)
}
