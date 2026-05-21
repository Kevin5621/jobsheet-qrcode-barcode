'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  QrCode,
  Barcode,
  ScanLine,
  History,
  Settings,
  Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/',                  label: 'Dashboard',       icon: LayoutDashboard },
  { href: '/generate/qr',       label: 'Generate QR',     icon: QrCode },
  { href: '/generate/barcode',  label: 'Generate Barcode', icon: Barcode },
  { href: '/scanner',           label: 'Scanner',         icon: ScanLine },
  { href: '/history',           label: 'History',         icon: History },
  { href: '/settings',          label: 'Settings',        icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex h-full w-64 flex-col border-r border-secondary-700 bg-secondary-900">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b border-secondary-700 px-6">
        <Zap className="h-6 w-6 text-primary-400" />
        <span className="text-lg font-bold text-white">SalesView</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === '/' ? pathname === '/' : pathname.startsWith(href)

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-secondary-400 hover:bg-secondary-800 hover:text-white'
              )}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-secondary-700 p-4">
        <p className="text-xs text-secondary-500">SalesView QR v1.0.0</p>
      </div>
    </aside>
  )
}
