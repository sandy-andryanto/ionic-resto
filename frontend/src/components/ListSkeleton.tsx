import { IonCard, IonSkeletonText } from '@ionic/react'

/** Placeholder cards while a list loads (Ionic's own skeleton, so it fits any screen width). */
const ListSkeleton: React.FC<{ count?: number; height?: number }> = ({ count = 5, height = 80 }) => (
    <>
        {Array.from({ length: count }, (_, i) => (
            <IonCard key={i} className="ion-margin-top">
                <IonSkeletonText animated style={{ width: '100%', height: `${height}px`, margin: 0 }} />
            </IonCard>
        ))}
    </>
)

export default ListSkeleton
