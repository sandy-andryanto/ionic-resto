/**
 * Turns whatever the backend sent into one readable string. The Express API answers with
 *   { error: "text" }                              (most failures)
 *   { error: { email: ["Email is not valid"] } }   (validate.js field errors)
 *   { message: "text" }                            (auth middleware)
 * Passing the validate.js object straight to a toast renders "[object Object]".
 */
export function extractMessage(body: unknown, fallback: string): string {
    const b = body as any
    const raw = b?.error ?? b?.message
    if (typeof raw === 'string' && raw.trim()) return raw
    if (Array.isArray(raw)) return raw.map(String).join('\n')
    if (raw && typeof raw === 'object') {
        const lines = Object.values(raw as Record<string, unknown>).flatMap((v) =>
            Array.isArray(v) ? v.map(String) : [String(v)],
        )
        if (lines.length) return lines.join('\n')
    }
    return fallback
}

/** Every failed request is rejected with this, so screens can just show `error.message`. */
export class ApiError extends Error {
    status?: number
    constructor(message: string, status?: number) {
        super(message)
        this.name = 'ApiError'
        this.status = status
    }
}

/** Best-effort message for anything thrown (ApiError, axios error, plain Error, string). */
export function errorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
    if (err instanceof ApiError) return err.message
    if (err instanceof Error && err.message) return err.message
    if (typeof err === 'string' && err) return err
    return fallback
}
