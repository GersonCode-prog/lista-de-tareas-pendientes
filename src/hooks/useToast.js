import { useCallback, useEffect, useState } from 'react'

const DURATION = 5000

export function useToast() {
  const [toast, setToast] = useState(null)

  const showToast = useCallback((options) => {
    setToast({ id: Date.now(), ...options })
  }, [])

  const dismissToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), toast.duration ?? DURATION)
    return () => clearTimeout(timer)
  }, [toast])

  return { toast, showToast, dismissToast }
}
