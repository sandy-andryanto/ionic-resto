import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import DetailOrder from './DetailOrder'
import OrderCard from './OrderCard'
import Rating from './Rating'
import Home from '../pages/Home'
import Menu from '../pages/Menu'

vi.mock('../Service', () => {
    const tables = Array.from({ length: 10 }, (_, i) => ({ id: i + 1, name: `T-${i + 1}`, status: i % 2 }))
    const products = [
        { id: 1, name: 'Burger', image: null, category: 'Main Course', description: '', price: 3.5, rating: 9 },
        { id: 2, name: 'Coffee', image: null, category: 'Dessert', description: '', price: 1.5, rating: 0 },
    ]
    return {
        default: {
            home: { summary: vi.fn().mockResolvedValue({ totalSales: 120.5, totalOrders: 7, totalDineIn: 4, totalTakeAway: 3, tables, products }) },
            menu: { list: vi.fn().mockResolvedValue(products) },
        },
    }
})

describe('Rating', () => {
    it('does not throw when every rating is 0 (maxRating 0 gave Array(NaN) -> RangeError)', () => {
        expect(() => render(<Rating rating={0} maxRating={0} />)).not.toThrow()
    })
    it('does not throw when rating exceeds the max', () => {
        expect(() => render(<Rating rating={50} maxRating={10} />)).not.toThrow()
    })
    it('always renders ten stars', () => {
        const { container } = render(<Rating rating={5} maxRating={10} />)
        expect(container.querySelectorAll('ion-icon')).toHaveLength(10)
    })
})

describe('DetailOrder', () => {
    it('renders numeric prices (reading price.$numberDecimal threw on the PostgreSQL API)', () => {
        render(
            <DetailOrder
                items={[{ id: 1, menuName: 'Burger', menuImage: null, qty: 2, price: 3.5, total: 7 }]}
                totalPaid={7}
            />,
        )
        expect(screen.getByText(/Burger \(\$3\.50 x 2\)/)).toBeTruthy()
        expect(screen.getByText('$7.00')).toBeTruthy()
        expect(screen.getByText(/Total Paid : \$7\.00/)).toBeTruthy()
    })
})

describe('OrderCard', () => {
    it('shows table for Dine In and TAKE AWAY otherwise', () => {
        const base = { id: 1, orderNumber: 'N1', tableNumber: 'T-3', orderType: 'Dine In', customerName: 'Customer 1', cashierName: 'Admin', totalItem: 3, totalPaid: 9.5, status: 1, createdAt: '2026-08-05T14:30:00' }
        const { rerender } = render(<OrderCard order={base} />)
        expect(screen.getByText('TABLE T-3')).toBeTruthy()
        expect(screen.getByText('$9.50')).toBeTruthy()
        rerender(<OrderCard order={{ ...base, orderType: 'Take Away', tableNumber: 'TAKE AWAY' }} />)
        expect(screen.getByText('TAKE AWAY')).toBeTruthy()
    })
})

describe('Home', () => {
    it('renders the summary, ALL 10 tables and best sellers without crashing', async () => {
        render(<Home refreshKey={0} />)
        await waitFor(() => expect(screen.getByText('$120.50')).toBeTruthy())
        expect(screen.getByText('7 Sales')).toBeTruthy()
        for (let i = 1; i <= 10; i++) expect(screen.getByText(`T-${i}`)).toBeTruthy() // the old code sliced to 9
        expect(screen.getByText('Burger')).toBeTruthy()
        expect(screen.getByText('$3.50')).toBeTruthy()
    })
})

describe('Menu', () => {
    it('lists items with numeric prices', async () => {
        render(<Menu refreshKey={0} />)
        await waitFor(() => expect(screen.getByText('Burger')).toBeTruthy())
        expect(screen.getByText('$1.50')).toBeTruthy()
    })
})
