import {
    IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonHeader, IonInfiniteScroll,
    IonInfiniteScrollContent, IonModal, IonRefresher, IonRefresherContent, IonSearchbar, IonTitle, IonToolbar, useIonToast,
} from '@ionic/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import DetailOrder from '../components/DetailOrder'
import ErrorState from '../components/ErrorState'
import ListSkeleton from '../components/ListSkeleton'
import OrderCard from '../components/OrderCard'
import { errorMessage } from '../lib/errors'
import Service from '../Service'
import { CartRow, Order } from '../types'

const PAGE_SIZE = 10

const History: React.FC<{ refreshKey: number }> = ({ refreshKey }) => {
    const [search, setSearch] = useState('')
    const [items, setItems] = useState<Order[]>([])
    const [page, setPage] = useState(1)
    const [hasMore, setHasMore] = useState(true)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [detail, setDetail] = useState<{ order: Order; cart: CartRow[] } | null>(null)
    const [detailLoading, setDetailLoading] = useState(false)
    const [modalOpen, setModalOpen] = useState(false)
    const [toast] = useIonToast()
    const seq = useRef(0) // a newer search/refresh always supersedes older in-flight responses
    const firstKey = useRef(true)

    const loadFirst = useCallback(
        async (showSkeleton: boolean) => {
            const mine = ++seq.current
            if (showSkeleton) setLoading(true)
            try {
                const data = await Service.history.list({ page: 1, limit: PAGE_SIZE, search })
                if (mine !== seq.current) return
                setItems(data)
                setPage(1)
                setHasMore(data.length >= PAGE_SIZE)
                setError('')
            } catch (e) {
                if (mine !== seq.current) return
                setError(errorMessage(e))
            } finally {
                if (mine === seq.current) setLoading(false)
            }
        },
        [search],
    )

    // New search term (including clearing it back to empty) -> restart from page 1 with the NEW value.
    useEffect(() => {
        void loadFirst(true)
    }, [loadFirst])

    // Re-selecting the tab / finishing an order refreshes quietly.
    useEffect(() => {
        if (firstKey.current) {
            firstKey.current = false
            return
        }
        void loadFirst(false)
    }, [refreshKey]) // eslint-disable-line react-hooks/exhaustive-deps

    const loadMore = async (event: CustomEvent<void>) => {
        const target = event.target as HTMLIonInfiniteScrollElement
        const mine = seq.current
        try {
            const next = page + 1
            const data = await Service.history.list({ page: next, limit: PAGE_SIZE, search })
            if (mine === seq.current) {
                setItems((prev) => [...prev, ...data.filter((o) => !prev.some((p) => p.id === o.id))])
                setPage(next)
                setHasMore(data.length >= PAGE_SIZE)
            }
        } catch (e) {
            setHasMore(false) // stop asking; a refresh or new search resets this
            toast({ message: errorMessage(e), duration: 2000, color: 'danger', position: 'bottom' })
        } finally {
            await target.complete() // only after the data arrived (it used to complete after a fixed 500ms)
        }
    }

    const openDetail = async (id: number) => {
        setDetail(null)
        setDetailLoading(true)
        setModalOpen(true)
        try {
            setDetail(await Service.history.detail(id))
        } catch (e) {
            setModalOpen(false)
            toast({ message: errorMessage(e), duration: 2000, color: 'danger', position: 'bottom' })
        } finally {
            setDetailLoading(false)
        }
    }

    return (
        <>
            <IonRefresher slot="fixed" onIonRefresh={async (e) => { await loadFirst(false); e.detail.complete() }}>
                <IonRefresherContent />
            </IonRefresher>
            <IonSearchbar
                placeholder="Search order, table, customer or cashier"
                showClearButton="always"
                debounce={500}
                onIonInput={(e) => setSearch(String(e.detail.value ?? ''))}
            />
            {loading ? (
                <ListSkeleton count={6} height={150} />
            ) : error && items.length === 0 ? (
                <ErrorState message={error} onRetry={() => void loadFirst(true)} />
            ) : items.length === 0 ? (
                <IonCard><IonCardContent className="ion-text-center"><small>No Data Available in Order Record</small></IonCardContent></IonCard>
            ) : (
                items.map((o) => (
                    <OrderCard key={o.id} order={o}>
                        <IonButton expand="full" color="dark" onClick={() => void openDetail(o.id)}>Show Detail Order</IonButton>
                    </OrderCard>
                ))
            )}

            <IonInfiniteScroll disabled={!hasMore || loading} onIonInfinite={loadMore}>
                <IonInfiniteScrollContent loadingText="Please wait..." />
            </IonInfiniteScroll>

            <IonModal isOpen={modalOpen} onDidDismiss={() => setModalOpen(false)}>
                <IonHeader>
                    <IonToolbar>
                        <IonTitle>Detail Order</IonTitle>
                        <IonButtons slot="end"><IonButton onClick={() => setModalOpen(false)}>Close</IonButton></IonButtons>
                    </IonToolbar>
                </IonHeader>
                <IonContent>
                    {detailLoading || !detail ? (
                        <ListSkeleton count={4} />
                    ) : (
                        <IonCard>
                            <IonCardHeader color="primary" style={{ textAlign: 'center' }}>
                                <IonCardTitle>{detail.order.orderType === 'Dine In' ? `TABLE ${detail.order.tableNumber}` : 'TAKE AWAY'}</IonCardTitle>
                            </IonCardHeader>
                            <IonCardContent>
                                <DetailOrder items={detail.cart} totalPaid={detail.order.totalPaid} />
                            </IonCardContent>
                        </IonCard>
                    )}
                </IonContent>
            </IonModal>
        </>
    )
}

export default History
