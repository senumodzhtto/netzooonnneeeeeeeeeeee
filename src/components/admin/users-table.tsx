'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatDateTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { UserCheck, UserX, ChevronLeft, ChevronRight } from 'lucide-react'

interface UserRow {
  id: string
  name: string
  email: string
  isActive: boolean
  createdAt: Date
  _count: { orders: number }
}

export function AdminUsersTable({ users, total, page, limit }: {
  users: UserRow[]
  total: number
  page: number
  limit: number
}) {
  const [loading, setLoading] = useState<string | null>(null)
  const { toast } = useToast()
  const router = useRouter()
  const totalPages = Math.ceil(total / limit)

  const doAction = async (userId: string, action: 'suspend' | 'activate') => {
    setLoading(userId)
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      if (!res.ok) throw new Error()
      toast({ title: action === 'suspend' ? 'User suspended' : 'User activated', variant: 'success' })
      router.refresh()
    } catch {
      toast({ title: 'Action failed', variant: 'destructive' })
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="gradient-border rounded-xl overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-[700px]">
          <thead>
            <tr className="border-b border-white/5">
              {['Name', 'Email', 'Orders', 'Status', 'Joined', 'Actions'].map((h) => (
                <th key={h} className="text-left text-xs font-medium text-gray-500 px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-500 text-sm">No users found</td></tr>
            )}
            {users.map((user) => (
              <tr key={user.id} className="border-b border-white/3 hover:bg-white/2 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-cyan-500/15 border border-cyan-500/20 flex items-center justify-center text-xs font-bold text-cyan-400 shrink-0">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-white text-xs font-medium">{user.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">{user.email}</td>
                <td className="px-4 py-3 text-gray-300 text-xs">{user._count.orders}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${user.isActive ? 'text-green-400 bg-green-400/10 border-green-400/20' : 'text-red-400 bg-red-400/10 border-red-400/20'}`}>
                    {user.isActive ? 'Active' : 'Suspended'}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500 text-xs">{formatDateTime(user.createdAt)}</td>
                <td className="px-4 py-3">
                  {user.isActive ? (
                    <Button
                      variant="danger"
                      size="sm"
                      isLoading={loading === user.id}
                      onClick={() => doAction(user.id, 'suspend')}
                    >
                      <UserX className="w-3 h-3" />
                      Suspend
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      isLoading={loading === user.id}
                      onClick={() => doAction(user.id, 'activate')}
                    >
                      <UserCheck className="w-3 h-3" />
                      Activate
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-gray-500 text-xs">{total} total users</p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push(`/admin/users?page=${page - 1}`)}
              disabled={page === 1}
              className="p-1.5 rounded-lg border border-white/10 text-gray-400 hover:text-white disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-gray-400 text-xs">Page {page} of {totalPages}</span>
            <button
              onClick={() => router.push(`/admin/users?page=${page + 1}`)}
              disabled={page === totalPages}
              className="p-1.5 rounded-lg border border-white/10 text-gray-400 hover:text-white disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
