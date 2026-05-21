'use client'

import { Bell, User } from 'lucide-react'
import { useAuthStore } from '@/store/auth-store'

interface HeaderProps {
  title: string
  subtitle?: string
}

export function Header({ title, subtitle }: HeaderProps) {
  const user = useAuthStore((s) => s.user)

  return (
    <header className="flex h-16 items-center justify-between border-b border-secondary-700 bg-secondary-900 px-6">
      <div>
        <h1 className="text-lg font-semibold text-white">{title}</h1>
        {subtitle && <p className="text-xs text-secondary-400">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        <button
          className="rounded-lg p-2 text-secondary-400 hover:bg-secondary-800 hover:text-white transition-colors"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 rounded-lg bg-secondary-800 px-3 py-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-600">
            <User className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="text-sm text-secondary-200">{user?.name ?? 'Guest'}</span>
        </div>
      </div>
    </header>
  )
}
