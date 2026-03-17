import { Users, Activity, Clock, DollarSign, MessageSquare, AlertTriangle } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface Stats {
  totalUsers: number
  activeOrders: number
  pendingPayments: number
  totalRevenue: number
  ticketsOpen: number
  failedOrders: number
}

export function AdminStatsGrid({ stats }: { stats: Stats }) {
  const cards = [
    { label: 'Total Customers', value: stats.totalUsers, icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20' },
    { label: 'Active Services', value: stats.activeOrders, icon: Activity, color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/20' },
    { label: 'Pending Payments', value: stats.pendingPayments, icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/20', highlight: stats.pendingPayments > 0 },
    { label: 'Revenue (Active)', value: formatCurrency(stats.totalRevenue), icon: DollarSign, color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/20', isString: true },
    { label: 'Open Tickets', value: stats.ticketsOpen, icon: MessageSquare, color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/20' },
    { label: 'Failed Orders', value: stats.failedOrders, icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/20' },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {cards.map(({ label, value, icon: Icon, color, bg, highlight, isString }) => (
        <div
          key={label}
          className={`gradient-border rounded-xl p-5 flex items-center gap-4 ${highlight ? 'animate-glow-pulse' : ''}`}
        >
          <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${bg}`}>
            <Icon className={`w-5 h-5 ${color}`} />
          </div>
          <div>
            <p className="text-xl font-bold text-white">{isString ? value : value.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
