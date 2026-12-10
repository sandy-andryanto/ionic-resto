export interface User {
    id: number
    email: string
    name: string
    phone: string
    gender: string // backend stores lowercase "male" | "female"
    address: string
}

export interface MenuItem {
    id: number
    name: string
    image: string | null
    category: string
    description: string
    price: number
    rating: number
}

export interface TableInfo {
    id: number
    name: string
    /** 1 = available, 0 = reserved */
    status: number
}

export type OrderType = 'Dine In' | 'Take Away'

export interface Order {
    id: number
    orderNumber: string
    tableNumber: string
    orderType: string
    customerName: string
    cashierName: string
    totalItem: number
    totalPaid: number
    /** 0 = open (table reserved), 1 = completed */
    status: number
    createdAt: string
}

/** A saved cart row as returned by /order/detail and /history/detail. */
export interface CartRow {
    id: number
    menuName: string
    menuImage: string | null
    qty: number
    price: number
    total: number
}

export interface HomeSummary {
    totalSales: number
    totalOrders: number
    totalDineIn: number
    totalTakeAway: number
    tables: TableInfo[]
    products: MenuItem[]
}

export interface OrderDetail {
    order: Order
    cart: CartRow[]
    tables: TableInfo[]
    menus: MenuItem[]
}

export interface SaveOrderPayload {
    order_number: string
    customer_name: string
    order_type: OrderType
    table_number: string
    /** 0 = keep open (table stays reserved), 1 = completed */
    status: 0 | 1
    /** Final bill. The backend stores it as the order total. */
    total_paid: number
    /** true when the order is paid; the backend bumps menu ratings on checkout. */
    checkout: boolean
    cart: { name: string; qty: number; price: number }[]
}
