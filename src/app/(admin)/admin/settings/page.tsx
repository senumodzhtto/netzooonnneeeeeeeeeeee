import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { AdminSettingsPanel } from '@/components/admin/settings-panel'

export default async function AdminSettingsPage() {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') redirect('/login')

  return (
    <div className="space-y-6 slide-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-muted-foreground mt-1">Application configuration and integration settings</p>
      </div>
      <AdminSettingsPanel />
    </div>
  )
}
