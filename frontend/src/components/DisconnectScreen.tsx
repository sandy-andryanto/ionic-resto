import { IonButton, IonCol, IonContent, IonGrid, IonIcon, IonPage, IonRow } from '@ionic/react'
import { Player } from '@lottiefiles/react-lottie-player'
import { refresh } from 'ionicons/icons'
import DisconnectSplash from '../Disconnect.json'

/** Shown when the API cannot be reached. The old screen told people to "close the client", with no way to retry. */
const DisconnectScreen: React.FC<{ onRetry: () => void }> = ({ onRetry }) => (
    <IonPage>
        <IonContent fullscreen color="primary">
            <IonGrid style={{ height: '100%' }}>
                <IonRow className="ion-justify-content-center ion-align-items-center" style={{ height: '100%' }}>
                    <IonCol size="8" style={{ textAlign: 'center' }}>
                        <Player src={DisconnectSplash} className="player" loop autoplay />
                        <p>
                            <small>Sorry, we could not reach the server. Check your connection and the backend URL, then try again.</small>
                        </p>
                        <IonButton color="warning" onClick={onRetry}>
                            <IonIcon slot="start" icon={refresh} />
                            Try Again
                        </IonButton>
                    </IonCol>
                </IonRow>
            </IonGrid>
        </IonContent>
    </IonPage>
)

export default DisconnectScreen
