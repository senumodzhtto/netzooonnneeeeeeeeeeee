import Link from 'next/link'
import { Shield, Zap, Globe } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[600px] rounded-full bg-cyan-500/5 blur-3xl" />
        <div className="absolute w-[400px] h-[400px] rounded-full bg-blue-500/5 blur-3xl translate-x-32 -translate-y-20" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-20 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/20 bg-cyan-500/5 text-xs text-cyan-400 mb-8">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          V2Ray Powered · Instant Setup · Sri Lanka Based
        </div>

        {/* Headline */}
        <h1
          className="text-4xl md:text-6xl lg:text-7xl font-black text-white mb-6 leading-tight text-glow"
          style={{ fontFamily: 'Orbitron, monospace' }}
        >
          SECURE YOUR
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-600">
            DIGITAL WORLD
          </span>
        </h1>

        <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Enterprise-grade V2Ray VPN service with blazing speeds, zero logs, 
          and instant account provisioning. Get connected in minutes.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link
            href="/register"
            className="px-8 py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-2xl text-base transition-all duration-200 glow-cyan flex items-center gap-2"
          >
            <Zap className="w-5 h-5" />
            Get Started Free
          </Link>
          <a
            href="#pricing"
            className="px-8 py-4 border border-white/10 hover:border-cyan-500/30 text-white font-medium rounded-2xl text-base transition-all duration-200 hover:bg-cyan-500/5"
          >
            View Pricing
          </a>
        </div>

        {/* Quick stats */}
        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 text-center">
          {[
            { icon: Shield, label: 'Zero Logs Policy', value: '100%' },
            { icon: Globe, label: 'Uptime', value: '99.9%' },
            { icon: Zap, label: 'Setup Time', value: '<5 min' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <Icon className="w-5 h-5 text-cyan-400 mb-1" />
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
