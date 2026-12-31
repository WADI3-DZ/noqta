import { CheckCircle2, AlertTriangle, Info } from 'lucide-react'
import type { ReactNode } from 'react'

export type ToastType = 'success' | 'warning' | 'info'

export interface ToastMessage {
  id: string
  type: ToastType
  text: string
}

export function Toast({ toast }: { toast: ToastMessage | null }) {
  if (!toast) return null

  const styles: Record<ToastType, { box: string; icon: ReactNode }> = {
    success: {
      box: 'bg-success text-white',
      icon: <CheckCircle2 className="w-5 h-5 shrink-0" />,
    },
    warning: {
      box: 'bg-amber text-white',
      icon: <AlertTriangle className="w-5 h-5 shrink-0" />,
    },
    info: {
      box: 'bg-ink text-paper',
      icon: <Info className="w-5 h-5 shrink-0" />,
    },
  }

  const s = styles[toast.type]

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed z-[60] inset-x-4 bottom-24 lg:bottom-6 lg:inset-x-auto lg:left-6 pointer-events-none flex justify-center lg:justify-start"
    >
      <div className={`animate-fade-up flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg max-w-md text-sm font-semibold ${s.box}`}>
        {s.icon}
        <span>{toast.text}</span>
      </div>
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="card-elevated rounded-3xl px-6 py-10 text-center flex flex-col items-center">
      <div className="w-14 h-14 rounded-2xl bg-brand-soft text-brand flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-base font-bold text-ink">{title}</h3>
      <p className="text-sm text-ink-muted mt-1.5 max-w-xs leading-relaxed">{description}</p>
      {action && <div className="mt-5 w-full max-w-xs">{action}</div>}
    </div>
  )
}
