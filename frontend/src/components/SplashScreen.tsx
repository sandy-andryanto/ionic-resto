import { IonCol, IonContent, IonGrid, IonPage, IonRow } from '@ionic/react'
import { Player } from '@lottiefiles/react-lottie-player'
import AnimationSplash from '../Animation.json'

const SplashScreen: React.FC = () => {
    const appName: string = import.meta.env.VITE_APP_TITLE ?? 'Resto'
    return (
        <IonPage>
            <IonContent fullscreen color="primary">
                <IonGrid style={{ height: '100%' }}>
                    <IonRow className="ion-justify-content-center ion-align-items-center" style={{ height: '100%' }}>
                        <IonCol size="6" style={{ textAlign: 'center' }}>
                            <Player src={AnimationSplash} className="player" loop autoplay />
                            <span style={{ fontSize: '20px', display: 'block', marginTop: '10px' }}>{appName}</span>
                            <small>Version 1.0</small>
                        </IonCol>
                    </IonRow>
                </IonGrid>
            </IonContent>
        </IonPage>
    )
}

export default SplashScreen
