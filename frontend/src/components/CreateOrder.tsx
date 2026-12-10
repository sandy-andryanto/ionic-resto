import { useMemo } from 'react'
import { useLoader } from '../hooks/useLoader'
import Service from '../Service'
import { newOrderNumber } from '../lib/format'
import ErrorState from './ErrorState'
import ListSkeleton from './ListSkeleton'
import OrderEditor, { EditorInitial } from './OrderEditor'

/** Loads free tables + menu, then hands a fresh draft to the shared editor. */
const CreateOrder: React.FC<{ callback: () => void }> = ({ callback }) => {
    const { data, loading, error, reload } = useLoader(() => Service.order.items(), [])

    // Computed once per load so typing never regenerates the order number.
    const initial: EditorInitial | null = useMemo(() => {
        if (!data) return null
        const orderNumber = newOrderNumber()
        return {
            orderNumber,
            customerName: `Customer ${orderNumber.slice(-5)}`,
            orderType: 'Dine In',
            tableNumber: data.tables[0]?.name ?? '', // pre-select what the UI shows
            cart: [],
        }
    }, [data])

    if (loading) return <ListSkeleton count={6} />
    if (error || !data || !initial) return <ErrorState message={error || 'Could not load the menu.'} onRetry={reload} />
    return <OrderEditor mode="create" menus={data.menus} tables={data.tables.map((t) => t.name)} initial={initial} onSaved={callback} />
}

export default CreateOrder
