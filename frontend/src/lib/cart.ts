import type { MenuItem } from '../types'
import { round2 } from './format'

/** One line of the order being edited. Every function below returns NEW arrays/objects. */
export interface CartLine {
    id: number
    name: string
    image: string | null
    category: string
    rating: number
    price: number
    qty: number
    total: number
}

export function lineFromMenu(menu: MenuItem, qty = 1): CartLine {
    return {
        id: menu.id,
        name: menu.name,
        image: menu.image,
        category: menu.category,
        rating: menu.rating,
        price: menu.price,
        qty,
        total: round2(menu.price * qty),
    }
}

/** Adds one portion; creates the line when the menu item is not in the cart yet. */
export function addToCart(lines: CartLine[], menu: MenuItem): CartLine[] {
    return lines.some((l) => l.name === menu.name) ? changeQty(lines, menu.name, 1) : [...lines, lineFromMenu(menu)]
}

/** Adjusts quantity by `delta`; never goes below 1 (use removeFromCart to delete). */
export function changeQty(lines: CartLine[], name: string, delta: number): CartLine[] {
    return lines.map((l) => {
        if (l.name !== name) return l
        const qty = Math.max(1, l.qty + delta)
        return { ...l, qty, total: round2(l.price * qty) }
    })
}

export const removeFromCart = (lines: CartLine[], name: string): CartLine[] => lines.filter((l) => l.name !== name)
export const cartTotal = (lines: CartLine[]) => round2(lines.reduce((sum, l) => sum + l.total, 0))
export const cartPieces = (lines: CartLine[]) => lines.reduce((sum, l) => sum + l.qty, 0)

/** Shape the backend's /order/save expects (it looks menu rows up by `name`). */
export const toPayloadCart = (lines: CartLine[]) => lines.map((l) => ({ name: l.name, qty: l.qty, price: l.price }))

/** How many of `stars` to fill relative to the best-rated item. Safe when max is 0 or rating exceeds max. */
export function starCount(rating: number, maxRating: number, stars = 10): number {
    if (!(maxRating > 0) || !(rating > 0)) return 0
    return Math.min(stars, Math.max(0, Math.round((rating / maxRating) * stars)))
}
