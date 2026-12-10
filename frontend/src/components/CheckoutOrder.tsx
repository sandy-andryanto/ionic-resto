import { IonButton, IonCard, IonCardContent } from '@ionic/react'
import { useMemo } from 'react'
import { useLoader } from '../hooks/useLoader'
import Service from '../Service'
import { CartLine } from '../lib/cart'
import { round2 } from '../lib/format'
import { OrderType } from '../types'
import ErrorState from './ErrorState'
import ListSkeleton from './ListSkeleton'
import OrderEditor, { EditorInitial } from './OrderEditor'

/** Loads one open order and lets the cashier adjust and pay it. */
const CheckoutOrder: React.FC<{ orderId: number; callback: () => void; onClose: () => void }> = ({ orderId, callback, onClose }) => {
    const { data, loading, error, reload } = useLoader(() => Service.order.detail(orderId), [orderId])

    const initial: EditorInitial | null = useMemo(() => {
        if (!data) return null
        const { order, cart, menus } = data
        // Rebuild editable lines from the saved cart, enriched with category/rating from the menu.
        const lines: CartLine[] = cart.map((row) => {
            const menu = menus.find((m) => m.name === row.menuName)
            return {
                id: menu?.id ?? row.id,
                name: row.menuName,
                image: row.menuImage ?? menu?.image ?? null,
                category: menu?.category ?? '',
                rating: menu?.rating ?? 0,
                price: row.price,
                qty: row.qty,
                total: round2(row.price * row.qty),
            }
        })
        return {
            orderNumber: order.orderNumber,
            customerName: order.customerName,
            orderType: (order.orderType === 'Take Away' ? 'Take Away' : 'Dine In') as OrderType,
            tableNumber: order.tableNumber,
            cart: lines,
        }
    }, [data])

    if (loading) return <ListSkeleton count={5} />
    if (error || !data || !initial) return <ErrorState message={error || 'Could not load this order.'} onRetry={reload} />
    if (data.order.status === 1) {
        return (
            <IonCard>
                <IonCardContent className="ion-text-center">
                    <p>This order has already been completed.</p>
                    <IonButton size="small" onClick={onClose}>Close</IonButton>
                </IonCardContent>
            </IonCard>
        )
    }
    return <OrderEditor mode="checkout" menus={data.menus} tables={[]} initial={initial} onSaved={callback} />
}

export default CheckoutOrder
