'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  CheckCircle, XCircle, RefreshCw, PauseCircle, Clock,
  User, Package, CreditCard, Server, FileText, ArrowLeft, Copy, ExternalLink
} from 'lucide-react'
import { formatCurrency, formatDateTime, getOrderStatusColor, getOrderStatusLabel, cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { useToast } from '@/hooks/use-toast'
import type { Order, Plan, User as PrismaUser, PaymentProof, ProvisionedService, AuditLog } from '@prisma/client'

type OrderFull = Order & {
  user: Pick<PrismaUser, 'id' | 'name' | 'email' | 'createdAt'>
  plan: Plan
  paymentProofs: PaymentProof[]
  provisionedService: ProvisionedService | null
  auditLogs: AuditLog[]
}

export function AdminOrderDetail({ order: initialOrder }: { order: OrderFull }) {
  const [order, setOrder] = useState(initialOrder)
  const [rejectModal, setRejectModal] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [loading, setLoading] = useState<string | null>(null)
  const { toast } = useToast()
  const router = useRouter()

  const doAction = async (action: string, extra?: Record<string, unknown>) => {
    setLoading(action)
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast({ title: 'Success', description: data.message || 'Action completed', variant: 'success' })
      router.refresh()
      // Re-fetch order
      const r2 = await fetch(`/api/admin/orders/${order.id}`)
      const d2 = await r2.json()
      if (d2.order) setOrder(d2.order)
    } catch (e: unknown) {
      toast({ title: 'Error', description: e instanceof Error ? e.message : 'Action failed', variant: 'destructive' })
    } finally {
      setLoading(null)
    }
  }

  const handleReject = async () => {
    if (rejectReason.trim().length < 5) {
      toast({ title: 'Reason too short', description: 'Provide at least 5 characters', variant: 'destructive' })
      return
    }
    await doAction('reject', { reason: rejectReason })
    setRejectModal(false)
    setRejectReason('')
  }

  const service = order.provisionedService

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Back */}
      <Link href="/admin/orders" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Orders
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Order #{order.id.slice(-8).toUpperCase()}</h1>
          <p className="text-gray-400 text-sm mt-1">{formatDateTime(order.createdAt)}</p>
        </div>
        <span className={cn('inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border', getOrderStatusColor(order.status))}>
          {getOrderStatusLabel(order.status)}
        </span>
      </div>

      {/* Action buttons */}
      <div className="gradient-border rounded-xl p-4 flex flex-wrap gap-3">
        <p className="text-sm font-medium text-gray-300 w-full mb-1">Actions</p>
        {order.status === 'PAYMENT_SUBMITTED' && (
          <>
            <Button
              variant="primary"
              size="sm"
              isLoading={loading === 'approve'}
              onClick={() => doAction('approve')}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              Approve Payment
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setRejectModal(true)}
            >
              <XCircle className="w-3.5 h-3.5" />
              Reject Payment
            </Button>
          </>
        )}
        {['ACTIVE', 'FAILED', 'APPROVED'].includes(order.status) && (
          <Button
            variant="secondary"
            size="sm"
            isLoading={loading === 'reprovision'}
            onClick={() => doAction('reprovision')}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reprovision
          </Button>
        )}
        {order.status === 'ACTIVE' && (
          <Button
            variant="danger"
            size="sm"
            isLoading={loading === 'suspend'}
            onClick={() => doAction('suspend')}
          >
            <PauseCircle className="w-3.5 h-3.5" />
            Suspend
          </Button>
        )}
        {['ACTIVE', 'SUSPENDED'].includes(order.status) && (
          <Button
            variant="ghost"
            size="sm"
            isLoading={loading === 'expire'}
            onClick={() => doAction('expire')}
          >
            <Clock className="w-3.5 h-3.5" />
            Mark Expired
          </Button>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Customer */}
        <div className="gradient-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-4 h-4 text-cyan-400" />
            <h3 className="font-semibold text-white text-sm">Customer</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Name</span>
              <span className="text-white">{order.user.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Email</span>
              <span className="text-white">{order.user.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Member since</span>
              <span className="text-white">{formatDateTime(order.user.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Plan */}
        <div className="gradient-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Package className="w-4 h-4 text-cyan-400" />
            <h3 className="font-semibold text-white text-sm">Plan Details</h3>
          </div>
          <div className="space-y-2 text-sm">
            {[
              ['Plan', order.plan.name],
              ['Price', formatCurrency(order.amount)],
              ['Duration', `${order.plan.durationDays} days`],
              ['Traffic', `${order.plan.trafficGB} GB`],
              ['Connections', order.plan.connectionLimit.toString()],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between">
                <span className="text-gray-500">{label}</span>
                <span className="text-white">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Payment proofs */}
        <div className="gradient-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="w-4 h-4 text-cyan-400" />
            <h3 className="font-semibold text-white text-sm">Payment Proofs ({order.paymentProofs.length})</h3>
          </div>
          {order.paymentProofs.length === 0 ? (
            <p className="text-sm text-gray-500">No payment proof uploaded yet</p>
          ) : (
            <div className="space-y-2">
              {order.paymentProofs.map((proof, i) => (
                <div key={proof.id} className="flex items-center justify-between p-2.5 rounded-lg bg-white/3 border border-white/5">
                  <div className="text-xs text-gray-300">
                    <p className="font-medium">{proof.fileName}</p>
                    <p className="text-gray-500">{formatDateTime(proof.uploadedAt)}</p>
                  </div>
                  <a
                    href={proof.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    View
                  </a>
                </div>
              ))}
            </div>
          )}
          {order.rejectionReason && (
            <div className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
              <p className="text-xs text-red-400 font-medium">Rejection reason:</p>
              <p className="text-xs text-red-300/70 mt-0.5">{order.rejectionReason}</p>
            </div>
          )}
        </div>

        {/* Provisioned service */}
        <div className="gradient-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Server className="w-4 h-4 text-cyan-400" />
            <h3 className="font-semibold text-white text-sm">Provisioned Service</h3>
          </div>
          {!service ? (
            <p className="text-sm text-gray-500">Not provisioned yet</p>
          ) : (
            <div className="space-y-2 text-sm">
              {[
                ['Status', service.status],
                ['Client Email', service.clientEmail || '—'],
                ['UUID', service.clientUuid ? service.clientUuid.slice(0, 18) + '...' : '—'],
                ['Server', service.serverName || '—'],
                ['Traffic', service.trafficQuotaGB ? `${service.trafficQuotaGB} GB` : '—'],
                ['Expires', service.expiryTimestamp ? formatDateTime(service.expiryTimestamp) : '—'],
              ].map(([label, value]) => (
                <div key={label as string} className="flex justify-between gap-4">
                  <span className="text-gray-500 shrink-0">{label as string}</span>
                  <span className="text-white text-right truncate">{value as string}</span>
                </div>
              ))}
              {service.connectionUri && (
                <div className="mt-2">
                  <p className="text-xs text-gray-500 mb-1">Connection URI</p>
                  <div className="flex items-start gap-2 p-2 rounded-lg bg-black/40 border border-white/5">
                    <code className="text-xs text-cyan-400 font-mono break-all flex-1">{service.connectionUri.slice(0, 60)}...</code>
                    <button
                      onClick={() => navigator.clipboard.writeText(service.connectionUri!)}
                      className="text-gray-500 hover:text-cyan-400 transition-colors shrink-0"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Audit Log */}
      <div className="gradient-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-4 h-4 text-cyan-400" />
          <h3 className="font-semibold text-white text-sm">Audit Log</h3>
        </div>
        {order.auditLogs.length === 0 ? (
          <p className="text-sm text-gray-500">No activity recorded</p>
        ) : (
          <div className="space-y-2">
            {order.auditLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-3 py-2 border-b border-white/3 last:border-0">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400/50 mt-1.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-white">{log.action}</p>
                  {log.details && (
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{JSON.stringify(log.details)}</p>
                  )}
                </div>
                <p className="text-xs text-gray-600 shrink-0">{formatDateTime(log.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reject modal */}
      <Modal isOpen={rejectModal} onClose={() => setRejectModal(false)} title="Reject Payment">
        <div className="space-y-4">
          <p className="text-sm text-gray-400">Provide a clear reason so the customer knows what to fix.</p>
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            rows={4}
            placeholder="e.g. Payment amount does not match. Please upload a receipt showing the correct amount of $12.99."
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-red-500/40 transition-colors resize-none"
          />
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setRejectModal(false)} className="flex-1">Cancel</Button>
            <Button variant="danger" onClick={handleReject} isLoading={loading === 'reject'} className="flex-1">
              Reject Order
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
