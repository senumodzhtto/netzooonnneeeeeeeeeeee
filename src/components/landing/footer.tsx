import Link from 'next/link'
import { Zap, Mail, MapPin } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-white/5 py-14 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
                <Zap className="w-4 h-4 text-cyan-400" />
              </div>
              <span className="text-xl font-bold tracking-wider text-white" style={{ fontFamily: 'Orbitron, monospace' }}>
                NET<span className="text-cyan-400">ZONE</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed max-w-xs mb-5">
              Premium V2Ray VPN service built for speed, security, and reliability. Trusted by users across Sri Lanka.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <MapPin className="w-3.5 h-3.5 text-cyan-400/60" />
                Galle, Sri Lanka
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Mail className="w-3.5 h-3.5 text-cyan-400/60" />
                <a href="mailto:senumodz@gmail.com" className="hover:text-cyan-400 transition-colors">
                  senumodz@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Service</h4>
            <ul className="space-y-2.5">
              {['#pricing', '#features', '#how-it-works', '#support'].map((href) => (
                <li key={href}>
                  <a href={href} className="text-sm text-gray-500 hover:text-cyan-400 transition-colors capitalize">
                    {href.replace('#', '').replace(/-/g, ' ')}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Account</h4>
            <ul className="space-y-2.5">
              {[
                { href: '/login', label: 'Login' },
                { href: '/register', label: 'Sign Up' },
                { href: '/dashboard', label: 'Dashboard' },
                { href: '/support', label: 'Get Support' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-gray-500 hover:text-cyan-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-600">
          <p>© {new Date().getFullYear()} NETZONE by SENUMODZ. All rights reserved.</p>
          <p>Powered by V2Ray · Based in Galle, Sri Lanka</p>
        </div>
      </div>
    </footer>
  )
}
