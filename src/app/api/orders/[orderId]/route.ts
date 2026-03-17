import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { orderId } = await params

  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      // Customers can only see their own; admins can see all
      ...(session.role !== 'ADMIN' ? { userId: session.userId } : {}),
    },
    include: {
      plan: true,
      paymentProofs: { orderBy: { uploadedAt: 'desc' } },
      provisionedService: true,
    },
  })

  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

  return NextResponse.json({ order })
}
