const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const pad = (n: number) => n.toString().padStart(2, '0')

/**
 * Accepts a number, a numeric string (Sequelize DECIMAL columns are serialised as strings)
 * or the legacy MongoDB shape `{ $numberDecimal: "3.5" }`. Anything else becomes 0.
 */
export function toNumber(value: unknown): number {
    if (value !== null && typeof value === 'object' && '$numberDecimal' in (value as object)) {
        return toNumber((value as { $numberDecimal: unknown }).$numberDecimal)
    }
    const n = typeof value === 'number' ? value : parseFloat(String(value ?? ''))
    return Number.isFinite(n) ? n : 0
}

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

export const money = (n: unknown) => `$${toNumber(n).toFixed(2)}`

/** e.g. "05 Aug 2026, 14:30"; returns "-" for missing or invalid dates. */
export function formatDateTime(iso?: string | null): string {
    if (!iso) return '-'
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return '-'
    return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** yyyymmdd + 5-digit number, the same style the old app used for order numbers. */
export function newOrderNumber(now = new Date(), rand: () => number = Math.random): string {
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`
    return `${stamp}${String(Math.floor(rand() * 1000) + 1).padStart(5, '0')}`
}
