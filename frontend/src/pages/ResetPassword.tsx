import { IonButton, IonIcon, IonInput, IonInputPasswordToggle, IonItem, IonList, IonSpinner, IonText, useIonToast } from '@ionic/react'
import { lockClosed, mailUnread, send } from 'ionicons/icons'
import { useState } from 'react'
import { useHistory, useLocation, useParams } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { errorMessage } from '../lib/errors'
import { Validators, firstError } from '../lib/validators'
import Service from '../Service'

const ResetPassword: React.FC = () => {
    const history = useHistory()
    const location = useLocation<{ email?: string } | undefined>()
    const { token } = useParams<{ token: string }>()
    const [loading, setLoading] = useState(false)
    const [present] = useIonToast()
    const [email, setEmail] = useState(location.state?.email ?? '')
    const [password, setPassword] = useState('')
    const [passwordConfirm, setPasswordConfirm] = useState('')

    const toast = (message: string, color: 'danger' | 'success') => present({ message, duration: 2500, position: 'bottom', color })

    const handleSubmit = async () => {
        if (loading) return
        const problem = firstError(Validators.email(email), Validators.newPassword(password), Validators.confirmPassword(passwordConfirm, password))
        if (problem) return toast(problem, 'danger')

        setLoading(true)
        try {
            const message = await Service.auth.reset(decodeURIComponent(token), { email: email.trim(), password, confirmPassword: passwordConfirm })
            toast(message, 'success')
            history.replace('/login')
        } catch (e) {
            toast(errorMessage(e), 'danger')
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout
            title="Reset Password"
            heading="Reset Password"
            subtitle="Enter a new password to reset the password on your account. We'll ask for this password whenever you log in."
        >
            <IonList style={{ marginTop: '20px' }}>
                <IonItem>
                    <IonInput disabled={loading} labelPlacement="stacked" clearInput id="txtEmail" type="email" placeholder="E-Mail Address" value={email} onIonInput={(e) => setEmail(String(e.detail.value ?? ''))}>
                        <IonIcon slot="start" icon={mailUnread} aria-hidden="true" />
                        <div slot="label">E-Mail Address <IonText color="danger">*</IonText></div>
                    </IonInput>
                </IonItem>
                <IonItem style={{ marginTop: '2%' }}>
                    <IonInput disabled={loading} labelPlacement="stacked" clearInput id="txtPassword" type="password" placeholder="New Password" value={password} onIonInput={(e) => setPassword(String(e.detail.value ?? ''))}>
                        <IonIcon slot="start" icon={lockClosed} aria-hidden="true" />
                        <IonInputPasswordToggle slot="end" />
                        <div slot="label">New Password <IonText color="danger">*</IonText></div>
                    </IonInput>
                </IonItem>
                <IonItem style={{ marginTop: '2%' }}>
                    <IonInput disabled={loading} labelPlacement="stacked" clearInput id="txtPasswordConfirm" type="password" placeholder="Confirm Password" value={passwordConfirm} onIonInput={(e) => setPasswordConfirm(String(e.detail.value ?? ''))}>
                        <IonIcon slot="start" icon={lockClosed} aria-hidden="true" />
                        <IonInputPasswordToggle slot="end" />
                        <div slot="label">Confirm Password <IonText color="danger">*</IonText></div>
                    </IonInput>
                </IonItem>
            </IonList>
            <IonButton onClick={() => void handleSubmit()} disabled={loading} style={{ marginTop: '30px' }} expand="block">
                {!loading ? <IonIcon icon={send} style={{ marginRight: '2px' }} /> : <IonSpinner name="crescent" style={{ marginRight: '5px' }} />} Reset Password
            </IonButton>
            <IonButton onClick={() => history.replace('/login')} style={{ marginTop: '2px' }} expand="block" color="dark">Back To Sign In</IonButton>
        </AuthLayout>
    )
}

export default ResetPassword
