'use client'

import { User } from 'lucide-react'
import { useAuthStore } from '@/store/auth-store'
import Link from 'next/link'

interface HeaderProps {
  title?: string
  subtitle?: string
}

export function Header({ title, subtitle }: HeaderProps) {
  const user = useAuthStore((s) => s.user)

  return (
    <header className="w-full flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
      <div className="flex items-center gap-3">
        <Link href="/" className="text-sm font-semibold tracking-tight text-slate-900 cursor-pointer hover:opacity-85">
          QR & Barcode Utility
        </Link>
        <span className="text-slate-300 text-xs">|</span>
        <span className="text-xs text-slate-500 font-medium">Instant scan and generate</span>
      </div>

      <div className="flex items-center gap-3">
        {/* User profile pill */}
        <div className="flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-1">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900">
            <User className="h-2.5 w-2.5 text-white" />
          </div>
          <span className="text-xs font-semibold text-slate-700">{user?.name ?? 'Guest'}</span>
        </div>
      </div>
    </header>
  )
}
