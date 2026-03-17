'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { changePasswordSchema } from '@/lib/validations'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { useState } from 'react'
import { Lock } from 'lucide-react'

interface FormData { currentPassword: string; newPassword: string; confirmPassword: string }

export function ChangePasswordForm() {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(changePasswordSchema),
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const res = await fetch('/api/user/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error)
      toast({ title: 'Password updated', variant: 'success' })
      reset()
    } catch (e: unknown) {
      toast({ title: 'Failed', description: e instanceof Error ? e.message : 'Try again', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="gradient-border rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-5">
        <Lock className="w-4 h-4 text-cyan-400" />
        <h3 className="font-semibold text-white">Change Password</h3>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {[
          { name: 'currentPassword', label: 'Current Password' },
          { name: 'newPassword', label: 'New Password' },
          { name: 'confirmPassword', label: 'Confirm New Password' },
        ].map(({ name, label }) => (
          <div key={name}>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">{label}</label>
            <input
              {...register(name as keyof FormData)}
              type="password"
              placeholder="••••••••"
              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/40 transition-colors"
            />
            {errors[name as keyof FormData] && (
              <p className="text-xs text-red-400 mt-1">{errors[name as keyof FormData]?.message}</p>
            )}
          </div>
        ))}
        <Button type="submit" isLoading={loading}>Update Password</Button>
      </form>
    </div>
  )
}
