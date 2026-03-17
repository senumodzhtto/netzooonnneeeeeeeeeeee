'use client'

import { useEffect } from 'react'
import { Zap, RefreshCw } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-background cyber-grid flex items-center justify-center p-6">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-lg bg-red-500/20 border border-red-500/30 flex items-center justify-center">
            <Zap className="w-5 h-5 text-red-400" />
          </div>
          <span className="text-2xl font-bold tracking-wider text-white" style={{ fontFamily: 'Orbitron, monospace' }}>
            NET<span className="text-cyan-400">ZONE</span>
          </span>
        </div>

        <h1 className="text-4xl font-black text-white mb-3">Something went wrong</h1>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          An unexpected error occurred. Please try refreshing the page.
          {error.digest && (
            <span className="block text-xs text-gray-600 mt-2 font-mono">Error ID: {error.digest}</span>
          )}
        </p>

        <button
          onClick={reset}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold rounded-xl transition-all glow-cyan-sm text-sm"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    </div>
  )
}
