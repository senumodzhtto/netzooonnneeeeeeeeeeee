import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { createOrderSchema } from '@/lib/validations'

// GET /api/orders - list current user's orders
export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const orders = await prisma.order.findMany({
    where: { userId: session.userId },
    include: {
      plan: true,
      paymentProofs: { orderBy: { uploadedAt: 'desc' } },
      provisionedService: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ orders })
}

// POST /api/orders - create new order
export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const parsed = createOrderSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 })
    }

    const plan = await prisma.plan.findUnique({ where: { id: parsed.data.planId, isActive: true } })
    if (!plan) return NextResponse.json({ error: 'Plan not found or inactive' }, { status: 404 })

    // Check for existing active/pending order
    const existing = await prisma.order.findFirst({
      where: {
        userId: session.userId,
        status: { in: ['PENDING_PAYMENT', 'PAYMENT_SUBMITTED', 'APPROVED', 'PROVISIONING', 'ACTIVE'] },
      },
    })
    if (existing) {
      return NextResponse.json(
        { error: 'You already have an active order. Complete or cancel it first.' },
        { status: 409 }
      )
    }

    const order = await prisma.order.create({
      data: {
        userId: session.userId,
        planId: plan.id,
        amount: plan.price,
        status: 'PENDING_PAYMENT',
      },
      include: { plan: true },
    })

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        orderId: order.id,
        action: 'ORDER_CREATED',
        details: { planName: plan.name, amount: plan.price },
      },
    })

    return NextResponse.json({ order }, { status: 201 })
  } catch (error) {
    console.error('Create order error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
