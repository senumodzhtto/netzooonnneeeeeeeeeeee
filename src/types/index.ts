import type {
  Order,
  Plan,
  User,
  PaymentProof,
  ProvisionedService,
  SupportTicket,
  SupportReply,
  AuditLog,
} from '@prisma/client'

// ─── Order with all common relations ───────────────────────────────────────
export type OrderWithRelations = Order & {
  plan: Plan
  user?: Pick<User, 'id' | 'name' | 'email'>
  paymentProofs: PaymentProof[]
  provisionedService: ProvisionedService | null
}

// ─── Order with audit logs (admin detail view) ─────────────────────────────
export type OrderFullDetail = Order & {
  plan: Plan
  user: Pick<User, 'id' | 'name' | 'email' | 'createdAt'>
  paymentProofs: PaymentProof[]
  provisionedService: ProvisionedService | null
  auditLogs: AuditLog[]
}

// ─── Support ticket with replies ────────────────────────────────────────────
export type TicketWithReplies = SupportTicket & {
  replies: SupportReply[]
  user?: Pick<User, 'id' | 'name' | 'email'>
}

// ─── Admin dashboard stats ──────────────────────────────────────────────────
export interface AdminStats {
  totalUsers: number
  activeOrders: number
  pendingPayments: number
  totalRevenue: number
  ticketsOpen: number
  failedOrders: number
}

// ─── API response wrapper ───────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  message?: string
}

// ─── Pagination ─────────────────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}
