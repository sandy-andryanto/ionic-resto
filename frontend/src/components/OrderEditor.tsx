import {
    IonBadge, IonButton, IonCard, IonCardContent, IonChip, IonIcon, IonInput, IonItem, IonLabel, IonList,
    IonSearchbar, IonSegment, IonSegmentButton, IonSelect, IonSelectOption, IonText,
    useIonAlert, useIonLoading, useIonToast,
} from '@ionic/react'
import { add, cash, remove, save, trash } from 'ionicons/icons'
import { useMemo, useState } from 'react'
import Service from '../Service'
import { CartLine, addToCart, cartPieces, cartTotal, changeQty, removeFromCart } from '../lib/cart'
import { errorMessage } from '../lib/errors'
import { money } from '../lib/format'
import { buildSavePayload } from '../lib/order'
import { Validators } from '../lib/validators'
import { MenuItem, OrderType } from '../types'
import MenuThumb from './MenuThumb'
import Rating from './Rating'

export interface EditorInitial {
    orderNumber: string
    customerName: string
    orderType: OrderType
    /** Pre-selected table (create: first free table; checkout: the order's own table). */
    tableNumber: string
    cart: CartLine[]
}

interface Props {
    /** create = new order; checkout = pay an order that was saved open earlier. */
    mode: 'create' | 'checkout'
    menus: MenuItem[]
    /** Tables that can be picked (create mode only). */
    tables: string[]
    initial: EditorInitial
    onSaved: () => void
}

type Tab = 'menu' | 'cart' | 'order'
const CATEGORIES = ['Appetizer', 'Main Course', 'Dessert']

