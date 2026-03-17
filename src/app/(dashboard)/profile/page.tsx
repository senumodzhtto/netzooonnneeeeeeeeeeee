import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ProfileCard } from '@/components/dashboard/profile-card'
import { ChangePasswordForm } from '@/components/dashboard/change-password-form'

export default async function ProfilePage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, createdAt: true, role: true },
  })

  if (!user) redirect('/login')

  return (
    <div className="space-y-6 slide-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Profile</h1>
        <p className="text-muted-foreground mt-1">Manage your account settings</p>
      </div>

      <ProfileCard user={user} />
      <ChangePasswordForm />
    </div>
  )
}
