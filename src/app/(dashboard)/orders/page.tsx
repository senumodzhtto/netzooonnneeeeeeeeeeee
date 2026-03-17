import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { OrderCard } from '@/components/dashboard/order-card'
import { NewOrderModal } from '@/components/dashboard/new-order-modal'

export default async function OrdersPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const [orders, plans] = await Promise.all([
    prisma.order.findMany({
      where: { userId: session.userId },
      include: {
        plan: true,
        paymentProofs: { orderBy: { uploadedAt: 'desc' } },
        provisionedService: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.plan.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
  ])

  const hasActiveOrder = orders.some((o) =>
    ['PENDING_PAYMENT', 'PAYMENT_SUBMITTED', 'APPROVED', 'PROVISIONING', 'ACTIVE'].includes(o.status)
  )

  return (
    <div className="space-y-6 slide-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Orders</h1>
          <p className="text-muted-foreground mt-1">Track your service orders and payments</p>
        </div>
        {!hasActiveOrder && <NewOrderModal plans={plans} />}
      </div>

      {orders.length === 0 ? (
        <div className="gradient-border rounded-2xl p-12 text-center">
          <p className="text-gray-400 mb-4">No orders yet</p>
          <NewOrderModal plans={plans} />
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} showUpload />
          ))}
        </div>
      )}
    </div>
  )
}
