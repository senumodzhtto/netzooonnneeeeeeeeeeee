import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { AdminOrdersTable } from '@/components/admin/orders-table'

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>
}) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') redirect('/login')

  const { status, page: pageStr } = await searchParams
  const page = parseInt(pageStr || '1')
  const limit = 20

  const where = status ? { status: status as never } : {}

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        plan: true,
        paymentProofs: { orderBy: { uploadedAt: 'desc' }, take: 1 },
        provisionedService: true,
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where }),
  ])

  return (
    <div className="space-y-6 slide-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Orders</h1>
        <p className="text-muted-foreground mt-1">Manage all customer orders</p>
      </div>
      <AdminOrdersTable orders={orders} total={total} page={page} limit={limit} currentStatus={status} />
    </div>
  )
}
