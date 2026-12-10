import { IonButton, IonIcon, IonInput, IonItem, IonList, IonSpinner, IonText, useIonToast } from '@ionic/react'
import { mailUnread, people, send } from 'ionicons/icons'
import { useState } from 'react'
import { useHistory } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { errorMessage } from '../lib/errors'
import { Validators } from '../lib/validators'
import Service from '../Service'

const ForgotPassword: React.FC = () => {
    const history = useHistory()
    const [loading, setLoading] = useState(false)
    const [email, setEmail] = useState('')
    const [present] = useIonToast()

    const toast = (message: string, color: 'danger' | 'success') => present({ message, duration: 2500, position: 'bottom', color })

    const handleForgotPassword = async () => {
        if (loading) return
        const problem = Validators.email(email)
        if (problem) return toast(problem, 'danger')

        setLoading(true)
        try {
            const { message, token } = await Service.auth.forgot(email.trim())
            toast(message || 'We have e-mailed your password reset link!', 'success')
            // The API hands the reset token back directly (there is no mail server), so continue to the reset form.
            history.push({ pathname: `/reset-password/${encodeURIComponent(token)}`, state: { email: email.trim() } })
        } catch (e) {
            toast(errorMessage(e), 'danger')
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout title="Forgot Password" heading="Forgot Password" subtitle="We'll e-mail you instructions on how to reset your password.">
            <IonList style={{ marginTop: '20px' }}>
                <IonItem>
                    <IonInput
                        disabled={loading}
                        labelPlacement="stacked"
                        clearInput
                        id="txtEmail"
                        type="email"
                        placeholder="Please Enter Your E-Mail Address"
                        value={email}
                        onIonInput={(e) => setEmail(String(e.detail.value ?? ''))}
                        onKeyUp={(e) => e.key === 'Enter' && void handleForgotPassword()}
                    >
                        <IonIcon slot="start" icon={mailUnread} aria-hidden="true" />
                        <div slot="label">E-Mail Address <IonText color="danger">*</IonText></div>
                    </IonInput>
                </IonItem>
            </IonList>
            <IonButton onClick={() => void handleForgotPassword()} disabled={loading} style={{ marginTop: '30px' }} expand="block">
                {!loading ? <IonIcon icon={send} style={{ marginRight: '2px' }} /> : <IonSpinner name="crescent" style={{ marginRight: '5px' }} />} Request Password Reset
            </IonButton>
            <IonButton onClick={() => history.push('/login')} style={{ marginTop: '2px' }} expand="block" color="dark">
                <IonIcon icon={people} style={{ marginRight: '2px' }} />Back To Sign In
            </IonButton>
        </AuthLayout>
    )
}

export default ForgotPassword
