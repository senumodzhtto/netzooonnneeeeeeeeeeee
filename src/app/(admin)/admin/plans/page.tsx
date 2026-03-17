import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { AdminPlansManager } from '@/components/admin/plans-manager'

export default async function AdminPlansPage() {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') redirect('/login')

  const plans = await prisma.plan.findMany({ orderBy: { sortOrder: 'asc' } })

  return (
    <div className="space-y-6 slide-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Plans</h1>
        <p className="text-muted-foreground mt-1">Manage service packages</p>
      </div>
      <AdminPlansManager plans={plans} />
    </div>
  )
}
