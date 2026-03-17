import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { AdminStatsGrid } from '@/components/admin/stats-grid'
import { AdminRecentOrders } from '@/components/admin/recent-orders'
import { formatCurrency } from '@/lib/utils'

export default async function AdminPage() {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') redirect('/login')

  const [
    totalUsers,
    activeOrders,
    pendingPayments,
    totalRevenue,
    recentOrders,
    ticketsOpen,
    failedOrders,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.order.count({ where: { status: 'ACTIVE' } }),
    prisma.order.count({ where: { status: 'PAYMENT_SUBMITTED' } }),
    prisma.order.aggregate({
      where: { status: { in: ['ACTIVE', 'APPROVED', 'PROVISIONING'] } },
      _sum: { amount: true },
    }),
    prisma.order.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        plan: { select: { name: true } },
        paymentProofs: { orderBy: { uploadedAt: 'desc' }, take: 1 },
      },
    }),
    prisma.supportTicket.count({ where: { status: { in: ['OPEN', 'REPLIED'] } } }),
    prisma.order.count({ where: { status: 'FAILED' } }),
  ])

  const stats = {
    totalUsers,
    activeOrders,
    pendingPayments,
    totalRevenue: totalRevenue._sum.amount || 0,
    ticketsOpen,
    failedOrders,
  }

  return (
    <div className="space-y-6 slide-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">NETZONE control panel</p>
      </div>

      <AdminStatsGrid stats={stats} />

      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Recent Orders</h2>
        <AdminRecentOrders orders={recentOrders} />
      </div>
    </div>
  )
}
