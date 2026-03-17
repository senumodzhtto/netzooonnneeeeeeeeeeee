'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Shield, LogOut } from 'lucide-react'
import type { SessionPayload } from '@/lib/auth'

export function AdminHeader({ user }: { user: SessionPayload }) {
  const router = useRouter()
  const pathname = usePathname()

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  const pageTitle = pathname === '/admin' ? 'Dashboard'
    : pathname.startsWith('/admin/orders') ? 'Orders'
    : pathname.startsWith('/admin/users') ? 'Users'
    : pathname.startsWith('/admin/plans') ? 'Plans'
    : pathname.startsWith('/admin/tickets') ? 'Support Tickets'
    : pathname.startsWith('/admin/settings') ? 'Settings'
    : 'Admin'

  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-background/80 backdrop-blur-md">
      <div className="flex items-center justify-between px-6 h-16">
        <div className="flex items-center gap-2 text-sm">
          <Shield className="w-4 h-4 text-orange-400" />
          <span className="text-orange-400 font-medium hidden sm:inline">Admin</span>
          <span className="text-gray-600 hidden sm:inline">/</span>
          <span className="text-white font-semibold">{pageTitle}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-medium text-white">{user.name}</p>
            <p className="text-xs text-gray-500">{user.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-gray-400 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/5"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
