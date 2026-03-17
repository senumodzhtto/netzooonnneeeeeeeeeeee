import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { createTicketSchema } from '@/lib/validations'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const where = session.role === 'ADMIN' ? {} : { userId: session.userId }

  const tickets = await prisma.supportTicket.findMany({
    where,
    include: {
      user: { select: { name: true, email: true } },
      replies: { orderBy: { createdAt: 'asc' } },
    },
    orderBy: { updatedAt: 'desc' },
  })

  return NextResponse.json({ tickets })
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = createTicketSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 })
  }

  const ticket = await prisma.supportTicket.create({
    data: {
      userId: session.userId,
      subject: parsed.data.subject,
      replies: {
        create: {
          authorId: session.userId,
          isAdmin: false,
          message: parsed.data.message,
        },
      },
    },
    include: { replies: true },
  })

  return NextResponse.json({ ticket }, { status: 201 })
}
