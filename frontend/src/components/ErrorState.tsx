import { IonButton, IonCard, IonCardContent, IonIcon, IonText } from '@ionic/react'
import { refresh } from 'ionicons/icons'

/** Inline error with a retry button; shown instead of an endless skeleton when a request fails. */
const ErrorState: React.FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => (
    <IonCard>
        <IonCardContent style={{ textAlign: 'center' }}>
            <IonText color="danger">
                <p style={{ whiteSpace: 'pre-line' }}>{message}</p>
            </IonText>
            <IonButton size="small" onClick={onRetry}>
                <IonIcon slot="start" icon={refresh} />
                Try Again
            </IonButton>
        </IonCardContent>
    </IonCard>
)

export default ErrorState
