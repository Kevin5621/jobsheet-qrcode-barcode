import { Header } from '@/components/layout/header'
import { BarcodeGenerator } from '@/features/barcode/barcode-generator'

export const metadata = { title: 'Generate Barcode — SalesView QR' }

export default function GenerateBarcodePage() {
  return (
    <div>
      <Header title="Generate Barcode" subtitle="Create CODE128, EAN13, UPC-A, and CODE39 barcodes" />
      <div className="p-6">
        <BarcodeGenerator />
      </div>
    </div>
  )
}
