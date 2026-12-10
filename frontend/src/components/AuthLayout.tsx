import { IonCol, IonContent, IonGrid, IonHeader, IonPage, IonRow, IonText, IonThumbnail, IonTitle, IonToolbar } from '@ionic/react'
import Logo from '../logo.png'

/** Shared frame for Login, Forgot Password and Reset Password. */
const AuthLayout: React.FC<{ title: string; heading: string; subtitle: string; children: React.ReactNode }> = ({ title, heading, subtitle, children }) => (
    <IonPage>
        <IonHeader>
            <IonToolbar>
                <IonTitle>{title}</IonTitle>
            </IonToolbar>
        </IonHeader>
        <IonContent>
            <IonGrid>
                <IonRow className="ion-justify-content-center">
                    <IonCol sizeMd="6" sizeLg="4">
                        <IonText style={{ textAlign: 'center' }}>
                            <h3 className="ion-text-center">{heading}</h3>
                            <p className="ion-text-center"><small>{subtitle}</small></p>
                        </IonText>
                        <IonThumbnail style={{ margin: '0 auto' }}>
                            <img alt="Application Logo" src={Logo} />
                        </IonThumbnail>
                        {children}
                    </IonCol>
                </IonRow>
            </IonGrid>
        </IonContent>
    </IonPage>
)

export default AuthLayout
