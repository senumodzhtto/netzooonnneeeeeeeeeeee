import { formatDate } from '@/lib/utils'
import { Mail, Calendar, Shield } from 'lucide-react'

interface ProfileCardProps {
  user: { id: string; name: string; email: string; createdAt: Date; role: string }
}

export function ProfileCard({ user }: ProfileCardProps) {
  return (
    <div className="gradient-border rounded-2xl p-6">
      <div className="flex items-center gap-4 mb-5">
        <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-2xl font-bold text-cyan-400">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">{user.name}</h2>
          <span className="text-xs text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-full">
            {user.role}
          </span>
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex items-center gap-3 text-sm">
          <Mail className="w-4 h-4 text-gray-500 shrink-0" />
          <span className="text-gray-300">{user.email}</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <Calendar className="w-4 h-4 text-gray-500 shrink-0" />
          <span className="text-gray-300">Member since {formatDate(user.createdAt)}</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <Shield className="w-4 h-4 text-gray-500 shrink-0" />
          <span className="text-gray-300">ID: {user.id.slice(-12).toUpperCase()}</span>
        </div>
      </div>
    </div>
  )
}
