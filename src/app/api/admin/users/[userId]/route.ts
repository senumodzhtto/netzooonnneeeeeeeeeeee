import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { userId } = await params
  const { action } = await req.json()

  if (action === 'suspend') {
    await prisma.user.update({ where: { id: userId }, data: { isActive: false } })
    await prisma.auditLog.create({
      data: { userId: session.userId, action: 'USER_SUSPENDED', details: { targetUserId: userId } },
    })
    return NextResponse.json({ success: true })
  }

  if (action === 'activate') {
    await prisma.user.update({ where: { id: userId }, data: { isActive: true } })
    await prisma.auditLog.create({
      data: { userId: session.userId, action: 'USER_ACTIVATED', details: { targetUserId: userId } },
    })
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
