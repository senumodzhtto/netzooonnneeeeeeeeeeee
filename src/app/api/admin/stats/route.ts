import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET() {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [
    totalUsers,
    activeOrders,
    pendingPayments,
    totalRevenue,
    recentOrders,
    ticketsOpen,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.order.count({ where: { status: 'ACTIVE' } }),
    prisma.order.count({ where: { status: 'PAYMENT_SUBMITTED' } }),
    prisma.order.aggregate({
      where: { status: { in: ['ACTIVE', 'APPROVED', 'PROVISIONING'] } },
      _sum: { amount: true },
    }),
    prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        plan: { select: { name: true } },
      },
    }),
    prisma.supportTicket.count({ where: { status: { in: ['OPEN', 'REPLIED'] } } }),
  ])

  return NextResponse.json({
    stats: {
      totalUsers,
      activeOrders,
      pendingPayments,
      totalRevenue: totalRevenue._sum.amount || 0,
      ticketsOpen,
    },
    recentOrders,
  })
}
