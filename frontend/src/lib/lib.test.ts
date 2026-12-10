import { beforeEach, describe, expect, it } from 'vitest'
import { addToCart, cartPieces, cartTotal, changeQty, lineFromMenu, removeFromCart, starCount, toPayloadCart } from './cart'
import { ApiError, errorMessage, extractMessage } from './errors'
import { formatDateTime, money, newOrderNumber, toNumber } from './format'
import { cartRowFromJson, homeFromJson, menuFromJson, orderDetailFromJson, orderFromJson } from './mappers'
import { buildSavePayload } from './order'
import { session } from './session'
import { Validators, firstError } from './validators'

const burger = { id: 1, name: 'Burger', image: null, category: 'Main Course', description: '', price: 5.25, rating: 4 }
const cake = { id: 2, name: 'Cake', image: null, category: 'Dessert', description: '', price: 3.1, rating: 2 }

describe('toNumber / money', () => {
    it('accepts numbers, numeric strings and legacy Mongo decimals', () => {
        expect(toNumber(3.5)).toBe(3.5)
        expect(toNumber('3.50')).toBe(3.5) // Sequelize DECIMAL arrives as a string
        expect(toNumber({ $numberDecimal: '4.9' })).toBe(4.9)
        expect(toNumber(undefined)).toBe(0)
        expect(toNumber('abc')).toBe(0)
        expect(toNumber(NaN)).toBe(0)
    })
    it('formats money safely', () => {
        expect(money(3)).toBe('$3.00')
        expect(money('4.5')).toBe('$4.50')
        expect(money(null)).toBe('$0.00')
    })
    it('formats dates and never throws on bad input', () => {
        expect(formatDateTime(undefined)).toBe('-')
        expect(formatDateTime('garbage')).toBe('-')
        expect(formatDateTime('2026-08-05T14:30:00')).toBe('05 Aug 2026, 14:30')
    })
    it('builds order numbers like yyyymmdd + 5 digits', () => {
        expect(newOrderNumber(new Date(2026, 11, 7), () => 0.5)).toBe('2026120700501')
    })
})

describe('extractMessage / errorMessage', () => {
    it('handles string, validate.js object, message and fallback', () => {
        expect(extractMessage({ error: 'Wrong password!!' }, 'x')).toBe('Wrong password!!')
        expect(extractMessage({ error: { email: ['Email is not valid'], password: ['Password is required'] } }, 'x')).toBe('Email is not valid\nPassword is required')
        expect(extractMessage({ message: 'Invalid Token' }, 'x')).toBe('Invalid Token')
        expect(extractMessage({}, 'fallback')).toBe('fallback')
        expect(extractMessage(null, 'fallback')).toBe('fallback')
    })
    it('never returns an object', () => {
        expect(typeof extractMessage({ error: { a: { nested: 1 } } }, 'x')).toBe('string')
        expect(errorMessage(new ApiError('boom', 400))).toBe('boom')
        expect(errorMessage(undefined)).toMatch(/something went wrong/i)
    })
})

describe('cart', () => {
    it('adds the same item twice without mutating earlier state', () => {
        const a = addToCart([], burger)
        const b = addToCart(a, burger)
        expect(b).toHaveLength(1)
        expect(b[0].qty).toBe(2)
        expect(b[0].total).toBe(10.5)
        expect(a[0].qty).toBe(1)
    })
    it('keeps qty >= 1, removes lines and rounds totals', () => {
        let c = addToCart(addToCart([], burger), cake)
        c = changeQty(c, 'Burger', -5)
        expect(c[0].qty).toBe(1)
        c = changeQty(c, 'Cake', 2)
        expect(c[1].total).toBe(9.3)
        expect(cartTotal(c)).toBe(14.55)
        expect(cartPieces(c)).toBe(4)
        expect(removeFromCart(c, 'Burger').map((l) => l.name)).toEqual(['Cake'])
    })
    it('payload carries only name/qty/price', () => {
        expect(toPayloadCart([lineFromMenu(burger, 2)])).toEqual([{ name: 'Burger', qty: 2, price: 5.25 }])
    })
    it('starCount is safe for zero max and rating above max (these threw RangeError before)', () => {
        expect(starCount(5, 0)).toBe(0)
        expect(starCount(0, 10)).toBe(0)
        expect(starCount(5, 10)).toBe(5)
        expect(starCount(99, 10)).toBe(10)
    })
})

