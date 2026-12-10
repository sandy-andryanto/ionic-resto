import { IonApp, IonRouterOutlet, setupIonicReact, useIonToast } from '@ionic/react'
import { IonReactRouter } from '@ionic/react-router'
import { useCallback, useEffect, useState } from 'react'
import { Redirect, Route } from 'react-router-dom'
import DisconnectScreen from './components/DisconnectScreen'
import MainLayout from './components/MainLayout'
import SplashScreen from './components/SplashScreen'
import { SESSION_EXPIRED_EVENT, SESSION_EXPIRED_MESSAGE, session, useAuthenticated } from './lib/session'
import ForgotPassword from './pages/ForgotPassword'
import Login from './pages/Login'
import ResetPassword from './pages/ResetPassword'
import Service from './Service'

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */

/* import '@ionic/react/css/palettes/dark.always.css'; */
/* import '@ionic/react/css/palettes/dark.class.css'; */
import '@ionic/react/css/palettes/dark.system.css';

/* Theme variables */
import './theme/variables.css';

setupIonicReact()

const MIN_SPLASH_MS = 1000
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Shows a toast whenever the API rejects the token; the route guards then send the user to Login. */
const SessionWatcher: React.FC = () => {
    const [present] = useIonToast()
    useEffect(() => {
        const onExpired = () => present({ message: SESSION_EXPIRED_MESSAGE, duration: 4000, position: 'top', color: 'danger' })
        window.addEventListener(SESSION_EXPIRED_EVENT, onExpired)
        return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired)
    }, [present])
    return null
}

const Routes: React.FC = () => {
    // Reactive: logging in or out (or a 401) re-evaluates every guard below.
    const authenticated = useAuthenticated()
    const publicOnly = (page: React.ReactElement) => (authenticated ? <Redirect to="/main" /> : page)

    return (
        <IonReactRouter>
            <IonRouterOutlet>
                <Route exact path="/login" render={() => publicOnly(<Login />)} />
                <Route exact path="/forgot-password" render={() => publicOnly(<ForgotPassword />)} />
                <Route exact path="/reset-password/:token" render={() => publicOnly(<ResetPassword />)} />
                <Route exact path="/main" render={() => (authenticated ? <MainLayout /> : <Redirect to="/login" />)} />
                <Route exact path="/" render={() => <Redirect to={authenticated ? '/main' : '/login'} />} />
                <Route render={() => <Redirect to="/" />} />
            </IonRouterOutlet>
        </IonReactRouter>
    )
}

type Phase = 'loading' | 'offline' | 'ready'

const App: React.FC = () => {
    const [phase, setPhase] = useState<Phase>('loading')

    /** Ping the API, then validate any stored session. A 401 here is handled by the Service interceptor. */
    const boot = useCallback(async () => {
        setPhase('loading')
        const minimumSplash = wait(MIN_SPLASH_MS)
        try {
            await Service.ping()
            if (session.isAuthenticated()) await Service.profile.detail().catch(() => undefined)
            await minimumSplash
            setPhase('ready')
        } catch {
            await minimumSplash
            setPhase('offline')
        }
    }, [])

    useEffect(() => {
        void boot()
    }, [boot])

    return (
        <IonApp>
            <SessionWatcher />
            {phase === 'loading' && <SplashScreen />}
            {phase === 'offline' && <DisconnectScreen onRetry={() => void boot()} />}
            {phase === 'ready' && <Routes />}
        </IonApp>
    )
}

export default App
