'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createPlanSchema, type CreatePlanInput } from '@/lib/validations'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency } from '@/lib/utils'
import { Plus, Pencil, Trash2, Zap, ToggleLeft, ToggleRight } from 'lucide-react'
import type { Plan } from '@prisma/client'

export function AdminPlansManager({ plans: initialPlans }: { plans: Plan[] }) {
  const [plans, setPlans] = useState(initialPlans)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null)
  const [loading, setLoading] = useState<string | null>(null)
  const { toast } = useToast()
  const router = useRouter()

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<CreatePlanInput>({
    resolver: zodResolver(createPlanSchema),
    defaultValues: { connectionLimit: 1, isActive: true, sortOrder: 0 },
  })

  const openCreate = () => {
    setEditingPlan(null)
    reset({ connectionLimit: 1, isActive: true, sortOrder: plans.length })
    setModalOpen(true)
  }

  const openEdit = (plan: Plan) => {
    setEditingPlan(plan)
    reset({
      name: plan.name,
      description: plan.description || '',
      price: plan.price,
      durationDays: plan.durationDays,
      trafficGB: plan.trafficGB,
      connectionLimit: plan.connectionLimit,
      isActive: plan.isActive,
      sortOrder: plan.sortOrder,
    })
    setModalOpen(true)
  }

  const onSubmit = async (data: CreatePlanInput) => {
    setLoading('save')
    try {
      const url = editingPlan ? `/api/plans/${editingPlan.id}` : '/api/plans'
      const method = editingPlan ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error)
      toast({ title: editingPlan ? 'Plan updated' : 'Plan created', variant: 'success' })
      setModalOpen(false)
      router.refresh()
    } catch (e: unknown) {
      toast({ title: 'Failed', description: e instanceof Error ? e.message : 'Try again', variant: 'destructive' })
    } finally {
      setLoading(null)
    }
  }

  const toggleActive = async (plan: Plan) => {
    setLoading(plan.id)
    try {
      const res = await fetch(`/api/plans/${plan.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !plan.isActive }),
      })
      if (!res.ok) throw new Error()
      toast({ title: `Plan ${plan.isActive ? 'deactivated' : 'activated'}`, variant: 'success' })
      router.refresh()
    } catch {
      toast({ title: 'Failed', variant: 'destructive' })
    } finally {
      setLoading(null)
    }
  }

  const deletePlan = async (plan: Plan) => {
    if (!confirm(`Deactivate "${plan.name}"? It won't be available for new orders.`)) return
    setLoading('delete-' + plan.id)
    try {
      await fetch(`/api/plans/${plan.id}`, { method: 'DELETE' })
      toast({ title: 'Plan deactivated', variant: 'success' })
      router.refresh()
    } catch {
      toast({ title: 'Failed', variant: 'destructive' })
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          New Plan
        </Button>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div key={plan.id} className="gradient-border rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{plan.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${plan.isActive ? 'text-green-400 bg-green-400/10 border-green-400/20' : 'text-gray-500 bg-gray-500/10 border-gray-500/20'}`}>
                    {plan.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              <p className="text-xl font-bold text-cyan-400">{formatCurrency(plan.price)}</p>
            </div>

            {plan.description && <p className="text-xs text-gray-500">{plan.description}</p>}

            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                ['Duration', `${plan.durationDays} days`],
                ['Traffic', `${plan.trafficGB} GB`],
                ['Connections', plan.connectionLimit.toString()],
                ['Sort order', plan.sortOrder.toString()],
              ].map(([label, value]) => (
                <div key={label} className="bg-white/3 rounded-lg p-2">
                  <p className="text-gray-500">{label}</p>
                  <p className="text-white font-medium mt-0.5">{value}</p>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-1">
              <Button variant="secondary" size="sm" onClick={() => openEdit(plan)} className="flex-1">
                <Pencil className="w-3 h-3" />
                Edit
              </Button>
              <Button
                variant={plan.isActive ? 'ghost' : 'outline'}
                size="sm"
                isLoading={loading === plan.id}
                onClick={() => toggleActive(plan)}
              >
                {plan.isActive ? <ToggleRight className="w-3.5 h-3.5 text-green-400" /> : <ToggleLeft className="w-3.5 h-3.5" />}
              </Button>
              <Button
                variant="danger"
                size="sm"
                isLoading={loading === 'delete-' + plan.id}
                onClick={() => deletePlan(plan)}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </div>
        ))}

        {plans.length === 0 && (
          <div className="col-span-3 gradient-border rounded-xl p-10 text-center">
            <p className="text-gray-500">No plans yet. Create your first plan.</p>
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingPlan ? 'Edit Plan' : 'Create New Plan'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Plan Name</label>
              <input {...register('name')} placeholder="e.g. Pro" className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/40 transition-colors" />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Description</label>
              <input {...register('description')} placeholder="Optional description" className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/40 transition-colors" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Price (USD)</label>
              <input {...register('price', { valueAsNumber: true })} type="number" step="0.01" min="0" placeholder="9.99" className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/40 transition-colors" />
              {errors.price && <p className="text-xs text-red-400 mt-1">{errors.price.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Duration (days)</label>
              <input {...register('durationDays', { valueAsNumber: true })} type="number" min="1" placeholder="30" className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/40 transition-colors" />
              {errors.durationDays && <p className="text-xs text-red-400 mt-1">{errors.durationDays.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Traffic (GB)</label>
              <input {...register('trafficGB', { valueAsNumber: true })} type="number" min="1" placeholder="100" className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/40 transition-colors" />
              {errors.trafficGB && <p className="text-xs text-red-400 mt-1">{errors.trafficGB.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Connections</label>
              <input {...register('connectionLimit', { valueAsNumber: true })} type="number" min="1" placeholder="1" className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/40 transition-colors" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Sort Order</label>
              <input {...register('sortOrder', { valueAsNumber: true })} type="number" placeholder="0" className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/40 transition-colors" />
            </div>
            <div className="flex items-center gap-3">
              <input {...register('isActive')} type="checkbox" id="isActive" className="w-4 h-4 rounded border-white/20 bg-white/5 text-cyan-500" />
              <label htmlFor="isActive" className="text-sm text-gray-300">Active (visible to customers)</label>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" isLoading={loading === 'save'} className="flex-1">
              {editingPlan ? 'Update Plan' : 'Create Plan'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
