import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { TicketList } from '@/components/dashboard/ticket-list'
import { NewTicketModal } from '@/components/dashboard/new-ticket-modal'

export default async function SupportPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const tickets = await prisma.supportTicket.findMany({
    where: { userId: session.userId },
    include: {
      replies: { orderBy: { createdAt: 'asc' } },
    },
    orderBy: { updatedAt: 'desc' },
  })

  return (
    <div className="space-y-6 slide-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Support</h1>
          <p className="text-muted-foreground mt-1">Get help from the NETZONE team</p>
        </div>
        <NewTicketModal />
      </div>

      <TicketList tickets={tickets} currentUserId={session.userId} />
    </div>
  )
}