const OrderEditor: React.FC<Props> = ({ mode, menus, tables, initial, onSaved }) => {
    const isCheckout = mode === 'checkout'
    const [tab, setTab] = useState<Tab>(isCheckout ? 'cart' : 'menu')
    const [cart, setCart] = useState<CartLine[]>(initial.cart)
    const [search, setSearch] = useState('')
    const [category, setCategory] = useState<string>('all')
    const [customerName, setCustomerName] = useState(initial.customerName)
    const [orderType, setOrderType] = useState<OrderType>(initial.orderType)
    const [table, setTable] = useState(initial.tableNumber)
    const [confirm] = useIonAlert()
    const [showLoading, hideLoading] = useIonLoading()
    const [toast] = useIonToast()

    const total = cartTotal(cart)
    const maxRating = useMemo(() => Math.max(0, ...menus.map((m) => m.rating)), [menus])
    const takeAway = orderType === 'Take Away'

    // Search and category now combine (the old filters overwrote each other and a category with no
    // items silently fell back to showing everything).
    const visibleMenus = useMemo(() => {
        const q = search.trim().toLowerCase()
        return menus.filter(
            (m) =>
                (category === 'all' || m.category.toLowerCase() === category.toLowerCase()) &&
                (!q || m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)),
        )
    }, [menus, search, category])

    const qtyInCart = (name: string) => cart.find((l) => l.name === name)?.qty ?? 0
    const say = (message: string, color: 'danger' | 'success' = 'danger') =>
        toast({ message, duration: 2500, position: 'bottom', color })

    const validate = (): string => {
        if (cart.length === 0) return 'Your cart is empty. Add at least one menu item.'
        const nameError = Validators.customerName(customerName)
        if (nameError) return nameError
        if (!takeAway && !table) return 'Please select a table.'
        return ''
    }

    const process = async (status: 0 | 1) => {
        const payload = buildSavePayload({
            orderNumber: initial.orderNumber,
            customerName,
            orderType,
            table,
            cart,
            status,
            isCheckout,
        })
        const checkout = payload.checkout
        showLoading({ message: 'Please wait...', spinner: 'circular' })
        try {
            const message = await Service.order.save(payload)
            say(message ?? (checkout ? 'Success, your order has been checkout.' : 'Success, your order has been saved'), 'success')
            onSaved()
        } catch (e) {
            say(errorMessage(e)) // the overlay is dismissed below either way (it used to hang forever on errors)
        } finally {
            hideLoading()
        }
    }

    const ask = (status: 0 | 1) => {
        const problem = validate()
        if (problem) {
            say(problem)
            if (cart.length === 0) setTab('menu')
            else setTab('order')
            return
        }
        confirm({
            header: status === 1 ? 'Checkout Confirmation' : 'Save Confirmation',
            message: status === 1 ? `Checkout this order and record ${money(total)} as paid?` : 'Save this order and keep the table reserved?',
            buttons: [
                { text: 'Cancel', role: 'cancel' },
                { text: 'Yes', role: 'confirm', handler: () => void process(status) },
            ],
        })
    }

    return (
        <>
            <div style={{ padding: '8px 12px 0' }}>
                <IonSegment value={tab} onIonChange={(e) => setTab(String(e.detail.value) as Tab)}>
                    <IonSegmentButton value="menu"><IonLabel>Menu</IonLabel></IonSegmentButton>
                    <IonSegmentButton value="cart">
                        <IonLabel>Cart {cartPieces(cart) > 0 ? <IonBadge color="danger">{cartPieces(cart)}</IonBadge> : null}</IonLabel>
                    </IonSegmentButton>
                    <IonSegmentButton value="order"><IonLabel>Order</IonLabel></IonSegmentButton>
                </IonSegment>
            </div>

            {tab === 'menu' && (
                <>
                    <IonSearchbar placeholder="Search Menu" debounce={300} onIonInput={(e) => setSearch(String(e.detail.value ?? ''))} />
                    <div style={{ padding: '0 12px' }}>
                        <IonChip color={category === 'all' ? 'primary' : 'medium'} outline={category !== 'all'} onClick={() => setCategory('all')}>
                            <IonLabel>All</IonLabel>
                        </IonChip>
                        {CATEGORIES.map((c) => (
                            <IonChip key={c} color={category === c ? 'primary' : 'medium'} outline={category !== c} onClick={() => setCategory(c)}>
                                <IonLabel>{c}</IonLabel>
                            </IonChip>
                        ))}
                    </div>
                    <IonList lines="none">
                        {visibleMenus.length === 0 && (
                            <IonItem><IonLabel className="ion-text-center"><small>No menu items found.</small></IonLabel></IonItem>
                        )}
                        {visibleMenus.map((m) => (
                            <IonItem key={m.id} button detail={false} onClick={() => setCart((c) => addToCart(c, m))}>
                                <MenuThumb src={m.image} alt={m.name} />
                                <IonLabel className="ion-text-wrap">
                                    <small style={{ fontWeight: 'bold' }}>{m.name}</small>
                                    <br />
                                    <small style={{ fontWeight: 'bold', color: '#28a745' }}>{money(m.price)}</small>
                                    <br />
                                    <Rating rating={m.rating} maxRating={maxRating} />
                                </IonLabel>
                                {qtyInCart(m.name) > 0 ? <IonBadge slot="end" color="primary">{qtyInCart(m.name)}</IonBadge> : <IonIcon slot="end" icon={add} color="primary" />}
                            </IonItem>
                        ))}
                    </IonList>
                </>
            )}

            {tab === 'cart' && (
                <div style={{ padding: '8px 4px' }}>
                    {cart.length === 0 && (
                        <IonCard><IonCardContent className="ion-text-center"><small>Your cart is empty. Tap menu items to add them.</small></IonCardContent></IonCard>
                    )}
                    {cart.map((l) => (
                        <IonCard key={l.name}>
                            <IonCardContent>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <MenuThumb src={l.image} alt={l.name} />
                                    <div>
                                        <small style={{ fontWeight: 'bold' }}>{l.name}</small>
                                        <br />
                                        <small style={{ fontWeight: 'bold', color: '#3880ff' }}>{money(l.price)} x {l.qty}</small>
                                        <br />
                                        <small style={{ fontWeight: 'bold', color: '#eb445a' }}>{money(l.total)}</small>
                                    </div>
                                </div>
                                <div style={{ marginTop: '8px', textAlign: 'center' }}>
                                    <IonButton size="small" shape="round" color="success" aria-label={`Add ${l.name}`} onClick={() => setCart((c) => changeQty(c, l.name, 1))}><IonIcon icon={add} /></IonButton>
                                    <IonButton size="small" shape="round" color="warning" aria-label={`Reduce ${l.name}`} onClick={() => setCart((c) => changeQty(c, l.name, -1))}><IonIcon icon={remove} /></IonButton>
                                    <IonButton size="small" shape="round" color="danger" aria-label={`Remove ${l.name}`} onClick={() => setCart((c) => removeFromCart(c, l.name))}><IonIcon icon={trash} /></IonButton>
                                </div>
                            </IonCardContent>
                        </IonCard>
                    ))}
                    <IonCard>
                        <IonCardContent style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <IonText color="success"><strong>Total Paid</strong></IonText>
                            <IonText color="success"><strong>{money(total)}</strong></IonText>
                        </IonCardContent>
                    </IonCard>
                </div>
            )}

            {tab === 'order' && (
                <div style={{ padding: '8px 12px' }}>
                    <IonList>
                        <IonItem>
                            <IonInput label="Order Number" labelPlacement="stacked" value={initial.orderNumber} readonly />
                        </IonItem>
                        <IonItem>
                            <IonInput
                                label="Customer Name"
                                labelPlacement="stacked"
                                value={customerName}
                                maxlength={50}
                                clearInput
                                onIonInput={(e) => setCustomerName(String(e.detail.value ?? ''))}
                            />
                        </IonItem>
                        {isCheckout ? (
                            <>
                                <IonItem><IonInput label="Order Type" labelPlacement="stacked" value={orderType} readonly /></IonItem>
                                {!takeAway && <IonItem><IonInput label="Table" labelPlacement="stacked" value={table} readonly /></IonItem>}
                            </>
                        ) : (
                            <>
                                <IonItem>
                                    <IonSelect label="Order Type" labelPlacement="stacked" value={orderType} onIonChange={(e) => setOrderType(e.detail.value as OrderType)}>
                                        <IonSelectOption value="Dine In">Dine In</IonSelectOption>
                                        <IonSelectOption value="Take Away">Take Away</IonSelectOption>
                                    </IonSelect>
                                </IonItem>
                                {!takeAway && (
                                    <IonItem>
                                        {tables.length === 0 ? (
                                            <IonLabel color="danger"><small>No tables are available right now.</small></IonLabel>
                                        ) : (
                                            <IonSelect label="Table" labelPlacement="stacked" placeholder="Please select a table" value={table} onIonChange={(e) => setTable(String(e.detail.value))}>
                                                {tables.map((t) => <IonSelectOption key={t} value={t}>{t}</IonSelectOption>)}
                                            </IonSelect>
                                        )}
                                    </IonItem>
                                )}
                            </>
                        )}
                        <IonItem>
                            <IonInput label="Total Paid" labelPlacement="stacked" value={money(total)} readonly />
                        </IonItem>
                    </IonList>
                    {!isCheckout && !takeAway && (
                        <IonButton expand="block" style={{ marginTop: '20px' }} onClick={() => ask(0)}>
                            <IonIcon slot="start" icon={save} />Save Order
                        </IonButton>
                    )}
                    <IonButton expand="block" color="danger" style={{ marginTop: '8px' }} onClick={() => ask(1)}>
                        <IonIcon slot="start" icon={cash} />Checkout Order
                    </IonButton>
                </div>
            )}
        </>
    )
}

export default OrderEditor
