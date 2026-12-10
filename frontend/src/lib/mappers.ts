import { CartRow, HomeSummary, MenuItem, Order, OrderDetail, TableInfo, User } from '../types'
import { toNumber } from './format'

const num = (v: unknown) => {
    const n = Number(v)
    return Number.isFinite(n) ? n : 0
}

export const userFromJson = (j: any): User => ({
    id: num(j?.id ?? j?._id),
    email: String(j?.email ?? ''),
    name: String(j?.name ?? ''),
    phone: String(j?.phone ?? ''),
    gender: String(j?.gender ?? ''),
    address: String(j?.address ?? ''),
})

export const menuFromJson = (j: any): MenuItem => ({
    id: num(j?.id ?? j?._id),
    name: String(j?.name ?? ''),
    image: j?.image ?? null,
    category: String(j?.category ?? ''),
    description: String(j?.description ?? ''),
    price: toNumber(j?.price),
    rating: num(j?.rating),
})

export const tableFromJson = (j: any): TableInfo => ({
    id: num(j?.id ?? j?._id),
    name: String(j?.name ?? ''),
    status: num(j?.status),
})

export const orderFromJson = (j: any): Order => ({
    id: num(j?.id ?? j?._id),
    orderNumber: String(j?.order_number ?? ''),
    tableNumber: String(j?.table_number ?? ''),
    orderType: String(j?.order_type ?? ''),
    customerName: String(j?.customer_name ?? ''),
    cashierName: String(j?.cashier_name ?? ''),
    totalItem: num(j?.total_item),
    totalPaid: toNumber(j?.total_paid),
    status: num(j?.status),
    createdAt: String(j?.created_at ?? j?.createdAt ?? ''),
})

export const cartRowFromJson = (j: any): CartRow => ({
    id: num(j?.id ?? j?._id),
    menuName: String(j?.menu_name ?? ''),
    menuImage: j?.menu_image ?? null,
    qty: num(j?.qty),
    price: toNumber(j?.price),
    total: toNumber(j?.total),
})

const list = <T,>(v: unknown, map: (x: any) => T): T[] => (Array.isArray(v) ? v.map(map) : [])

export const homeFromJson = (d: any): HomeSummary => ({
    totalSales: toNumber(d?.total_sales),
    totalOrders: num(d?.total_orders),
    totalDineIn: num(d?.total_dine_in),
    totalTakeAway: num(d?.total_take_away),
    tables: list(d?.tables, tableFromJson),
    products: list(d?.products, menuFromJson),
})

export const orderDetailFromJson = (d: any): OrderDetail => ({
    order: orderFromJson(d?.order),
    cart: list(d?.cart, cartRowFromJson),
    tables: list(d?.tables, tableFromJson),
    menus: list(d?.menus ?? d?.additional, menuFromJson),
})

export { list as mapList }
