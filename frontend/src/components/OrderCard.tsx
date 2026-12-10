import { IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonIcon, IonItem, IonLabel, IonList, IonNote } from '@ionic/react'
import { fastFood, rocket } from 'ionicons/icons'
import { formatDateTime, money } from '../lib/format'
import { Order } from '../types'

/** Order summary card shared by History and the open-orders list. Pass action buttons as children. */
const OrderCard: React.FC<{ order: Order; children?: React.ReactNode }> = ({ order, children }) => {
    const dineIn = order.orderType === 'Dine In'
    return (
        <IonCard>
            <IonCardHeader color="primary" style={{ textAlign: 'center' }}>
                <IonCardTitle>{dineIn ? `TABLE ${order.tableNumber}` : 'TAKE AWAY'}</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
                <IonList inset lines="none">
                    <IonItem>
                        <IonLabel>Order ID</IonLabel>
                        <IonNote slot="end">{order.orderNumber}</IonNote>
                    </IonItem>
                    <IonItem>
                        <IonLabel>Order Type</IonLabel>
                        <IonNote slot="end" color={dineIn ? 'success' : 'primary'}>
                            <IonIcon style={{ marginRight: '5px' }} icon={dineIn ? fastFood : rocket} />
                            {order.orderType}
                        </IonNote>
                    </IonItem>
                    <IonItem>
                        <IonLabel>Order Date</IonLabel>
                        <IonNote slot="end">{formatDateTime(order.createdAt)}</IonNote>
                    </IonItem>
                    <IonItem>
                        <IonLabel>Customer Name</IonLabel>
                        <IonNote slot="end">{order.customerName}</IonNote>
                    </IonItem>
                    <IonItem>
                        <IonLabel>Cashier Name</IonLabel>
                        <IonNote slot="end">{order.cashierName}</IonNote>
                    </IonItem>
                    <IonItem>
                        <IonLabel color="primary">Total Item</IonLabel>
                        <IonNote slot="end" color="primary">{order.totalItem}</IonNote>
                    </IonItem>
                    <IonItem>
                        <IonLabel color="danger">Total Paid</IonLabel>
                        <IonNote slot="end" color="danger">{money(order.totalPaid)}</IonNote>
                    </IonItem>
                </IonList>
            </IonCardContent>
            {children ? <div style={{ textAlign: 'center', paddingBottom: '8px' }}>{children}</div> : null}
        </IonCard>
    )
}

export default OrderCard
