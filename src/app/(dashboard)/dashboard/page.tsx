import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { OrderCard } from '@/components/dashboard/order-card'
import { StatsBar } from '@/components/dashboard/stats-bar'
import { EmptyState } from '@/components/dashboard/empty-state'
import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const [orders, plans] = await Promise.all([
    prisma.order.findMany({
      where: { userId: session.userId },
      include: {
        plan: true,
        paymentProofs: { orderBy: { uploadedAt: 'desc' }, take: 1 },
        provisionedService: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.plan.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
  ])

  const activeOrder = orders.find((o) => o.status === 'ACTIVE')
  const pendingOrder = orders.find((o) =>
    ['PENDING_PAYMENT', 'PAYMENT_SUBMITTED', 'APPROVED', 'PROVISIONING'].includes(o.status)
  )

  return (
    <div className="space-y-6 slide-in">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          Welcome back, <span className="text-cyan-400">{session.name}</span>
        </h1>
        <p className="text-muted-foreground mt-1">Manage your NETZONE services</p>
      </div>

      {/* Stats */}
      <StatsBar orders={orders} />

      {/* Active Service */}
      {activeOrder && (
        <div>
          <h2 className="text-lg font-semibold text-white mb-3">Active Service</h2>
          <OrderCard order={activeOrder} />
        </div>
      )}

      {/* Pending Order */}
      {pendingOrder && !activeOrder && (
        <div>
          <h2 className="text-lg font-semibold text-white mb-3">Current Order</h2>
          <OrderCard order={pendingOrder} />
        </div>
      )}

      {/* No orders CTA */}
      {!activeOrder && !pendingOrder && (
        <EmptyState
          title="No active service"
          description="Choose a plan to get started with NETZONE VPN."
          action={
            <Link
              href="/orders"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold rounded-xl transition-all glow-cyan-sm"
            >
              <ShoppingCart className="w-4 h-4" />
              Browse Plans
            </Link>
          }
        />
      )}

      {/* Recent Orders */}
      {orders.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-white">Recent Orders</h2>
            <Link href="/orders" className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors">
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {orders.slice(0, 3).map((order) => (
              <OrderCard key={order.id} order={order} compact />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
