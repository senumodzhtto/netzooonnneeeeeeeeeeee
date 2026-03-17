import { cn, getOrderStatusColor, getOrderStatusLabel } from '@/lib/utils'
import type { OrderStatus, ProvisionStatus } from '@prisma/client'

const PROVISION_COLORS: Record<ProvisionStatus, string> = {
  PENDING:   'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  GENERATED: 'text-green-400 bg-green-400/10 border-green-400/20',
  FAILED:    'text-red-400 bg-red-400/10 border-red-400/20',
  SUSPENDED: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
  EXPIRED:   'text-gray-400 bg-gray-400/10 border-gray-400/20',
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        getOrderStatusColor(status)
      )}
    >
      {getOrderStatusLabel(status)}
    </span>
  )
}

export function ProvisionStatusBadge({ status }: { status: ProvisionStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        PROVISION_COLORS[status]
      )}
    >
      {status}
    </span>
  )
}
