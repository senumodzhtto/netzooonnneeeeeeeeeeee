import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { AdminTicketsTable } from '@/components/admin/tickets-table'

export default async function AdminTicketsPage() {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') redirect('/login')

  const tickets = await prisma.supportTicket.findMany({
    include: {
      user: { select: { name: true, email: true } },
      replies: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
    orderBy: { updatedAt: 'desc' },
  })

  return (
    <div className="space-y-6 slide-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Support Tickets</h1>
        <p className="text-muted-foreground mt-1">Manage customer support requests</p>
      </div>
      <AdminTicketsTable tickets={tickets} />
    </div>
  )
}
