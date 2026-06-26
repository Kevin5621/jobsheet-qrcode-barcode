'use client'

import { User, LayoutDashboard, QrCode, Barcode, ScanLine, History, Settings } from 'lucide-react'
import { useAuthStore } from '@/store/auth-store'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface HeaderProps {
  title: string
  subtitle?: string
}

const navItems = [
  { href: '/',                  label: 'Dashboard',       icon: LayoutDashboard },
  { href: '/generate/qr',       label: 'Generate QR',     icon: QrCode },
  { href: '/generate/barcode',  label: 'Generate Barcode', icon: Barcode },
  { href: '/scanner',           label: 'Scanner',         icon: ScanLine },
  { href: '/history',           label: 'History',         icon: History },
  { href: '/settings',          label: 'Settings',        icon: Settings },
]

export function Header({ title, subtitle }: HeaderProps) {
  const user = useAuthStore((s) => s.user)
  const pathname = usePathname()

  return (
    <div className="w-full flex flex-col bg-white border-b-2 border-slate-900">
      {/* Top Navbar */}
      <div className="flex h-16 items-center justify-between px-6 border-b border-slate-200">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-handwritten text-lg font-bold tracking-wider text-slate-900 cursor-pointer hover:opacity-80">
            [ QR & Barcode Tool ]
          </Link>
          
          <nav className="hidden md:flex items-center gap-1.5">
            {navItems.map(({ href, label, icon: Icon }) => {
              const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-all duration-150 cursor-pointer font-handwritten',
                    isActive
                      ? 'bg-slate-900 text-white border-slate-900 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]'
                      : 'bg-white text-slate-700 border-transparent hover:bg-slate-50 hover:text-slate-900'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {/* User profile pill */}
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 border-2 border-slate-900 px-3 py-1 shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900">
              <User className="h-2.5 w-2.5 text-white" />
            </div>
            <span className="text-xs font-bold text-slate-800 font-handwritten">{user?.name ?? 'Guest'}</span>
          </div>
        </div>
      </div>

      {/* Mobile Nav Bar */}
      <div className="md:hidden flex items-center gap-1.5 overflow-x-auto px-4 py-2 border-b border-slate-200 bg-slate-50/50 scrollbar-none">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md border whitespace-nowrap cursor-pointer font-handwritten',
                isActive
                  ? 'bg-slate-900 text-white border-slate-900 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              )}
            >
              <Icon className="h-3 w-3" />
              {label}
            </Link>
          )
        })}
      </div>

      {/* Page Title & Subtitle Area */}
      <div className="px-6 py-4 bg-slate-50/50">
        <h1 className="text-xl font-bold text-slate-900 font-handwritten">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}
