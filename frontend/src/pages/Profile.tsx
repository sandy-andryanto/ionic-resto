import {
    IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonInput, IonInputPasswordToggle, IonItem, IonList, IonModal,
    IonSelect, IonSelectOption, IonSpinner, IonText, IonTextarea, IonTitle, IonToolbar, useIonAlert, useIonToast,
} from '@ionic/react'
import { key, logOut, save } from 'ionicons/icons'
import { useEffect, useRef, useState } from 'react'
import { useHistory } from 'react-router-dom'
import { errorMessage } from '../lib/errors'
import { useCurrentUser } from '../lib/session'
import { Validators, firstError } from '../lib/validators'
import Service from '../Service'

const Profile: React.FC<{ refreshKey: number }> = ({ refreshKey }) => {
    const history = useHistory()
    const user = useCurrentUser()
    const [toast] = useIonToast()
    const [confirm] = useIonAlert()
    const [loading, setLoading] = useState(false)
    const [modalPassword, setModalPassword] = useState(false)

    const [name, setName] = useState('')
    const [gender, setGender] = useState('')
    const [phone, setPhone] = useState('') // a string: parseInt() dropped leading zeros (0812... became 812...)
    const [email, setEmail] = useState('')
    const [address, setAddress] = useState('')

    const [currentPassword, setCurrentPassword] = useState('')
    const [password, setPassword] = useState('')
    const [passwordConfirm, setPasswordConfirm] = useState('')

    const say = (message: string, color: 'danger' | 'success' = 'danger') => toast({ message, duration: 2500, position: 'bottom', color })

    // Keep the cached user fresh (also picks up changes made elsewhere)...
    useEffect(() => {
        Service.profile.detail().catch(() => undefined) // 401s are handled globally; other errors keep the cached copy
    }, [refreshKey])

    // ...and fill the form once, without overwriting what the user is typing.
    const filled = useRef(false)
    useEffect(() => {
        if (!user || filled.current) return
        filled.current = true
        setName(user.name)
        setGender(user.gender.toLowerCase())
        setPhone(user.phone)
        setEmail(user.email)
        setAddress(user.address)
    }, [user])

    const handleSubmit = async () => {
        const problem = firstError(
            Validators.required(name, 'this full name field'),
            Validators.required(gender, 'this gender field'),
            Validators.required(phone, 'this phone number field'),
            Validators.email(email),
            Validators.required(address, 'this street address field'),
        )
        if (problem) return say(problem)

        setLoading(true)
        try {
            const { message } = await Service.profile.update({ name: name.trim(), email: email.trim(), phone: phone.trim(), gender, address: address.trim() })
            say(message, 'success')
        } catch (e) {
            say(errorMessage(e)) // plain text, whether the API sent a string or a validate.js object
        } finally {
            setLoading(false)
        }
    }

    const closePassword = () => {
        setModalPassword(false)
        setCurrentPassword('')
        setPassword('')
        setPasswordConfirm('')
    }

    const handleSubmitPassword = async () => {
        const problem = firstError(
            Validators.required(currentPassword, 'this current password field'),
            Validators.newPassword(password),
            Validators.confirmPassword(passwordConfirm, password),
        )
        if (problem) return say(problem)

        setLoading(true)
        try {
            const message = await Service.profile.changePassword({ currentPassword, password, confirmPassword: passwordConfirm })
            say(message, 'success')
            closePassword()
        } catch (e) {
            say(errorMessage(e))
        } finally {
            setLoading(false)
        }
    }

    const handleLogOut = () =>
        confirm({
            header: 'Sign Out',
            message: 'Are you sure you want to sign out of this account?',
            buttons: [
                { text: 'Cancel', role: 'cancel' },
                {
                    text: 'Yes, Sign Out',
                    role: 'confirm',
                    handler: () => {
                        Service.auth.logout()
                        history.replace('/login')
                    },
                },
            ],
        })

    return (
        <>
            <IonList style={{ padding: '8px 12px' }}>
                <IonItem>
                    <IonInput label="Full Name" labelPlacement="stacked" disabled={loading} value={name} onIonInput={(e) => setName(String(e.detail.value ?? ''))} />
                </IonItem>
                <IonItem>
                    <IonSelect label="Gender" labelPlacement="stacked" placeholder="Please Select Your Gender" disabled={loading} value={gender} onIonChange={(e) => setGender(String(e.detail.value))}>
                        <IonSelectOption value="male">Male</IonSelectOption>
                        <IonSelectOption value="female">Female</IonSelectOption>
                    </IonSelect>
                </IonItem>
                <IonItem>
                    <IonInput label="Phone Number" labelPlacement="stacked" type="tel" disabled={loading} value={phone} onIonInput={(e) => setPhone(String(e.detail.value ?? ''))} />
                </IonItem>
                <IonItem>
                    <IonInput label="E-Mail Address" labelPlacement="stacked" type="email" disabled={loading} value={email} onIonInput={(e) => setEmail(String(e.detail.value ?? ''))} />
                </IonItem>
                <IonItem>
                    <IonTextarea label="Street Address" labelPlacement="stacked" disabled={loading} value={address} onIonInput={(e) => setAddress(String(e.detail.value ?? ''))} />
                </IonItem>
            </IonList>
            <div style={{ padding: '0 16px 80px' }}>
                <IonButton onClick={() => void handleSubmit()} disabled={loading} expand="block">
                    {loading ? <IonSpinner name="crescent" style={{ marginRight: '5px' }} /> : <IonIcon icon={save} style={{ marginRight: '4px' }} />} Update Profile
                </IonButton>
                <IonButton onClick={() => setModalPassword(true)} disabled={loading} style={{ marginTop: '2px' }} expand="block" color="danger">
                    <IonIcon icon={key} style={{ marginRight: '4px' }} />Change Password
                </IonButton>
                <IonButton onClick={handleLogOut} disabled={loading} style={{ marginTop: '2px' }} expand="block" color="tertiary">
                    <IonIcon icon={logOut} style={{ marginRight: '4px' }} />Log Out
                </IonButton>
            </div>

            <IonModal isOpen={modalPassword} onDidDismiss={closePassword}>
                <IonHeader>
                    <IonToolbar>
                        <IonTitle>Change Password</IonTitle>
                        <IonButtons slot="end"><IonButton onClick={closePassword}>Close</IonButton></IonButtons>
                    </IonToolbar>
                </IonHeader>
                <IonContent className="ion-padding">
                    <IonText><p><small>Enter a new password to replace the password on your account.</small></p></IonText>
                    <IonList>
                        <IonItem>
                            <IonInput disabled={loading} label="Current Password" labelPlacement="stacked" clearInput type="password" value={currentPassword} onIonInput={(e) => setCurrentPassword(String(e.detail.value ?? ''))}>
                                <IonInputPasswordToggle slot="end" />
                            </IonInput>
                        </IonItem>
                        <IonItem>
                            <IonInput disabled={loading} label="New Password" labelPlacement="stacked" clearInput type="password" value={password} onIonInput={(e) => setPassword(String(e.detail.value ?? ''))}>
                                <IonInputPasswordToggle slot="end" />
                            </IonInput>
                        </IonItem>
                        <IonItem>
                            <IonInput disabled={loading} label="Confirm New Password" labelPlacement="stacked" clearInput type="password" value={passwordConfirm} onIonInput={(e) => setPasswordConfirm(String(e.detail.value ?? ''))}>
                                <IonInputPasswordToggle slot="end" />
                            </IonInput>
                        </IonItem>
                    </IonList>
                    <IonButton onClick={() => void handleSubmitPassword()} disabled={loading} style={{ marginTop: '30px' }} expand="block">
                        {loading ? <IonSpinner name="crescent" style={{ marginRight: '5px' }} /> : null} Change Password
                    </IonButton>
                </IonContent>
            </IonModal>
        </>
    )
}

export default Profile
