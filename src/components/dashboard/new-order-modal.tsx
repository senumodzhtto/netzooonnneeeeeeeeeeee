'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency } from '@/lib/utils'
import { ShoppingCart, Check, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Plan } from '@prisma/client'

export function NewOrderModal({ plans }: { plans: Plan[] }) {
  const [open, setOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const handleCreate = async () => {
    if (!selectedPlan) return
    setLoading(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: selectedPlan }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast({ title: 'Order created!', description: 'Upload your payment proof to continue.', variant: 'success' })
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
        <ShoppingCart className="w-4 h-4" />
        New Order
      </Button>

      <Modal isOpen={open} onClose={() => setOpen(false)} title="Choose a Plan" size="lg">
        <div className="space-y-4">
          <div className="grid gap-3">
            {plans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className={cn(
                  'w-full text-left p-4 rounded-xl border transition-all duration-200',
                  selectedPlan === plan.id
                    ? 'border-cyan-500/60 bg-cyan-500/10'
                    : 'border-white/10 bg-white/3 hover:border-white/20 hover:bg-white/5'
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center',
                      selectedPlan === plan.id ? 'bg-cyan-500/20 text-cyan-400' : 'bg-white/5 text-gray-400'
                    )}>
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">{plan.name}</p>
                      <p className="text-xs text-gray-500">{plan.trafficGB} GB · {plan.durationDays} days · {plan.connectionLimit} connection{plan.connectionLimit > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-cyan-400">{formatCurrency(plan.price)}</span>
                    {selectedPlan === plan.id && <Check className="w-4 h-4 text-cyan-400" />}
                  </div>
                </div>
                {plan.description && (
                  <p className="text-xs text-gray-500 mt-2 ml-11">{plan.description}</p>
                )}
              </button>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)} className="flex-1">Cancel</Button>
            <Button
              onClick={handleCreate}
              disabled={!selectedPlan}
              isLoading={loading}
              className="flex-1"
            >
              Create Order
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
