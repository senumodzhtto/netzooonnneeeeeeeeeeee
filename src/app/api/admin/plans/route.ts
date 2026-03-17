import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

// GET /api/admin/plans - all plans including inactive (admin only)
export async function GET() {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const plans = await prisma.plan.findMany({
    orderBy: { sortOrder: 'asc' },
    include: {
      _count: { select: { orders: true } },
    },
  })

  return NextResponse.json({ plans })
}