describe('buildSavePayload', () => {
    const base = { orderNumber: '2026120700001', customerName: '  Customer 00001 ', table: 'T-1', cart: [lineFromMenu(burger, 2)] }
    it('Dine In save keeps the order open and sends total_paid', () => {
        const p = buildSavePayload({ ...base, orderType: 'Dine In', status: 0, isCheckout: false })
        expect(p).toMatchObject({ status: 0, checkout: false, total_paid: 10.5, table_number: 'T-1', customer_name: 'Customer 00001' })
    })
    it('Dine In checkout is paid and sends checkout=true (old code omitted both fields)', () => {
        const p = buildSavePayload({ ...base, orderType: 'Dine In', status: 1, isCheckout: false })
        expect(p).toMatchObject({ status: 1, checkout: true, total_paid: 10.5 })
    })
    it('Take Away is always paid and carries no table', () => {
        const p = buildSavePayload({ ...base, orderType: 'Take Away', status: 0, isCheckout: false })
        expect(p).toMatchObject({ status: 1, checkout: true, table_number: '' })
    })
    it('paying an open order is always a checkout', () => {
        expect(buildSavePayload({ ...base, orderType: 'Dine In', status: 0, isCheckout: true })).toMatchObject({ status: 1, checkout: true })
    })
})

describe('validators', () => {
    it('login accepts 6-30 chars (backend rule), rejects shorter', () => {
        expect(Validators.loginPassword('abc123')).toBe('')
        expect(Validators.loginPassword('abc12')).not.toBe('')
        expect(Validators.loginPassword('')).not.toBe('')
    })
    it('new password accepts exactly 6 chars (old check used <= 6)', () => {
        expect(Validators.newPassword('abcdef')).toBe('')
        expect(Validators.newPassword('abcde')).not.toBe('')
        expect(Validators.newPassword('x'.repeat(31))).not.toBe('')
    })
    it('email, customer name, confirm', () => {
        expect(Validators.email('nope')).not.toBe('')
        expect(Validators.email('admin@administrator.example.com')).toBe('')
        expect(Validators.customerName('Bob')).not.toBe('')
        expect(Validators.customerName('Customer 00123')).toBe('')
        expect(Validators.confirmPassword('a', 'b')).not.toBe('')
        expect(firstError('', '', 'x', 'y')).toBe('x')
        expect(firstError('', '')).toBe('')
    })
})

describe('mappers', () => {
    it('menu: numeric, string and mongo prices all become numbers', () => {
        expect(menuFromJson({ id: 1, name: 'A', price: 3.5 }).price).toBe(3.5)
        expect(menuFromJson({ id: 1, name: 'A', price: '3.50' }).price).toBe(3.5)
        expect(menuFromJson({ _id: 7, name: 'A', price: { $numberDecimal: '2' } })).toMatchObject({ id: 7, price: 2 })
    })
    it('order and cart rows', () => {
        expect(orderFromJson({ id: 3, order_number: 'N', total_paid: '12.30', total_item: 4, status: 0, created_at: '2026-01-01T00:00:00Z' })).toMatchObject({ id: 3, orderNumber: 'N', totalPaid: 12.3, totalItem: 4 })
        expect(cartRowFromJson({ id: 1, menu_name: 'A', qty: 2, price: '1.5', total: '3.00' })).toMatchObject({ menuName: 'A', qty: 2, price: 1.5, total: 3 })
    })
    it('home summary and order detail tolerate missing arrays', () => {
        const h = homeFromJson({ total_sales: '10.5', tables: [{ id: 1, name: 'T-1', status: 1 }] })
        expect(h.totalSales).toBe(10.5)
        expect(h.tables).toHaveLength(1)
        expect(h.products).toEqual([])
        expect(orderDetailFromJson({ order: {}, cart: [], additional: [{ id: 1, name: 'A', price: 1 }] }).menus).toHaveLength(1)
    })
})

describe('session store', () => {
    beforeEach(() => localStorage.clear())
    const user = { id: 1, email: 'a@b.co', name: 'A', phone: '0812', gender: 'male', address: 'x' }
    it('start() overwrites an old token (it used to keep a stale one)', () => {
        localStorage.setItem('auth_token', 'stale')
        session.start('fresh', user)
        expect(session.getToken()).toBe('fresh')
        expect(session.getUser()?.phone).toBe('0812') // leading zero preserved
    })
    it('clear() logs out and notifies subscribers', () => {
        session.start('t', user)
        let calls = 0
        const off = session.subscribe(() => calls++)
        session.clear()
        off()
        expect(session.isAuthenticated()).toBe(false)
        expect(session.getUser()).toBeNull()
        expect(calls).toBe(1)
    })
    it('survives corrupt user JSON', () => {
        localStorage.setItem('auth_user', '{not json')
        expect(session.getUser()).toBeNull()
    })
})
