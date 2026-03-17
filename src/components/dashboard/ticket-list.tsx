'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatDateTime } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { MessageSquare, ChevronDown, ChevronUp, Send } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import type { SupportTicket, SupportReply } from '@prisma/client'

type TicketWithReplies = SupportTicket & { replies: SupportReply[] }

export function TicketList({ tickets, currentUserId }: { tickets: TicketWithReplies[]; currentUserId: string }) {
  if (tickets.length === 0) {
    return (
      <div className="gradient-border rounded-2xl p-10 text-center">
        <MessageSquare className="w-8 h-8 text-gray-600 mx-auto mb-3" />
        <p className="text-gray-400">No support tickets yet</p>
        <p className="text-sm text-gray-600 mt-1">Open a ticket if you need help</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {tickets.map((ticket) => (
        <TicketItem key={ticket.id} ticket={ticket} currentUserId={currentUserId} />
      ))}
    </div>
  )
}

function TicketItem({ ticket, currentUserId }: { ticket: TicketWithReplies; currentUserId: string }) {
  const [expanded, setExpanded] = useState(false)
  const [reply, setReply] = useState('')
  const [sending, setSending] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const statusVariant = ticket.status === 'OPEN' ? 'warning' : ticket.status === 'REPLIED' ? 'info' : 'muted'

  const handleReply = async () => {
    if (!reply.trim()) return
    setSending(true)
    try {
      const res = await fetch(`/api/support/${ticket.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: reply }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setReply('')
      toast({ title: 'Reply sent', variant: 'success' })
      router.refresh()
    } catch (e: unknown) {
      toast({ title: 'Failed', description: e instanceof Error ? e.message : 'Try again', variant: 'destructive' })
    } finally {
      setSending(false)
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
            <p className="text-sm font-medium text-white truncate">{ticket.subject}</p>
            <p className="text-xs text-gray-500">{formatDateTime(ticket.updatedAt)} · {ticket.replies.length} message{ticket.replies.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 ml-3 shrink-0">
          <Badge variant={statusVariant}>{ticket.status}</Badge>
          {expanded ? <ChevronUp className="w-3.5 h-3.5 text-gray-500" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-500" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-white/5 p-4 space-y-3">
          {/* Messages */}
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {ticket.replies.map((r) => (
              <div
                key={r.id}
                className={cn('flex', r.authorId === currentUserId && !r.isAdmin ? 'justify-end' : 'justify-start')}
              >
                <div className={cn(
                  'max-w-xs px-3.5 py-2.5 rounded-xl text-sm',
                  r.isAdmin
                    ? 'bg-cyan-500/15 border border-cyan-500/20 text-cyan-100'
                    : 'bg-white/8 border border-white/10 text-gray-200'
                )}>
                  {r.isAdmin && <p className="text-[10px] text-cyan-400 font-semibold mb-1">NETZONE Support</p>}
                  <p>{r.message}</p>
                  <p className="text-[10px] text-gray-500 mt-1">{formatDateTime(r.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Reply box - only if ticket not closed */}
          {ticket.status !== 'CLOSED' && (
            <div className="flex gap-2 pt-1">
              <input
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Type a message..."
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleReply()}
                className="flex-1 px-3 py-2 text-sm bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/40 transition-colors"
              />
              <Button size="sm" onClick={handleReply} isLoading={sending} disabled={!reply.trim()}>
                <Send className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
