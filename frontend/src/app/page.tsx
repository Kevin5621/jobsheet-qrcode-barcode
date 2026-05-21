import { QrCode, Barcode, ScanLine, History } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'

const stats = [
  { label: 'Generate QR', icon: QrCode, href: '/generate/qr', color: 'text-primary-400', bg: 'bg-primary-600/10' },
  { label: 'Generate Barcode', icon: Barcode, href: '/generate/barcode', color: 'text-success-400', bg: 'bg-success-600/10' },
  { label: 'Live Scanner', icon: ScanLine, href: '/scanner', color: 'text-warning-400', bg: 'bg-warning-600/10' },
  { label: 'View History', icon: History, href: '/history', color: 'text-secondary-400', bg: 'bg-secondary-600/10' },
]

export default function DashboardPage() {
  return (
    <div>
      <Header title="Dashboard" subtitle="Generate QR codes, barcodes, and scan with your camera" />

      <div className="p-6 space-y-8">
        {/* Quick Actions */}
        <section>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-secondary-500">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map(({ label, icon: Icon, href, color, bg }) => (
              <Link key={href} href={href}>
                <Card className="group cursor-pointer transition-all duration-200 hover:border-secondary-600 hover:bg-secondary-800/80">
                  <CardContent className="pt-6">
                    <div className={`mb-4 inline-flex rounded-xl p-3 ${bg}`}>
                      <Icon className={`h-6 w-6 ${color}`} />
                    </div>
                    <p className="font-semibold text-white group-hover:text-primary-300 transition-colors">
                      {label}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* About Section */}
        <section>
          <Card>
            <CardHeader>
              <CardTitle>About SalesView QR</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-secondary-400">
              <p>
                SalesView QR is a full-stack QR code and barcode generation and scanning system powered by
                <span className="text-white"> OpenCV</span> computer vision.
              </p>
              <ul className="list-inside list-disc space-y-1">
                <li>Generate QR codes in PNG and SVG format</li>
                <li>Generate barcodes: CODE128, EAN13, UPC-A, CODE39</li>
                <li>Real-time webcam scanning via WebSocket</li>
                <li>Upload images for offline scanning</li>
                <li>History tracking for all generated codes and scans</li>
              </ul>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}
