import { IonIcon } from '@ionic/react'
import { star, starOutline } from 'ionicons/icons'
import { starCount } from '../lib/cart'

interface IRating {
    maxRating: number
    rating: number
}

const MAX_STAR = 10

/** Ten small stars, filled relative to the best-rated item. Never throws, even if maxRating is 0. */
const Rating: React.FC<IRating> = ({ maxRating, rating }) => {
    const filled = starCount(rating, maxRating, MAX_STAR)
    return (
        <span aria-label={`Rating ${filled} of ${MAX_STAR}`}>
            {Array.from({ length: MAX_STAR }, (_, i) => (
                <IonIcon key={i} icon={i < filled ? star : starOutline} style={{ fontSize: '10px' }} color="warning" />
            ))}
        </span>
    )
}

export default Rating
