import { cn } from '@/lib/utils'

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 text-slate-900 border-slate-900',
  success: 'bg-success-50 text-success-700 border-slate-900',
  warning: 'bg-warning-50 text-warning-700 border-slate-900',
  danger:  'bg-danger-50 text-danger-700 border-slate-900',
  info:    'bg-primary-50 text-primary-700 border-slate-900',
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded border px-2 py-0.5 text-xs font-bold font-handwritten shadow-[1.5px_1.5px_0px_0px_rgba(15,23,42,1)]',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
