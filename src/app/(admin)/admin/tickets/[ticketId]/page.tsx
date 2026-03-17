import { redirect, notFound } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { AdminTicketDetail } from '@/components/admin/ticket-detail'

export default async function AdminTicketDetailPage({
  params,
}: {
  params: Promise<{ ticketId: string }>
}) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') redirect('/login')

  const { ticketId } = await params

  const ticket = await prisma.supportTicket.findUnique({
    where: { id: ticketId },
    include: {
      user: { select: { id: true, name: true, email: true } },
      replies: { orderBy: { createdAt: 'asc' } },
    },
  })

  if (!ticket) notFound()

  return (
    <div className="slide-in max-w-3xl">
      <AdminTicketDetail ticket={ticket} />
    </div>
  )
}
