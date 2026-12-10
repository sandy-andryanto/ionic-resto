import { IonCard, IonCardContent, IonChip, IonIcon, IonItem, IonLabel, IonList, IonRefresher, IonRefresherContent, IonSearchbar } from '@ionic/react'
import { iceCream, pizza, refreshCircle, wine } from 'ionicons/icons'
import { useMemo, useState } from 'react'
import ErrorState from '../components/ErrorState'
import ListSkeleton from '../components/ListSkeleton'
import MenuThumb from '../components/MenuThumb'
import Rating from '../components/Rating'
import { useLoader } from '../hooks/useLoader'
import { money } from '../lib/format'
import Service from '../Service'

const CATEGORIES: { name: string; color: string; icon: string }[] = [
    { name: 'Appetizer', color: 'danger', icon: iceCream },
    { name: 'Main Course', color: 'warning', icon: pizza },
    { name: 'Dessert', color: 'tertiary', icon: wine },
]

const Menu: React.FC<{ refreshKey: number }> = ({ refreshKey }) => {
    const { data, loading, error, reload, refresh } = useLoader(() => Service.menu.list(), [refreshKey])
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('all')

    const maxRating = useMemo(() => Math.max(0, ...(data ?? []).map((m) => m.rating)), [data])

    // Search and category filter combine; typing no longer resets the chip and an empty category shows "no items".
    const items = useMemo(() => {
        const q = search.trim().toLowerCase()
        return (data ?? []).filter(
            (m) =>
                (filter === 'all' || m.category.toLowerCase() === filter.toLowerCase()) &&
                (!q || m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)),
        )
    }, [data, search, filter])

    return (
        <>
            <IonRefresher slot="fixed" onIonRefresh={async (e) => { await refresh(); e.detail.complete() }}>
                <IonRefresherContent />
            </IonRefresher>
            <IonSearchbar placeholder="Search Menu" showClearButton="always" debounce={300} onIonInput={(e) => setSearch(String(e.detail.value ?? ''))} />
            <div style={{ padding: '0 12px' }}>
                {CATEGORIES.map((c) => (
                    <IonChip key={c.name} color={c.color} outline={filter !== c.name} onClick={() => setFilter(c.name)}>
                        <IonIcon icon={c.icon} />
                        <IonLabel>{c.name}</IonLabel>
                    </IonChip>
                ))}
                <IonChip color="secondary" outline={filter !== 'all'} onClick={() => setFilter('all')}>
                    <IonIcon icon={refreshCircle} />
                    <IonLabel>All</IonLabel>
                </IonChip>
            </div>

            {loading ? (
                <ListSkeleton count={8} />
            ) : error && !data ? (
                <ErrorState message={error} onRetry={reload} />
            ) : items.length === 0 ? (
                <IonCard><IonCardContent className="ion-text-center"><small>No menu items found.</small></IonCardContent></IonCard>
            ) : (
                <IonList lines="none">
                    {items.map((m) => (
                        <IonItem key={m.id}>
                            <MenuThumb src={m.image} alt={m.name} />
                            <IonLabel className="ion-text-wrap">
                                <small style={{ fontWeight: 'bold' }}>{m.name}</small>
                                <br />
                                <small style={{ fontWeight: 'bold', color: '#28a745' }}>{money(m.price)}</small>
                                <br />
                                <Rating rating={m.rating} maxRating={maxRating} />
                            </IonLabel>
                        </IonItem>
                    ))}
                </IonList>
            )}
        </>
    )
}

export default Menu
