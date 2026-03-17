import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { runProvisioningPipeline } from '@/lib/threexui'

/**
 * POST /api/admin/provision
 * Body: { orderId: string }
 *
 * Manually triggers the provisioning pipeline for any approved/active/failed order.
 * Useful for retrying after 3x-ui was temporarily down.
 */
export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { orderId } = await req.json()
  if (!orderId) {
    return NextResponse.json({ error: 'orderId required' }, { status: 400 })
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } })
  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  }

  const allowedStatuses = ['APPROVED', 'ACTIVE', 'FAILED', 'PROVISIONING']
  if (!allowedStatuses.includes(order.status)) {
    return NextResponse.json(
      { error: `Cannot provision order in status: ${order.status}` },
      { status: 400 }
    )
  }

  await prisma.auditLog.create({
    data: {
      userId: session.userId,
      orderId,
      action: 'MANUAL_PROVISION_TRIGGERED',
      details: { triggeredBy: session.email },
    },
  })

  // Run pipeline asynchronously — respond immediately
  runProvisioningPipeline(orderId).catch((err) => {
    console.error('[ManualProvision] pipeline error:', err)
  })

  return NextResponse.json({
    success: true,
    message: 'Provisioning pipeline started. Check order status in a few seconds.',
  })
}
