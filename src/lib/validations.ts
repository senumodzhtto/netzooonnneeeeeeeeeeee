import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name too long'),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const createOrderSchema = z.object({
  planId: z.string().min(1, 'Plan is required'),
})

export const rejectOrderSchema = z.object({
  reason: z.string().min(10, 'Please provide a detailed rejection reason'),
})

export const createPlanSchema = z.object({
  name: z.string().min(2, 'Name required').max(50),
  description: z.string().optional(),
  price: z.number().min(0.01, 'Price must be positive'),
  durationDays: z.number().int().min(1, 'Duration must be at least 1 day'),
  trafficGB: z.number().int().min(1, 'Traffic must be at least 1 GB'),
  connectionLimit: z.number().int().min(1, 'At least 1 connection').default(1),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
})

export const createTicketSchema = z.object({
  subject: z.string().min(5, 'Subject too short').max(100, 'Subject too long'),
  message: z.string().min(10, 'Message too short').max(2000, 'Message too long'),
})

export const replyTicketSchema = z.object({
  message: z.string().min(1, 'Reply cannot be empty').max(2000, 'Reply too long'),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type CreateOrderInput = z.infer<typeof createOrderSchema>
export type CreatePlanInput = z.infer<typeof createPlanSchema>
export type CreateTicketInput = z.infer<typeof createTicketSchema>
