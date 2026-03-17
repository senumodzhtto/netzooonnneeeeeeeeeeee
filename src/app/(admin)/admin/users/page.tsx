import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { AdminUsersTable } from '@/components/admin/users-table'

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') redirect('/login')

  const { page: pageStr } = await searchParams
  const page = parseInt(pageStr || '1')
  const limit = 20

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
  ])

  return (
    <div className="space-y-6 slide-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Users</h1>
        <p className="text-muted-foreground mt-1">Manage customer accounts</p>
      </div>
      <AdminUsersTable users={users} total={total} page={page} limit={limit} />
    </div>
  )
}
