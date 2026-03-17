'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { formatCurrency, formatDateTime, getOrderStatusColor, getOrderStatusLabel } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Order, Plan, User, PaymentProof, ProvisionedService } from '@prisma/client'

type OrderRow = Order & {
  user: Pick<User, 'id' | 'name' | 'email'>
  plan: Plan
  paymentProofs: Pick<PaymentProof, 'id' | 'fileUrl'>[]
  provisionedService: ProvisionedService | null
}

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'PAYMENT_SUBMITTED', label: 'Pending Review' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'PENDING_PAYMENT', label: 'Awaiting Payment' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'FAILED', label: 'Failed' },
]

export function AdminOrdersTable({
  orders, total, page, limit, currentStatus
}: {
  orders: OrderRow[]
  total: number
  page: number
  limit: number
  currentStatus?: string
}) {
  const router = useRouter()
  const totalPages = Math.ceil(total / limit)

  const setFilter = (status: string) => {
    const params = new URLSearchParams()
    if (status) params.set('status', status)
    params.set('page', '1')
    router.push(`/admin/orders?${params.toString()}`)
  }

  const setPage = (p: number) => {
    const params = new URLSearchParams()
    if (currentStatus) params.set('status', currentStatus)
    params.set('page', p.toString())
    router.push(`/admin/orders?${params.toString()}`)
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {STATUS_FILTERS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
              (currentStatus || '') === value
                ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                : 'border-white/10 text-gray-400 hover:text-white hover:border-white/20'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="gradient-border rounded-xl overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-[800px]">
          <thead>
            <tr className="border-b border-white/5">
              {['Order ID', 'Customer', 'Plan', 'Amount', 'Proof', 'Status', 'Date', 'Action'].map((h) => (
                <th key={h} className="text-left text-xs font-medium text-gray-500 px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-gray-500 text-sm">No orders found</td>
              </tr>
            )}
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
                  {order.paymentProofs.length > 0 ? (
                    <a
                      href={order.paymentProofs[0].fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-cyan-400 hover:underline"
                    >
                      View
                    </a>
                  ) : (
                    <span className="text-xs text-gray-600">None</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border', getOrderStatusColor(order.status))}>
                    {getOrderStatusLabel(order.status)}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500 text-xs">{formatDateTime(order.createdAt)}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/orders/${order.id}`} className="text-gray-500 hover:text-cyan-400 transition-colors inline-flex items-center gap-1 text-xs">
                    <ExternalLink className="w-3.5 h-3.5" />
                    Detail
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-gray-500 text-xs">{total} total orders</p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className="p-1.5 rounded-lg border border-white/10 text-gray-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-gray-400 text-xs">Page {page} of {totalPages}</span>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages}
              className="p-1.5 rounded-lg border border-white/10 text-gray-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
