'use client'

import { useState, useRef } from 'react'
import {
  Copy, CheckCheck, Upload, AlertCircle, Clock, CheckCircle,
  XCircle, Zap, Server, Calendar, Activity, ChevronDown, ChevronUp, RefreshCw
} from 'lucide-react'
import { cn, formatCurrency, formatDate, formatDateTime, getOrderStatusColor, getOrderStatusLabel, daysUntilExpiry } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { useRouter } from 'next/navigation'
import type { Order, Plan, PaymentProof, ProvisionedService } from '@prisma/client'

type OrderWithRelations = Order & {
  plan: Plan
  paymentProofs: PaymentProof[]
  provisionedService: ProvisionedService | null
}

interface OrderCardProps {
  order: OrderWithRelations
  compact?: boolean
  showUpload?: boolean
}

export function OrderCard({ order, compact = false, showUpload = false }: OrderCardProps) {
  const [expanded, setExpanded] = useState(!compact)
  const [copied, setCopied] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showUploadArea, setShowUploadArea] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const router = useRouter()

  const statusColorClass = getOrderStatusColor(order.status)

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    toast({ title: 'Copied!', description: 'Config copied to clipboard', variant: 'success' })
    setTimeout(() => setCopied(false), 2000)
  }

  const handleFileUpload = async (file: File) => {
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    formData.append('orderId', order.id)
    try {
      const res = await fetch('/api/orders/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast({ title: 'Payment proof uploaded!', description: 'Admin will review shortly.', variant: 'success' })
      setShowUploadArea(false)
      router.refresh()
    } catch (e: unknown) {
      toast({ title: 'Upload failed', description: e instanceof Error ? e.message : 'Try again', variant: 'destructive' })
    } finally {
      setUploading(false)
    }
  }

  const service = order.provisionedService
  const daysLeft = daysUntilExpiry(service?.expiryTimestamp)
  const latestProof = order.paymentProofs[0]
  const canUpload = showUpload && ['PENDING_PAYMENT', 'REJECTED'].includes(order.status)

  return (
    <div className={cn('gradient-border rounded-2xl overflow-hidden transition-all duration-200', compact && 'rounded-xl')}>
      {/* Header */}
      <div className="p-5 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-white">{order.plan.name} Plan</h3>
              <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border', statusColorClass)}>
                {getOrderStatusLabel(order.status)}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {formatCurrency(order.amount)} · {order.plan.durationDays} days · {order.plan.trafficGB} GB
            </p>
            <p className="text-xs text-gray-600 mt-0.5">Order #{order.id.slice(-8).toUpperCase()}</p>
          </div>
        </div>

        {!compact && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-gray-500 hover:text-gray-300 transition-colors mt-1"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Expanded content */}
      {(expanded || !compact) && (
        <div className="px-5 pb-5 space-y-4 border-t border-white/5 pt-4">

          {/* Rejection reason */}
          {order.status === 'REJECTED' && order.rejectionReason && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
              <XCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-red-400">Payment Rejected</p>
                <p className="text-xs text-red-300/70 mt-0.5">{order.rejectionReason}</p>
              </div>
            </div>
          )}

          {/* Status timeline */}
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { label: 'Order', done: true, icon: CheckCircle },
              { label: 'Payment', done: ['PAYMENT_SUBMITTED','APPROVED','PROVISIONING','ACTIVE','FAILED'].includes(order.status), icon: latestProof ? CheckCircle : Clock },
              { label: 'Active', done: order.status === 'ACTIVE', icon: order.status === 'ACTIVE' ? CheckCircle : Clock },
            ].map(({ label, done, icon: Icon }) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <Icon className={cn('w-4 h-4', done ? 'text-cyan-400' : 'text-gray-600')} />
                <span className={cn('text-xs', done ? 'text-cyan-400' : 'text-gray-600')}>{label}</span>
              </div>
            ))}
          </div>

          {/* Active service details */}
          {order.status === 'ACTIVE' && service && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-white/3 border border-white/5 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-gray-500 mb-0.5 flex items-center gap-1"><Server className="w-3 h-3" /> Server</p>
                  <p className="text-white font-medium text-xs">{service.serverName || 'NETZONE Server'}</p>
                </div>
                {daysLeft !== null && (
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5 flex items-center gap-1"><Calendar className="w-3 h-3" /> Expires</p>
                    <p className={cn('font-medium text-xs', daysLeft < 5 ? 'text-red-400' : 'text-white')}>
                      {daysLeft > 0 ? `${daysLeft} days` : 'Expired'}
                    </p>
                  </div>
                )}
                {service.trafficQuotaGB && (
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5 flex items-center gap-1"><Activity className="w-3 h-3" /> Traffic</p>
                    <p className="text-white font-medium text-xs">{service.trafficQuotaGB} GB</p>
                  </div>
                )}
                {service.clientEmail && (
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Client Label</p>
                    <p className="text-white font-medium text-xs truncate">{service.clientEmail}</p>
                  </div>
                )}
              </div>

              {/* Connection URI */}
              {service.connectionUri && (
                <div>
                  <p className="text-xs text-gray-500 mb-1.5 font-medium">Connection URI</p>
                  <div className="relative group">
                    <div className="p-3 rounded-xl bg-black/40 border border-white/5 font-mono text-xs text-cyan-400 break-all pr-10">
                      {service.connectionUri}
                    </div>
                    <button
                      onClick={() => handleCopy(service.connectionUri!)}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/5 hover:bg-cyan-500/20 text-gray-400 hover:text-cyan-400 transition-all"
                    >
                      {copied ? <CheckCheck className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              )}

              {service.clientUuid && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/3 border border-white/5">
                  <div>
                    <p className="text-xs text-gray-500">UUID</p>
                    <p className="text-xs font-mono text-gray-300 mt-0.5">{service.clientUuid}</p>
                  </div>
                  <button
                    onClick={() => handleCopy(service.clientUuid!)}
                    className="p-1.5 text-gray-500 hover:text-cyan-400 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Provisioning */}
          {order.status === 'PROVISIONING' && (
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
              <RefreshCw className="w-4 h-4 text-purple-400 animate-spin" />
              <p className="text-xs text-purple-300">Setting up your V2Ray account... This may take a moment.</p>
            </div>
          )}

          {/* Failed provisioning */}
          {order.status === 'FAILED' && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-red-400">Provisioning failed</p>
                <p className="text-xs text-red-300/70 mt-0.5">Our team has been notified. Please contact support.</p>
              </div>
            </div>
          )}

          {/* Upload section */}
          {canUpload && (
            <div>
              {showUploadArea ? (
                <div className="border-2 border-dashed border-cyan-500/20 rounded-xl p-6 text-center">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) handleFileUpload(f)
                    }}
                  />
                  <Upload className="w-6 h-6 text-cyan-400/50 mx-auto mb-2" />
                  <p className="text-xs text-gray-400 mb-3">JPG, PNG, WebP or PDF · Max 5MB</p>
                  <div className="flex gap-2 justify-center">
                    <Button
                      variant="primary"
                      size="sm"
                      isLoading={uploading}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Choose File
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setShowUploadArea(false)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowUploadArea(true)}
                  className="w-full"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Payment Proof
                </Button>
              )}
            </div>
          )}

          {/* Awaiting review */}
          {order.status === 'PAYMENT_SUBMITTED' && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
              <Clock className="w-4 h-4 text-blue-400 shrink-0" />
              <p className="text-xs text-blue-300">Payment proof submitted — awaiting admin review.</p>
            </div>
          )}

          <p className="text-xs text-gray-600">Placed {formatDateTime(order.createdAt)}</p>
        </div>
      )}
    </div>
  )
}
