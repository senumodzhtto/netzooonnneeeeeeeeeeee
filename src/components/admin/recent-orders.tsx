import Link from 'next/link'
import { formatCurrency, formatDateTime, getOrderStatusColor, getOrderStatusLabel } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { ExternalLink } from 'lucide-react'
import type { Order, Plan, User } from '@prisma/client'

type OrderRow = Order & {
  user: Pick<User, 'name' | 'email'>
  plan: Pick<Plan, 'name'>
}

export function AdminRecentOrders({ orders }: { orders: OrderRow[] }) {
  return (
    <div className="gradient-border rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/5">
            {['Order', 'Customer', 'Plan', 'Amount', 'Status', 'Date', ''].map((h) => (
              <th key={h} className="text-left text-xs font-medium text-gray-500 px-4 py-3">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b border-white/3 hover:bg-white/2 transition-colors">
              <td className="px-4 py-3">
                <span className="font-mono text-xs text-gray-400">#{order.id.slice(-8).toUpperCase()}</span>
              </td>
              <td className="px-4 py-3">
                <div>
                  <p className="text-white text-xs font-medium">{order.user.name}</p>
                  <p className="text-gray-500 text-xs">{order.user.email}</p>
                </div>
              </td>
              <td className="px-4 py-3 text-gray-300 text-xs">{order.plan.name}</td>
              <td className="px-4 py-3 text-cyan-400 text-xs font-medium">{formatCurrency(order.amount)}</td>
              <td className="px-4 py-3">
                <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border', getOrderStatusColor(order.status))}>
                  {getOrderStatusLabel(order.status)}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-500 text-xs">{formatDateTime(order.createdAt)}</td>
              <td className="px-4 py-3">
                <Link href={`/admin/orders/${order.id}`} className="text-gray-500 hover:text-cyan-400 transition-colors">
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
