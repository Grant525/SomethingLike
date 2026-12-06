import { useCallback, useEffect, useState } from 'react'

type LoadState<T> = { status: 'loading' | 'error' } | { status: 'done'; data: T }

/** Runs `load` again whenever `key` changes. */
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0)
  const [stored, setStored] = useState<{ key: string; state: LoadState<T> }>({
    key,
    state: { status: 'loading' },
  })

  useEffect(() => {
    let current = true
    setStored({ key, state: { status: 'loading' } })
    load().then(
      (data) => current && setStored({ key, state: { status: 'done', data } }),
      () => current && setStored({ key, state: { status: 'error' } }),
    )
    return () => {
      current = false
    }
    // `load` is a new function every render; `key` says when its result changes.
  }, [key, attempt])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])
  const state: LoadState<T> = stored.key === key ? stored.state : { status: 'loading' }
  return { state, retry }
}
