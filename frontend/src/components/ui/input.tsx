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
        <label htmlFor={id} className="text-xs font-bold uppercase tracking-wider text-slate-950 font-handwritten">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={cn(
          'w-full rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-sm text-slate-900 font-handwritten',
          'placeholder:text-slate-400 outline-none transition-all duration-150',
          'focus:bg-slate-50/50 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]',
          error ? 'border-danger-500' : 'border-slate-900',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-danger-600 font-handwritten">{error}</p>}
      {hint && !error && <p className="text-xs text-slate-500 font-handwritten">{hint}</p>}
    </div>
  )
)
Input.displayName = 'Input'
