import { Inbox } from 'lucide-react'

interface EmptyStateProps {
  title: string
  description?: string
  action?: React.ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="gradient-border rounded-2xl p-12 flex flex-col items-center text-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
        <Inbox className="w-6 h-6 text-gray-500" />
      </div>
      <div>
        <p className="font-semibold text-white">{title}</p>
        {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
      </div>
      {action && action}
    </div>
  )
}
