'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Zap, ArrowLeft, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // In production, implement email-based reset with SMTP
    // For now, show confirmation message
    setSubmitted(true)
  }

  return (
    <div className="w-full max-w-md slide-in">
      <div className="text-center mb-8">
        <Link href="/" className="inline-flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center glow-cyan-sm">
            <Zap className="w-5 h-5 text-cyan-400" />
          </div>
          <span className="text-2xl font-bold tracking-wider text-white" style={{ fontFamily: 'Orbitron, monospace' }}>
            NET<span className="text-cyan-400">ZONE</span>
          </span>
        </Link>
        <h1 className="text-2xl font-bold text-white mb-1">Reset Password</h1>
        <p className="text-muted-foreground text-sm">Enter your email to receive reset instructions</p>
      </div>

      <div className="gradient-border rounded-2xl p-8">
        {submitted ? (
          <div className="text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto">
              <Mail className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="font-semibold text-white">Check your inbox</p>
              <p className="text-sm text-gray-400 mt-1">
                If <span className="text-cyan-400">{email}</span> is registered, you&apos;ll receive reset instructions shortly.
              </p>
            </div>
            <p className="text-xs text-gray-500">
              Don&apos;t see it? Contact{' '}
              <a href="mailto:senumodz@gmail.com" className="text-cyan-400 hover:underline">
                senumodz@gmail.com
              </a>
            </p>
            <Link href="/login" className="inline-flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all"
              />
            </div>
            <Button type="submit" className="w-full" size="lg">
              Send Reset Instructions
            </Button>
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 text-sm text-gray-400 hover:text-gray-200 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Login
            </Link>
          </form>
        )}
      </div>
    </div>
  )
}
