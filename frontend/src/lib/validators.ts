const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Rules mirror the backend (validate.js): passwords 6-30 chars, customer name 6-50 chars. */
export const Validators = {
    required(value: string | null | undefined, field = 'This field'): string {
        return !value || value.trim().length === 0 ? `Please fill out ${field.toLowerCase()}` : ''
    },
    email(value: string | null | undefined): string {
        if (!value || value.trim().length === 0) return 'Please fill out this email field'
        return EMAIL.test(value.trim()) ? '' : 'Invalid email format'
    },
    /** Sign in: only what the backend enforces, so existing 6-7 character passwords still work. */
    loginPassword(value: string | null | undefined): string {
        if (!value) return 'Please fill out this password field'
        if (value.length < 6) return 'Password must be at least 6 characters long.'
        if (value.length > 30) return 'Password must be at most 30 characters long.'
        return ''
    },
    /** Choosing a NEW password (reset / change). Minimum is 6 (the old check wrongly rejected exactly 6). */
    newPassword(value: string | null | undefined): string {
        if (!value) return 'Please fill out this password field'
        if (value.length < 6) return 'Password must be at least 6 characters long.'
        if (value.length > 30) return 'Password must be at most 30 characters long.'
        return ''
    },
    confirmPassword(value: string | null | undefined, original: string): string {
        if (!value) return 'Please fill out this confirm password field'
        return value === original ? '' : 'Please make sure your passwords match.'
    },
    customerName(value: string | null | undefined): string {
        const v = value?.trim() ?? ''
        if (!v) return 'Please fill out the customer name'
        if (v.length < 6) return 'Customer name must be at least 6 characters long.'
        if (v.length > 50) return 'Customer name must be at most 50 characters long.'
        return ''
    },
}

/** First non-empty message, or '' when everything is valid. */
export const firstError = (...errors: string[]) => errors.find(Boolean) ?? ''
