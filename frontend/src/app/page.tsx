import { QrCode, Barcode, ScanLine, History } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'

const stats = [
  { label: 'Generate QR', icon: QrCode, href: '/generate/qr', color: 'text-primary-700', bg: 'bg-primary-50' },
  { label: 'Generate Barcode', icon: Barcode, href: '/generate/barcode', color: 'text-success-700', bg: 'bg-success-50' },
  { label: 'Live Scanner', icon: ScanLine, href: '/scanner', color: 'text-warning-700', bg: 'bg-warning-50' },
  { label: 'View History', icon: History, href: '/history', color: 'text-slate-700', bg: 'bg-slate-100' },
]

export default function DashboardPage() {
  return (
    <div>
      <Header title="Dashboard" subtitle="Generate QR codes, barcodes, and scan with your camera" />

      <div className="p-6 space-y-8">
        {/* Quick Actions */}
        <section>
          <h2 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400 font-handwritten">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map(({ label, icon: Icon, href, color, bg }) => (
              <Link key={href} href={href}>
                <Card className="group cursor-pointer hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[3px] active:shadow-none transition-all duration-150">
                  <CardContent className="pt-6">
                    <div className={`mb-4 inline-flex rounded-xl p-3 border-2 border-slate-900 shadow-[1.5px_1.5px_0px_0px_rgba(15,23,42,1)] ${bg}`}>
                      <Icon className={`h-6 w-6 ${color}`} />
                    </div>
                    <p className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors font-handwritten text-lg">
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
              <CardTitle>About QR & Barcode Tool</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-700 font-handwritten">
              <p>
                A minimalist utility for generating and scanning QR codes and barcodes, powered by
                <span className="font-bold text-slate-950"> OpenCV</span> computer vision.
              </p>
              <ul className="list-inside list-disc space-y-1 mt-2">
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
