import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { runProvisioningPipeline } from '@/lib/threexui'
import { sendPaymentApprovedEmail, sendPaymentRejectedEmail } from '@/lib/email'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { orderId } = await params

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: { select: { id: true, name: true, email: true } },
      plan: true,
      paymentProofs: { orderBy: { uploadedAt: 'desc' } },
      provisionedService: true,
      auditLogs: { orderBy: { createdAt: 'desc' }, take: 10 },
    },
  })

  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  return NextResponse.json({ order })
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { orderId } = await params
  const body = await req.json()
  const { action, reason } = body

  const order = await prisma.order.findUnique({ where: { id: orderId } })
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

  if (action === 'approve') {
    if (order.status !== 'PAYMENT_SUBMITTED') {
      return NextResponse.json({ error: 'Order is not in PAYMENT_SUBMITTED state' }, { status: 400 })
    }

    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'APPROVED' },
    })

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        orderId,
        action: 'PAYMENT_APPROVED',
        details: { approvedBy: session.email },
      },
    })

    // Fire provisioning pipeline (non-blocking)
    runProvisioningPipeline(orderId).catch((err) => {
      console.error('Provisioning pipeline error:', err)
    })

    // Send email notification (non-blocking)
    const orderForEmail = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true, plan: true },
    })
    if (orderForEmail) {
      sendPaymentApprovedEmail(
        orderForEmail.user.email,
        orderForEmail.user.name,
        orderForEmail.plan.name
      ).catch(() => {})
    }

    return NextResponse.json({ success: true, message: 'Payment approved. Provisioning started.' })
  }

  if (action === 'reject') {
    if (!reason || reason.trim().length < 5) {
      return NextResponse.json({ error: 'Rejection reason required (min 5 chars)' }, { status: 400 })
    }

    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'REJECTED', rejectionReason: reason.trim() },
    })

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        orderId,
        action: 'PAYMENT_REJECTED',
        details: { reason: reason.trim(), rejectedBy: session.email },
      },
    })

    // Send email notification (non-blocking)
    const orderForEmail = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true },
    })
    if (orderForEmail) {
      sendPaymentRejectedEmail(
        orderForEmail.user.email,
        orderForEmail.user.name,
        reason.trim()
      ).catch(() => {})
    }

    return NextResponse.json({ success: true, message: 'Order rejected.' })
  }

  if (action === 'reprovision') {
    if (!['ACTIVE', 'FAILED', 'APPROVED'].includes(order.status)) {
      return NextResponse.json({ error: 'Cannot reprovision in current status' }, { status: 400 })
    }

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        orderId,
        action: 'REPROVISION_TRIGGERED',
        details: { triggeredBy: session.email },
      },
    })

    runProvisioningPipeline(orderId).catch((err) => {
      console.error('Reprovision pipeline error:', err)
    })

    return NextResponse.json({ success: true, message: 'Reprovisioning started.' })
  }

  if (action === 'suspend') {
    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'SUSPENDED' },
    })
    if (order.status === 'ACTIVE') {
      await prisma.provisionedService.updateMany({
        where: { orderId },
        data: { status: 'SUSPENDED' },
      })
    }
    await prisma.auditLog.create({
      data: { userId: session.userId, orderId, action: 'SERVICE_SUSPENDED', details: { by: session.email } },
    })
    return NextResponse.json({ success: true })
  }

  if (action === 'expire') {
    await prisma.order.update({ where: { id: orderId }, data: { status: 'EXPIRED' } })
    await prisma.provisionedService.updateMany({
      where: { orderId },
      data: { status: 'EXPIRED' },
    })
    await prisma.auditLog.create({
      data: { userId: session.userId, orderId, action: 'SERVICE_EXPIRED', details: { by: session.email } },
    })
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
