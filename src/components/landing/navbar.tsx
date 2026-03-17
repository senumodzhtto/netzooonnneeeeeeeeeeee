'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Zap, Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'

const links = [
  { href: '#features', label: 'Features' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#support', label: 'Support' },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <nav className={cn(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      scrolled ? 'bg-background/90 backdrop-blur-md border-b border-white/5' : 'bg-transparent'
    )}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center glow-cyan-sm">
            <Zap className="w-4 h-4 text-cyan-400" />
          </div>
          <span className="text-xl font-bold tracking-wider text-white" style={{ fontFamily: 'Orbitron, monospace' }}>
            NET<span className="text-cyan-400">ZONE</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {links.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              {label}
            </a>
          ))}
        </div>

        {/* CTA buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="/login" className="text-sm text-gray-400 hover:text-white transition-colors px-3 py-2">
            Login
          </Link>
          <Link
            href="/register"
            className="text-sm bg-cyan-500 hover:bg-cyan-400 text-black font-semibold px-4 py-2 rounded-xl transition-all glow-cyan-sm"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-gray-400 hover:text-white transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/5 bg-background/95 backdrop-blur-md px-6 py-4 space-y-3">
          {links.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className="block text-sm text-gray-400 hover:text-white transition-colors py-2"
              onClick={() => setMobileOpen(false)}
            >
              {label}
            </a>
          ))}
          <div className="flex gap-3 pt-2 border-t border-white/5">
            <Link href="/login" className="flex-1 text-center text-sm text-gray-300 border border-white/10 px-4 py-2 rounded-xl hover:bg-white/5 transition-colors">
              Login
            </Link>
            <Link href="/register" className="flex-1 text-center text-sm bg-cyan-500 hover:bg-cyan-400 text-black font-semibold px-4 py-2 rounded-xl transition-all">
              Sign Up
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
