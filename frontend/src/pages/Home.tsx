import {
    IonBadge, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonCol, IonGrid, IonIcon, IonItem, IonLabel,
    IonList, IonRefresher, IonRefresherContent, IonRow, IonText,
} from '@ionic/react'
import { bagHandle, cart, cash, restaurant } from 'ionicons/icons'
import ErrorState from '../components/ErrorState'
import ListSkeleton from '../components/ListSkeleton'
import MenuThumb from '../components/MenuThumb'
import Rating from '../components/Rating'
import { useLoader } from '../hooks/useLoader'
import { money } from '../lib/format'
import Service from '../Service'
import Table from '../table.png'

const Stat: React.FC<{ icon: string; color: string; label: string; value: string }> = ({ icon, color, label, value }) => (
    <IonCol size="6" className="ion-text-center">
        <IonIcon icon={icon} color={color} style={{ fontSize: '26px' }} />
        <br />
        <IonText color={color}><small style={{ fontWeight: 'bold' }}>{label}</small></IonText>
        <br />
        <IonText color={color}><small>{value}</small></IonText>
    </IonCol>
)

const Home: React.FC<{ refreshKey: number }> = ({ refreshKey }) => {
    const { data, loading, error, reload, refresh } = useLoader(() => Service.home.summary(), [refreshKey])
    const maxRating = data?.products[0]?.rating ?? 0

    return (
        <>
            <IonRefresher slot="fixed" onIonRefresh={async (e) => { await refresh(); e.detail.complete() }}>
                <IonRefresherContent />
            </IonRefresher>

            {error && !data ? <ErrorState message={error} onRetry={reload} /> : null}

            <IonCard>
                <IonCardHeader color="primary" className="ion-text-center"><IonCardTitle>Summary</IonCardTitle></IonCardHeader>
                <IonCardContent>
                    {loading || !data ? (
                        <ListSkeleton count={1} />
                    ) : (
                        <IonGrid>
                            <IonRow>
                                <Stat icon={cash} color="success" label="Revenue" value={money(data.totalSales)} />
                                <Stat icon={cart} color="primary" label="Orders" value={`${data.totalOrders} Sales`} />
                            </IonRow>
                            <IonRow>
                                <Stat icon={restaurant} color="danger" label="Dine In" value={`${data.totalDineIn} Orders`} />
                                <Stat icon={bagHandle} color="tertiary" label="Take Away" value={`${data.totalTakeAway} Orders`} />
                            </IonRow>
                        </IonGrid>
                    )}
                </IonCardContent>
            </IonCard>

            <IonCard>
                <IonCardHeader color="primary" className="ion-text-center"><IonCardTitle>Dine In Tables</IonCardTitle></IonCardHeader>
                <IonCardContent className="ion-no-padding">
                    {loading || !data ? (
                        <ListSkeleton count={1} height={140} />
                    ) : data.tables.length === 0 ? (
                        <p className="ion-text-center"><small>No tables configured.</small></p>
                    ) : (
                        <IonGrid style={{ textAlign: 'center' }}>
                            {/* Every table is shown (the old code sliced the first 9, so table 10 never appeared). */}
                            <IonRow>
                                {data.tables.map((t) => (
                                    <IonCol size="4" key={t.id} style={{ marginBottom: '8px' }}>
                                        <img alt={`Table ${t.name}`} className="image-cart" src={Table} />
                                        <br />
                                        <small style={{ fontWeight: 'bold' }}>{t.name}</small>
                                        <br />
                                        <IonBadge color={t.status === 1 ? 'primary' : 'danger'}>
                                            <small>{t.status === 1 ? 'Available' : 'Reserved'}</small>
                                        </IonBadge>
                                    </IonCol>
                                ))}
                            </IonRow>
                        </IonGrid>
                    )}
                </IonCardContent>
            </IonCard>

            <IonCard>
                <IonCardHeader color="primary" className="ion-text-center"><IonCardTitle>Best Seller</IonCardTitle></IonCardHeader>
                <IonCardContent>
                    {loading || !data ? (
                        <ListSkeleton count={3} />
                    ) : data.products.length === 0 ? (
                        <p className="ion-text-center"><small>No menu items yet.</small></p>
                    ) : (
                        <IonList lines="none">
                            {data.products.map((p) => (
                                <IonItem key={p.id} className="ion-no-padding">
                                    <MenuThumb src={p.image} alt={p.name} />
                                    <IonLabel className="ion-text-wrap">
                                        <small style={{ fontWeight: 'bold' }}>{p.name}</small>
                                        <br />
                                        <small style={{ fontWeight: 'bold', color: '#28a745' }}>{money(p.price)}</small>
                                        <br />
                                        <Rating rating={p.rating} maxRating={maxRating} />
                                    </IonLabel>
                                </IonItem>
                            ))}
                        </IonList>
                    )}
                </IonCardContent>
            </IonCard>
        </>
    )
}

export default Home
