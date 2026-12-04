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
