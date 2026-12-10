import { IonItem, IonLabel, IonList, IonText } from '@ionic/react'
import { money } from '../lib/format'
import { CartRow } from '../types'
import MenuThumb from './MenuThumb'

interface ICart {
    items: CartRow[]
    totalPaid: number
}

/** Read-only list of the items on an order. */
const DetailOrder: React.FC<ICart> = ({ items, totalPaid }) => (
    <>
        <IonList lines="none">
            {items.map((item) => (
                <IonItem key={item.id} className="ion-no-padding ion-margin-top">
                    <MenuThumb src={item.menuImage} alt={item.menuName} />
                    <IonLabel className="ion-text-wrap">
                        <small style={{ fontWeight: 'bold' }}>
                            {item.menuName} ({money(item.price)} x {item.qty})
                        </small>
                        <br />
                        <small style={{ fontWeight: 'bold', color: '#28a745' }}>{money(item.total)}</small>
                    </IonLabel>
                </IonItem>
            ))}
        </IonList>
        <div style={{ marginTop: '10px', textAlign: 'center' }}>
            <IonText color="danger" style={{ fontWeight: 'bold' }}>
                Total Paid : {money(totalPaid)}
            </IonText>
        </div>
    </>
)

export default DetailOrder
