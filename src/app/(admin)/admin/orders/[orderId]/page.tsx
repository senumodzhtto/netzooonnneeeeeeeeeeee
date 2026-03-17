import { redirect, notFound } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { AdminOrderDetail } from '@/components/admin/order-detail'

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>
}) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') redirect('/login')

  const { orderId } = await params

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: { select: { id: true, name: true, email: true, createdAt: true } },
      plan: true,
      paymentProofs: { orderBy: { uploadedAt: 'desc' } },
      provisionedService: true,
      auditLogs: { orderBy: { createdAt: 'desc' }, take: 20 },
    },
  })

  if (!order) notFound()

  return (
    <div className="slide-in">
      <AdminOrderDetail order={order} />
    </div>
  )
}
