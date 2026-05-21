import { Header } from '@/components/layout/header'
import { QRGenerator } from '@/features/qr/qr-generator'

export const metadata = { title: 'Generate QR Code — SalesView QR' }

export default function GenerateQRPage() {
  return (
    <div>
      <Header title="Generate QR Code" subtitle="Convert any URL or text into a scannable QR code" />
      <div className="p-6">
        <QRGenerator />
      </div>
    </div>
  )
}
