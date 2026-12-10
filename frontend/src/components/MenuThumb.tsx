import { IonIcon } from '@ionic/react'
import { fastFoodOutline } from 'ionicons/icons'

const MenuThumb: React.FC<{ src?: string | null; alt: string }> = ({ src, alt }) => (
    <div className="img-list">
        {src ? (
            <img alt={alt} className="image-cart" src={src} loading="lazy" />
        ) : (
            <div className="image-cart image-placeholder">
                <IonIcon icon={fastFoodOutline} />
            </div>
        )}
    </div>
)

export default MenuThumb
