'use client'

import { useState, useCallback, useEffect } from 'react'

export interface Toast {
  id: string
  title: string
  description?: string
  variant?: 'default' | 'destructive' | 'success'
}

// Module-level singleton handler store
const handlers: Set<(toast: Toast) => void> = new Set()

// Imperative toast() callable from anywhere in client components
export function toast(t: Omit<Toast, 'id'>) {
  const id = Math.random().toString(36).slice(2)
  handlers.forEach((h) => h({ ...t, id }))
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((t: Toast) => {
    setToasts((prev) => [...prev, t])
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== t.id))
    }, 4500)
  }, [])

  useEffect(() => {
    handlers.add(addToast)
    return () => {
      handlers.delete(addToast)
    }
  }, [addToast])

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    (t: Omit<Toast, 'id'>) => {
      addToast({ ...t, id: Math.random().toString(36).slice(2) })
    },
    [addToast]
  )

  return { toasts, toast: showToast, dismiss }
}
