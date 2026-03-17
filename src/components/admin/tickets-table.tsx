'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatDateTime } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { MessageSquare, ChevronDown, ChevronUp, Send, X } from 'lucide-react'
import type { SupportTicket, SupportReply, User } from '@prisma/client'

type TicketRow = SupportTicket & {
  user: Pick<User, 'name' | 'email'>
  replies: SupportReply[]
}

export function AdminTicketsTable({ tickets }: { tickets: TicketRow[] }) {
  if (tickets.length === 0) {
    return (
      <div className="gradient-border rounded-xl p-10 text-center">
        <MessageSquare className="w-8 h-8 text-gray-600 mx-auto mb-3" />
        <p className="text-gray-400">No support tickets</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {tickets.map((t) => <AdminTicketRow key={t.id} ticket={t} />)}
    </div>
  )
}

function AdminTicketRow({ ticket }: { ticket: TicketRow }) {
  const [expanded, setExpanded] = useState(false)
  const [reply, setReply] = useState('')
  const [sending, setSending] = useState(false)
  const [closing, setClosing] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const statusVariant = ticket.status === 'OPEN'
    ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20'
    : ticket.status === 'REPLIED'
    ? 'text-blue-400 bg-blue-400/10 border-blue-400/20'
    : 'text-gray-500 bg-gray-500/10 border-gray-500/20'

  const handleReply = async () => {
    if (!reply.trim()) return
    setSending(true)
    try {
      const res = await fetch(`/api/support/${ticket.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: reply }),
      })
      if (!res.ok) throw new Error()
      setReply('')
      toast({ title: 'Reply sent', variant: 'success' })
      router.refresh()
    } catch {
      toast({ title: 'Failed to send', variant: 'destructive' })
    } finally {
      setSending(false)
    }
  }

  const handleClose = async () => {
    setClosing(true)
    try {
      await fetch(`/api/support/${ticket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CLOSED' }),
      })
      toast({ title: 'Ticket closed', variant: 'success' })
      router.refresh()
    } catch {
      toast({ title: 'Failed', variant: 'destructive' })
    } finally {
      setClosing(false)
    }
  }

  return (
    <div className="gradient-border rounded-xl overflow-hidden">
      <button
        className="w-full flex items-center justify-between p-4 text-left hover:bg-white/2 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3 min-w-0">
          <MessageSquare className="w-4 h-4 text-cyan-400 shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-medium text-white truncate">{ticket.subject}</p>
              <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border', statusVariant)}>
                {ticket.status}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              From <span className="text-gray-400">{ticket.user.name}</span> ({ticket.user.email}) · {formatDateTime(ticket.updatedAt)}
            </p>
          </div>
        </div>
        <div className="ml-3 shrink-0">
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-white/5 p-4 space-y-4">
          {/* Conversation */}
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {ticket.replies.map((r) => (
              <div key={r.id} className={cn('flex', r.isAdmin ? 'justify-end' : 'justify-start')}>
                <div className={cn(
                  'max-w-sm px-3.5 py-2.5 rounded-xl text-sm',
                  r.isAdmin
                    ? 'bg-cyan-500/15 border border-cyan-500/20 text-cyan-100'
                    : 'bg-white/8 border border-white/10 text-gray-200'
                )}>
                  {!r.isAdmin && <p className="text-[10px] text-gray-400 font-medium mb-1">{ticket.user.name}</p>}
                  {r.isAdmin && <p className="text-[10px] text-cyan-400 font-semibold mb-1">NETZONE Support (Admin)</p>}
                  <p>{r.message}</p>
                  <p className="text-[10px] text-gray-500 mt-1">{formatDateTime(r.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Reply box */}
          {ticket.status !== 'CLOSED' && (
            <div className="space-y-2">
              <div className="flex gap-2">
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Type your reply..."
                  rows={3}
                  className="flex-1 px-3 py-2 text-sm bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/40 transition-colors resize-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={handleReply} isLoading={sending} disabled={!reply.trim()}>
                  <Send className="w-3.5 h-3.5" />
                  Reply
                </Button>
                <Button variant="ghost" size="sm" onClick={handleClose} isLoading={closing}>
                  <X className="w-3.5 h-3.5" />
                  Close Ticket
                </Button>
              </div>
            </div>
          )}

          {ticket.status === 'CLOSED' && (
            <p className="text-xs text-gray-500 text-center py-2">This ticket is closed.</p>
          )}
        </div>
      )}
    </div>
  )
}
