'use client'

import { useToast } from '@/hooks/use-toast'
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Toaster() {
  const { toasts, dismiss } = useToast()

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-80">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            'gradient-border rounded-xl p-4 shadow-xl flex items-start gap-3 slide-in',
            t.variant === 'destructive' && 'border-red-500/30',
            t.variant === 'success' && 'border-green-500/30'
          )}
        >
          <div className="shrink-0 mt-0.5">
            {t.variant === 'destructive' ? (
              <AlertCircle className="w-4 h-4 text-red-400" />
            ) : t.variant === 'success' ? (
              <CheckCircle className="w-4 h-4 text-green-400" />
            ) : (
              <Info className="w-4 h-4 text-cyan-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white">{t.title}</p>
            {t.description && <p className="text-xs text-gray-400 mt-0.5">{t.description}</p>}
          </div>
          <button
            onClick={() => dismiss(t.id)}
            className="shrink-0 text-gray-500 hover:text-gray-300 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  )
}
