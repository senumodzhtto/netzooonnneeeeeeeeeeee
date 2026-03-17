import Link from 'next/link'
import { Zap, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background cyber-grid flex items-center justify-center p-6">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
            <Zap className="w-5 h-5 text-cyan-400" />
          </div>
          <span className="text-2xl font-bold tracking-wider text-white" style={{ fontFamily: 'Orbitron, monospace' }}>
            NET<span className="text-cyan-400">ZONE</span>
          </span>
        </div>

        <h1
          className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-cyan-400 to-cyan-600 mb-4"
          style={{ fontFamily: 'Orbitron, monospace' }}
        >
          404
        </h1>
        <p className="text-xl font-semibold text-white mb-2">Page Not Found</p>
        <p className="text-gray-400 mb-8">The page you're looking for doesn't exist or has been moved.</p>

        <div className="flex gap-3 justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold rounded-xl transition-all glow-cyan-sm text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-white/10 hover:border-cyan-500/30 text-white rounded-xl transition-all text-sm"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
