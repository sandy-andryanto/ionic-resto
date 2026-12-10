import { IonButton, IonIcon, IonInput, IonInputPasswordToggle, IonItem, IonList, IonSpinner, IonText, useIonToast } from '@ionic/react'
import { lockClosed, logIn, mailSharp, mailUnread } from 'ionicons/icons'
import { useState } from 'react'
import { useHistory } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { errorMessage } from '../lib/errors'
import { Validators, firstError } from '../lib/validators'
import Service from '../Service'

const Login: React.FC = () => {
    const history = useHistory()
    const [loading, setLoading] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [present] = useIonToast()

    const toast = (message: string, color: 'danger' | 'success' = 'danger') =>
        present({ message, duration: 2500, position: 'bottom', color })

    const handleLogin = async () => {
        if (loading) return
        const problem = firstError(Validators.email(email), Validators.loginPassword(password))
        if (problem) return toast(problem)

        setLoading(true)
        try {
            // On success the session store updates and the router sends the user to /main.
            await Service.auth.login(email.trim(), password)
        } catch (e) {
            toast(errorMessage(e)) // wrong password, validation text or "cannot reach the server" — never "[object Object]"
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout title="Sign In" heading="Login to your account" subtitle="Please sign in with your e-mail address and correct password.">
            <IonList style={{ marginTop: '20px' }}>
                <IonItem>
                    <IonInput
                        labelPlacement="stacked"
                        id="txtEmail"
                        clearInput
                        disabled={loading}
                        type="email"
                        autocomplete="username"
                        placeholder="Please Enter Your E-Mail Address"
                        value={email}
                        onIonInput={(e) => setEmail(String(e.detail.value ?? ''))}
                        onKeyUp={(e) => e.key === 'Enter' && void handleLogin()}
                    >
                        <IonIcon slot="start" icon={mailUnread} aria-hidden="true" />
                        <div slot="label">E-Mail Address <IonText color="danger">*</IonText></div>
                    </IonInput>
                </IonItem>
                <IonItem style={{ marginTop: '2%' }}>
                    <IonInput
                        labelPlacement="stacked"
                        disabled={loading}
                        clearInput
                        id="txtPassword"
                        type="password"
                        autocomplete="current-password"
                        placeholder="Please Enter Your Password"
                        value={password}
                        onIonInput={(e) => setPassword(String(e.detail.value ?? ''))}
                        onKeyUp={(e) => e.key === 'Enter' && void handleLogin()}
                    >
                        <IonIcon slot="start" icon={lockClosed} aria-hidden="true" />
                        <IonInputPasswordToggle slot="end" />
                        <div slot="label">Password <IonText color="danger">*</IonText></div>
                    </IonInput>
                </IonItem>
            </IonList>
            <IonButton id="btnLogin" onClick={() => void handleLogin()} disabled={loading} style={{ marginTop: '30px' }} expand="block">
                {!loading ? <IonIcon icon={logIn} style={{ marginRight: '2px' }} /> : <IonSpinner name="crescent" style={{ marginRight: '5px' }} />} Sign In Now
            </IonButton>
            <IonButton onClick={() => history.push('/forgot-password')} disabled={loading} style={{ marginTop: '2px' }} expand="block" color="dark">
                <IonIcon icon={mailSharp} style={{ marginRight: '2px' }} />Forgot Password ?
            </IonButton>
        </AuthLayout>
    )
}

export default Login
