import {
    IonBadge, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonFab, IonFabButton,
    IonFabList, IonHeader, IonIcon, IonModal, IonPage, IonTab, IonTabBar, IonTabButton, IonTabs, IonTitle, IonToolbar,
} from '@ionic/react'
import { add, create, fastFood, homeSharp, personOutline, restaurant, search, timeSharp, wallet } from 'ionicons/icons'
import { useCallback, useState } from 'react'
import { useLoader } from '../hooks/useLoader'
import Service from '../Service'
import History from '../pages/History'
import Home from '../pages/Home'
import Menu from '../pages/Menu'
import Profile from '../pages/Profile'
import CheckoutOrder from './CheckoutOrder'
import CreateOrder from './CreateOrder'
import DetailOrder from './DetailOrder'
import ErrorState from './ErrorState'
import ListSkeleton from './ListSkeleton'
import OrderCard from './OrderCard'

const TITLES: Record<string, string> = { home: 'Home', history: 'History', menu: 'Menu', profile: 'Profile' }

const MainLayout: React.FC = () => {
    const [title, setTitle] = useState('Home')
    // Every tab reloads when this changes (tab switch or finished order). The old code kept the tab name in a
    // stale closure, so after an order only the Home tab ever refreshed.
    const [refreshKey, setRefreshKey] = useState(0)
    const bump = useCallback(() => setRefreshKey((k) => k + 1), [])

    const [pendingOpen, setPendingOpen] = useState(false)
    const [createOpen, setCreateOpen] = useState(false)
    const [viewId, setViewId] = useState<number | null>(null)
    const [checkoutId, setCheckoutId] = useState<number | null>(null)

    const pending = useLoader(() => Service.order.pending(), [refreshKey, pendingOpen])
    const view = useLoader(() => (viewId === null ? Promise.resolve(null) : Service.order.detail(viewId)), [viewId])

    const finishOrder = useCallback(() => {
        setCreateOpen(false)
        setCheckoutId(null)
        setViewId(null)
        setPendingOpen(false)
        bump()
    }, [bump])

    const openOrders = pending.data ?? []

    return (
        <IonPage id="main-content">
            <IonHeader>
                <IonToolbar>
                    <IonTitle>{title}</IonTitle>
                </IonToolbar>
            </IonHeader>
            <IonTabs
                onIonTabsDidChange={(e) => {
                    // The tab name lives on the tabs event (the old code read it from a click event, which gave "Undefined").
                    const tab = String((e as CustomEvent<{ tab: string }>).detail.tab)
                    setTitle(TITLES[tab] ?? tab)
                    bump()
                }}
            >
                <IonTab tab="home"><IonContent><Home refreshKey={refreshKey} /></IonContent></IonTab>
                <IonTab tab="history"><IonContent><History refreshKey={refreshKey} /></IonContent></IonTab>
                <IonTab tab="menu"><IonContent><Menu refreshKey={refreshKey} /></IonContent></IonTab>
                <IonTab tab="profile"><IonContent><Profile refreshKey={refreshKey} /></IonContent></IonTab>
                <IonTabBar slot="bottom">
                    <IonTabButton tab="home"><IonIcon icon={homeSharp} />Home</IonTabButton>
                    <IonTabButton tab="history"><IonIcon icon={timeSharp} />History</IonTabButton>
                    <IonTabButton tab="menu"><IonIcon icon={fastFood} />Menu</IonTabButton>
                    <IonTabButton tab="profile"><IonIcon icon={personOutline} />Profile</IonTabButton>
                </IonTabBar>
            </IonTabs>

            <IonFab slot="fixed" vertical="bottom" horizontal="center">
                <IonFabButton size="small" aria-label="Orders">
                    <IonIcon icon={add} />
                    {openOrders.length > 0 && (
                        <IonBadge color="danger" style={{ position: 'absolute', top: -6, right: -6 }}>{openOrders.length}</IonBadge>
                    )}
                </IonFabButton>
                <IonFabList side="top">
                    <IonFabButton color="warning" aria-label="Open orders" onClick={() => setPendingOpen(true)}>
                        <IonIcon icon={restaurant} color="light" />
                    </IonFabButton>
                    <IonFabButton color="danger" aria-label="Create order" onClick={() => setCreateOpen(true)}>
                        <IonIcon icon={create} color="light" />
                    </IonFabButton>
                </IonFabList>
            </IonFab>

            {/* Open (Dine In) orders. onDidDismiss keeps state in sync when a modal is swiped away. */}
            <IonModal isOpen={pendingOpen} onDidDismiss={() => setPendingOpen(false)}>
                <IonHeader>
                    <IonToolbar>
                        <IonTitle>Dine In</IonTitle>
                        <IonButtons slot="end"><IonButton onClick={() => setPendingOpen(false)}>Close</IonButton></IonButtons>
                    </IonToolbar>
                </IonHeader>
                <IonContent>
                    {pending.loading ? (
                        <ListSkeleton count={4} height={120} />
                    ) : pending.error && !pending.data ? (
                        <ErrorState message={pending.error} onRetry={pending.reload} />
                    ) : openOrders.length === 0 ? (
                        <IonCard><IonCardContent className="ion-text-center"><small>No open orders. Everything has been paid.</small></IonCardContent></IonCard>
                    ) : (
                        openOrders.map((o) => (
                            <OrderCard key={o.id} order={o}>
                                <IonButton fill="clear" color="warning" size="small" onClick={() => setViewId(o.id)}>
                                    <IonIcon icon={search} />&nbsp;View
                                </IonButton>
                                <IonButton fill="clear" color="success" size="small" onClick={() => setCheckoutId(o.id)}>
                                    <IonIcon icon={wallet} />&nbsp;Checkout
                                </IonButton>
                            </OrderCard>
                        ))
                    )}
                </IonContent>
            </IonModal>

            <IonModal isOpen={viewId !== null} onDidDismiss={() => setViewId(null)}>
                <IonHeader>
                    <IonToolbar>
                        <IonTitle>Detail Order</IonTitle>
                        <IonButtons slot="end"><IonButton onClick={() => setViewId(null)}>Close</IonButton></IonButtons>
                    </IonToolbar>
                </IonHeader>
                <IonContent>
                    {view.loading ? (
                        <ListSkeleton count={4} />
                    ) : view.error || !view.data ? (
                        <ErrorState message={view.error || 'Could not load this order.'} onRetry={view.reload} />
                    ) : (
                        <IonCard>
                            <IonCardHeader color="primary" style={{ textAlign: 'center' }}>
                                <IonCardTitle>{view.data.order.orderType === 'Dine In' ? `TABLE ${view.data.order.tableNumber}` : 'TAKE AWAY'}</IonCardTitle>
                            </IonCardHeader>
                            <IonCardContent>
                                <DetailOrder items={view.data.cart} totalPaid={view.data.order.totalPaid} />
                            </IonCardContent>
                            {view.data.order.status === 0 && (
                                <div style={{ textAlign: 'center' }}>
                                    <IonButton
                                        fill="clear"
                                        color="success"
                                        size="small"
                                        onClick={() => {
                                            const id = viewId
                                            setViewId(null) // close this modal first instead of stacking another on top
                                            setCheckoutId(id)
                                        }}
                                    >
                                        <IonIcon icon={wallet} />&nbsp;Checkout
                                    </IonButton>
                                </div>
                            )}
                        </IonCard>
                    )}
                </IonContent>
            </IonModal>

            <IonModal isOpen={checkoutId !== null} onDidDismiss={() => setCheckoutId(null)}>
                <IonHeader>
                    <IonToolbar>
                        <IonTitle>Checkout Order</IonTitle>
                        <IonButtons slot="end"><IonButton onClick={() => setCheckoutId(null)}>Close</IonButton></IonButtons>
                    </IonToolbar>
                </IonHeader>
                <IonContent>
                    {checkoutId !== null && <CheckoutOrder orderId={checkoutId} callback={finishOrder} onClose={() => setCheckoutId(null)} />}
                </IonContent>
            </IonModal>

            <IonModal isOpen={createOpen} onDidDismiss={() => setCreateOpen(false)}>
                <IonHeader>
                    <IonToolbar>
                        <IonTitle>Create New Order</IonTitle>
                        <IonButtons slot="end"><IonButton onClick={() => setCreateOpen(false)}>Close</IonButton></IonButtons>
                    </IonToolbar>
                </IonHeader>
                <IonContent>{createOpen && <CreateOrder callback={finishOrder} />}</IonContent>
            </IonModal>
        </IonPage>
    )
}

export default MainLayout
