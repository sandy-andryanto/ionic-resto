import axios, { AxiosError } from 'axios'
import { ApiError, extractMessage } from './lib/errors'
import { homeFromJson, mapList, menuFromJson, orderDetailFromJson, orderFromJson, tableFromJson, cartRowFromJson, userFromJson } from './lib/mappers'
import { SESSION_EXPIRED_EVENT, session } from './lib/session'
import { CartRow, HomeSummary, MenuItem, Order, OrderDetail, SaveOrderPayload, TableInfo, User } from './types'

declare module 'axios' {
    interface AxiosRequestConfig {
        /** Public endpoint: no bearer token, and a 401 is a normal failure (e.g. wrong password), not an expired session. */
        public?: boolean
    }
}

/** Backend origin WITHOUT the trailing /api, e.g. http://localhost:8000 (see .env.example). */
export const API_ORIGIN = String(import.meta.env.VITE_APP_BACKEND_URL ?? 'http://localhost:8000').replace(/\/+$/, '')
export const API_BASE_URL = `${API_ORIGIN}/api`

const client = axios.create({
    baseURL: API_BASE_URL,
    timeout: 20000,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

client.interceptors.request.use((config) => {
    const token = session.getToken()
    // The header name must be exactly "Authorization" (the old code sent "Authorization " with a
    // trailing space, so the server never saw the token and every call came back 401).
    if (token && !config.public) config.headers.set('Authorization', `Bearer ${token}`)
    return config
})

client.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        const status = error.response?.status
        let apiError: ApiError
        if (error.response) {
            apiError = new ApiError(extractMessage(error.response.data, `Request failed (${status})`), status)
        } else if (error.code === 'ECONNABORTED') {
            apiError = new ApiError('Request timed out. Please try again.')
        } else {
            apiError = new ApiError('Cannot reach the server. Check your connection and the backend URL.')
        }

        // An authenticated request was rejected: the token is invalid/expired. End the session once.
        if (status === 401 && !error.config?.public && session.isAuthenticated()) {
            session.clear()
            window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
        }
        return Promise.reject(apiError)
    },
)

const ping = async (): Promise<void> => {
    await client.get('/ping', { public: true, timeout: 8000 })
}

const auth = {
    /** The API answers with the user fields and `token` side by side (no nested `user`). */
    async login(email: string, password: string): Promise<User> {
        const { data } = await client.post('/auth/login', { email, password }, { public: true })
        if (!data?.token) throw new ApiError('Unexpected response from the server.')
        const user = userFromJson(data)
        session.start(String(data.token), user)
        return user
    },
    async forgot(email: string): Promise<{ message: string; token: string }> {
        const { data } = await client.post('/auth/email/forgot', { email }, { public: true })
        return { message: String(data?.message ?? ''), token: String(data?.token ?? '') }
    },
    async reset(token: string, body: { email: string; password: string; confirmPassword: string }): Promise<string> {
        const { data } = await client.post(`/auth/email/reset/${encodeURIComponent(token)}`, body, { public: true })
        return String(data?.message ?? 'Your password has been reset!')
    },
    logout() {
        session.clear()
    },
}

const profile = {
    async detail(): Promise<User> {
        const { data } = await client.get('/profile/detail')
        const user = userFromJson(data)
        session.setUser(user)
        return user
    },
    async update(input: { name: string; email: string; phone: string; gender: string; address: string }): Promise<{ user: User; message: string }> {
        const { data } = await client.post('/profile/update', { ...input, gender: input.gender.toLowerCase() })
        const user = await profile.detail() // refresh the cached copy so every screen shows the new values
        return { user, message: String(data?.message ?? 'Your profile has been changed') }
    },
    async changePassword(body: { currentPassword: string; password: string; confirmPassword: string }): Promise<string> {
        const { data } = await client.post('/profile/password', body)
        return String(data?.message ?? 'Your current password has been changed!!')
    },
}

const home = {
    async summary(): Promise<HomeSummary> {
        const { data } = await client.get('/home/summary')
        return homeFromJson(data)
    },
}

const menu = {
    /** The backend caps `limit` at 1000; the menu is small, so load it once and filter on the device. */
    async list(): Promise<MenuItem[]> {
        const { data } = await client.get('/menu/list', { params: { page: 1, limit: 1000 } })
        return mapList(data, menuFromJson)
    },
}

const history = {
    async list(params: { page: number; limit: number; search?: string }): Promise<Order[]> {
        const query: Record<string, string | number> = { page: params.page, limit: params.limit }
        if (params.search?.trim()) query.search = params.search.trim()
        const { data } = await client.get('/history/list', { params: query })
        return mapList(data, orderFromJson)
    },
    async detail(id: number | string): Promise<{ order: Order; cart: CartRow[] }> {
        const { data } = await client.get(`/history/detail/${encodeURIComponent(String(id))}`)
        return { order: orderFromJson(data?.order), cart: mapList(data?.cart, cartRowFromJson) }
    },
}

const order = {
    async pending(): Promise<Order[]> {
        const { data } = await client.get('/order/pending')
        return mapList(data, orderFromJson)
    },
    /** Free tables + active menus for the "create order" form. */
    async items(): Promise<{ tables: TableInfo[]; menus: MenuItem[] }> {
        const { data } = await client.get('/order/items')
        return { tables: mapList(data?.tables, tableFromJson), menus: mapList(data?.menus, menuFromJson) }
    },
    async detail(id: number | string): Promise<OrderDetail> {
        const { data } = await client.get(`/order/detail/${encodeURIComponent(String(id))}`)
        return orderDetailFromJson(data)
    },
    async save(payload: SaveOrderPayload): Promise<string | undefined> {
        const { data } = await client.post('/order/save', payload)
        return typeof data?.message === 'string' ? data.message : undefined
    },
}

export default { ping, auth, profile, home, menu, history, order }
