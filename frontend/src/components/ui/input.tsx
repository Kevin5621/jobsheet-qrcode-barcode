import { cn } from '@/lib/utils'
import { forwardRef, type InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-secondary-300">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={cn(
          'w-full rounded-lg border bg-secondary-800 px-3 py-2 text-sm text-white',
          'placeholder:text-secondary-500 outline-none transition-colors',
          'focus:border-primary-500 focus:ring-1 focus:ring-primary-500',
          error ? 'border-danger-500' : 'border-secondary-600',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-danger-500">{error}</p>}
      {hint && !error && <p className="text-xs text-secondary-500">{hint}</p>}
    </div>
  )
)
Input.displayName = 'Input'
