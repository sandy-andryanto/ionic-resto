import { DependencyList, useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '../lib/errors'

/**
 * Runs `load` on mount and whenever `deps` change; exposes loading/error/reload.
 * A newer request always wins, so a slow earlier response can never overwrite fresh data,
 * and loading is cleared on failure too (the old pages stayed on the skeleton forever after an error).
 */
export function useLoader<T>(load: () => Promise<T>, deps: DependencyList = []) {
    const [data, setData] = useState<T | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const seq = useRef(0)
    const alive = useRef(true)
    const hasData = useRef(false)
    const loadRef = useRef(load)
    loadRef.current = load

    const run = useCallback(async (showSkeleton: boolean) => {
        const mine = ++seq.current
        if (showSkeleton) setLoading(true)
        try {
            const result = await loadRef.current()
            if (!alive.current || mine !== seq.current) return
            hasData.current = true
            setData(result)
            setError('')
        } catch (e) {
            if (!alive.current || mine !== seq.current) return
            setError(errorMessage(e))
        } finally {
            if (alive.current && mine === seq.current) setLoading(false)
        }
    }, [])

    useEffect(() => {
        alive.current = true
        run(!hasData.current) // later dependency changes refresh silently instead of flashing the skeleton
        return () => {
            alive.current = false
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps)

    const reload = useCallback(() => run(true), [run]) // explicit retry: show the skeleton
    const refresh = useCallback(() => run(false), [run]) // pull-to-refresh: keep current content visible
    return { data, loading, error, reload, refresh }
}
