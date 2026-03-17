'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Send, X, MessageSquare } from 'lucide-react'
import { formatDateTime, cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import type { SupportTicket, SupportReply, User } from '@prisma/client'

type TicketFull = SupportTicket & {
  user: Pick<User, 'id' | 'name' | 'email'>
  replies: SupportReply[]
}

export function AdminTicketDetail({ ticket }: { ticket: TicketFull }) {
  const [reply, setReply] = useState('')
  const [sending, setSending] = useState(false)
  const [closing, setClosing] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const statusColor =
    ticket.status === 'OPEN'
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
      toast({ title: 'Failed to send reply', variant: 'destructive' })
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
    <div className="space-y-6">
      <Link
        href="/admin/tickets"
        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Tickets
      </Link>

      {/* Header */}
      <div className="gradient-border rounded-xl p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-3">
            <MessageSquare className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0" />
            <div>
              <h1 className="text-lg font-bold text-white">{ticket.subject}</h1>
              <p className="text-sm text-gray-400 mt-0.5">
                From <span className="text-white">{ticket.user.name}</span> ({ticket.user.email})
              </p>
              <p className="text-xs text-gray-600 mt-0.5">Opened {formatDateTime(ticket.createdAt)}</p>
            </div>
          </div>
          <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border', statusColor)}>
            {ticket.status}
          </span>
        </div>
      </div>

      {/* Conversation */}
      <div className="gradient-border rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-white mb-2">Conversation</h2>
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {ticket.replies.map((r) => (
            <div key={r.id} className={cn('flex', r.isAdmin ? 'justify-end' : 'justify-start')}>
              <div
                className={cn(
                  'max-w-md px-4 py-3 rounded-2xl text-sm',
                  r.isAdmin
                    ? 'bg-cyan-500/15 border border-cyan-500/20 text-cyan-50'
                    : 'bg-white/5 border border-white/10 text-gray-200'
                )}
              >
                {r.isAdmin ? (
                  <p className="text-[10px] text-cyan-400 font-bold mb-1 uppercase tracking-wide">
                    NETZONE Support (Admin)
                  </p>
                ) : (
                  <p className="text-[10px] text-gray-400 font-medium mb-1">{ticket.user.name}</p>
                )}
                <p className="leading-relaxed">{r.message}</p>
                <p className="text-[10px] text-gray-500 mt-2">{formatDateTime(r.createdAt)}</p>
              </div>
            </div>
          ))}
          {ticket.replies.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">No messages yet</p>
          )}
        </div>

        {/* Reply box */}
        {ticket.status !== 'CLOSED' ? (
          <div className="space-y-3 border-t border-white/5 pt-4">
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Type your reply to the customer..."
              rows={4}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/40 transition-colors resize-none"
            />
            <div className="flex gap-3">
              <Button
                onClick={handleReply}
                isLoading={sending}
                disabled={!reply.trim()}
                className="flex-1"
              >
                <Send className="w-3.5 h-3.5" />
                Send Reply
              </Button>
              <Button variant="ghost" onClick={handleClose} isLoading={closing}>
                <X className="w-3.5 h-3.5" />
                Close Ticket
              </Button>
            </div>
          </div>
        ) : (
          <div className="border-t border-white/5 pt-4">
            <p className="text-sm text-gray-500 text-center">This ticket is closed.</p>
          </div>
        )}
      </div>
    </div>
  )
}
