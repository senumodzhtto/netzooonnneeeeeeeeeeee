import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { OrderStatus, ProvisionStatus } from '@prisma/client'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function getOrderStatusColor(status: OrderStatus): string {
  const map: Record<OrderStatus, string> = {
    PENDING_PAYMENT: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
    PAYMENT_SUBMITTED: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
    APPROVED: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    REJECTED: 'text-red-400 bg-red-400/10 border-red-400/20',
    PROVISIONING: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
    ACTIVE: 'text-green-400 bg-green-400/10 border-green-400/20',
    FAILED: 'text-red-500 bg-red-500/10 border-red-500/20',
    EXPIRED: 'text-gray-400 bg-gray-400/10 border-gray-400/20',
    SUSPENDED: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
  }
  return map[status] || 'text-gray-400 bg-gray-400/10 border-gray-400/20'
}

export function getOrderStatusLabel(status: OrderStatus): string {
  const map: Record<OrderStatus, string> = {
    PENDING_PAYMENT: 'Pending Payment',
    PAYMENT_SUBMITTED: 'Payment Submitted',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
    PROVISIONING: 'Provisioning...',
    ACTIVE: 'Active',
    FAILED: 'Failed',
    EXPIRED: 'Expired',
    SUSPENDED: 'Suspended',
  }
  return map[status] || status
}

export function getProvisionStatusColor(status: ProvisionStatus): string {
  const map: Record<ProvisionStatus, string> = {
    PENDING: 'text-yellow-400',
    GENERATED: 'text-green-400',
    FAILED: 'text-red-400',
    SUSPENDED: 'text-orange-400',
    EXPIRED: 'text-gray-400',
  }
  return map[status] || 'text-gray-400'
}

export function truncateString(str: string, length = 30): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}

export function generateOrderId(): string {
  return 'NZ-' + Date.now().toString(36).toUpperCase()
}

export function bytesToGB(bytes: number): number {
  return Math.round((bytes / (1024 * 1024 * 1024)) * 100) / 100
}

export function isExpired(date: Date | null | undefined): boolean {
  if (!date) return false
  return new Date(date) < new Date()
}

export function daysUntilExpiry(date: Date | null | undefined): number | null {
  if (!date) return null
  const diff = new Date(date).getTime() - new Date().getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}
