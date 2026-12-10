import { OrderType, SaveOrderPayload } from '../types'
import { CartLine, cartTotal, toPayloadCart } from './cart'

interface BuildInput {
    orderNumber: string
    customerName: string
    orderType: OrderType
    table: string
    cart: CartLine[]
    /** What the cashier asked for: 0 = save open, 1 = checkout. */
    status: 0 | 1
    /** Paying an existing open order. */
    isCheckout: boolean
}

/**
 * Builds the body for POST /order/save.
 * - Take Away has no table to hold, so it is always paid (status 1) and sends no table.
 * - `total_paid` and `checkout` are required by the backend for revenue and menu ratings;
 *   the old screens never sent them, so every completed order was recorded as $0.
 */
export function buildSavePayload(i: BuildInput): SaveOrderPayload {
    const takeAway = i.orderType === 'Take Away'
    const status: 0 | 1 = takeAway || i.isCheckout ? 1 : i.status
    return {
        order_number: i.orderNumber,
        customer_name: i.customerName.trim(),
        order_type: i.orderType,
        table_number: takeAway ? '' : i.table,
        status,
        total_paid: cartTotal(i.cart),
        checkout: status === 1,
        cart: toPayloadCart(i.cart),
    }
}
