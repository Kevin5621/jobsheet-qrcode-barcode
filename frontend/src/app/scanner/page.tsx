import { Header } from '@/components/layout/header'
import { RealtimeScanner } from '@/features/scanner/realtime-scanner'

export const metadata = { title: 'Live Scanner — SalesView QR' }

export default function ScannerPage() {
  return (
    <div>
      <Header title="Live Scanner" subtitle="Real-time QR code and barcode scanning via webcam or image upload" />
      <div className="p-6">
        <RealtimeScanner />
      </div>
    </div>
  )
}
