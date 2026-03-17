'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createTicketSchema, type CreateTicketInput } from '@/lib/validations'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { MessageSquarePlus } from 'lucide-react'

export function NewTicketModal() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateTicketInput>({
    resolver: zodResolver(createTicketSchema),
  })

  const onSubmit = async (data: CreateTicketInput) => {
    setLoading(true)
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error)
      toast({ title: 'Ticket opened', description: 'We\'ll respond as soon as possible.', variant: 'success' })
      reset()
      setOpen(false)
      router.refresh()
    } catch (e: unknown) {
      toast({ title: 'Failed', description: e instanceof Error ? e.message : 'Try again', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <MessageSquarePlus className="w-4 h-4" />
        New Ticket
      </Button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Open Support Ticket">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Subject</label>
            <input
              {...register('subject')}
              placeholder="Brief description of your issue"
              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/40 transition-colors"
            />
            {errors.subject && <p className="text-xs text-red-400 mt-1">{errors.subject.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Message</label>
            <textarea
              {...register('message')}
              rows={5}
              placeholder="Describe your issue in detail..."
              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/40 transition-colors resize-none"
            />
            {errors.message && <p className="text-xs text-red-400 mt-1">{errors.message.message}</p>}
          </div>
          <div className="flex gap-3 pt-1">
            <Button variant="ghost" type="button" onClick={() => setOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" isLoading={loading} className="flex-1">Submit Ticket</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
