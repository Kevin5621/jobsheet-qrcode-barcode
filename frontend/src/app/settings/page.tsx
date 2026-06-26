'use client'

import { Header } from '@/components/layout/header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/auth-store'
import { useRouter } from 'next/navigation'
import { LogOut, User } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const { user, clearAuth, isAuthenticated } = useAuthStore()
  const router = useRouter()

  const handleLogout = () => {
    clearAuth()
    toast.success('Logged out successfully')
    router.push('/')
  }

  return (
    <div>
      <Header title="Settings" subtitle="Manage your account preferences" />

      <div className="p-6 space-y-6 max-w-xl">
        {/* Account info */}
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isAuthenticated && user ? (
              <>
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 border-2 border-slate-900 shadow-[1.5px_1.5px_0px_0px_rgba(15,23,42,1)]">
                    <User className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 font-handwritten text-base">{user.name}</p>
                    <p className="text-xs text-slate-500 font-handwritten font-bold">{user.email}</p>
                  </div>
                </div>
                <Button variant="danger" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-slate-500 font-handwritten font-bold">You are using the app as a guest.</p>
                <div className="flex gap-3">
                  <Button size="sm" onClick={() => router.push('/login')}>Sign In</Button>
                  <Button variant="outline" size="sm" onClick={() => router.push('/register')}>Register</Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* API Info */}
        <Card>
          <CardHeader>
            <CardTitle>API Endpoints</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {[
              { label: 'Generate QR', path: 'POST /api/qr/generate' },
              { label: 'Generate Barcode', path: 'POST /api/barcode/generate' },
              { label: 'Scanner Upload', path: 'POST /api/scanner/upload' },
              { label: 'WebSocket', path: 'WS /ws/scanner' },
            ].map(({ label, path }) => (
              <div key={path} className="flex justify-between items-center py-1">
                <span className="text-slate-700 font-handwritten font-bold">{label}</span>
                <code className="rounded bg-slate-50 border-2 border-slate-900 px-2.5 py-1 font-mono text-xs text-slate-800 shadow-[1.5px_1.5px_0px_0px_rgba(15,23,42,1)]">{path}</code>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
