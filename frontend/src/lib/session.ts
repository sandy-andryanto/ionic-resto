import { useMemo, useSyncExternalStore } from 'react'
import { User } from '../types'
import { userFromJson } from './mappers'

const TOKEN_KEY = 'auth_token'
const USER_KEY = 'auth_user'

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** localStorage can throw (private mode, quota, disabled); never let that crash the app. */
const read = (key: string): string | null => {
    try {
        return localStorage.getItem(key)
    } catch {
        return null
    }
}
const write = (key: string, value: string | null) => {
    try {
        if (value === null) localStorage.removeItem(key)
        else localStorage.setItem(key, value)
    } catch {
        /* ignore */
    }
}

export const session = {
    getToken: () => read(TOKEN_KEY),
    isAuthenticated: () => !!read(TOKEN_KEY),

    getUser(): User | null {
        const raw = read(USER_KEY)
        if (!raw) return null
        try {
            return userFromJson(JSON.parse(raw))
        } catch {
            return null
        }
    },

    /** Always overwrites: the old code only wrote when the key was empty, so a stale token survived a new login. */
    start(token: string, user: User) {
        write(TOKEN_KEY, token)
        write(USER_KEY, JSON.stringify(user))
        emit()
    },

    setUser(user: User) {
        write(USER_KEY, JSON.stringify(user))
        emit()
    },

    clear() {
        write(TOKEN_KEY, null)
        write(USER_KEY, null)
        emit()
    },

    subscribe(fn: () => void) {
        listeners.add(fn)
        const onStorage = (e: StorageEvent) => {
            if (e.key === TOKEN_KEY || e.key === USER_KEY || e.key === null) fn()
        }
        window.addEventListener('storage', onStorage) // another tab logged in/out
        return () => {
            listeners.delete(fn)
            window.removeEventListener('storage', onStorage)
        }
    },
}

/** Re-renders when the token appears/disappears. */
export function useAuthenticated(): boolean {
    return useSyncExternalStore(session.subscribe, () => !!read(TOKEN_KEY), () => false)
}

/** The cached user, kept in sync with profile updates. */
export function useCurrentUser(): User | null {
    const raw = useSyncExternalStore(session.subscribe, () => read(USER_KEY), () => null)
    return useMemo(() => {
        if (!raw) return null
        try {
            return userFromJson(JSON.parse(raw))
        } catch {
            return null
        }
    }, [raw])
}

export const SESSION_EXPIRED_EVENT = 'auth:expired'
export const SESSION_EXPIRED_MESSAGE = 'Your session has expired. Please log in again to continue using the app.'
