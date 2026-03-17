import { ShoppingCart, CheckCircle, Clock, XCircle } from 'lucide-react'
import type { Order } from '@prisma/client'

export function StatsBar({ orders }: { orders: Order[] }) {
  const active = orders.filter((o) => o.status === 'ACTIVE').length
  const pending = orders.filter((o) => ['PENDING_PAYMENT', 'PAYMENT_SUBMITTED', 'PROVISIONING'].includes(o.status)).length
  const total = orders.length
  const failed = orders.filter((o) => ['FAILED', 'REJECTED'].includes(o.status)).length

  const stats = [
    { label: 'Total Orders', value: total, icon: ShoppingCart, color: 'text-cyan-400' },
    { label: 'Active', value: active, icon: CheckCircle, color: 'text-green-400' },
    { label: 'Pending', value: pending, icon: Clock, color: 'text-yellow-400' },
    { label: 'Issues', value: failed, icon: XCircle, color: 'text-red-400' },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map(({ label, value, icon: Icon, color }) => (
        <div key={label} className="gradient-border rounded-xl p-4 flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center ${color}`}>
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <p className="text-lg font-bold text-white">{value}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
