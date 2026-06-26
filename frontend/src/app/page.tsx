'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RealtimeScanner } from '@/features/scanner/realtime-scanner'
import { QRGenerator } from '@/features/qr/qr-generator'
import { BarcodeGenerator } from '@/features/barcode/barcode-generator'
import { useScanHistory, useQRHistory, useBarcodeHistory } from '@/hooks/use-history'
import { formatDate, imageUrl } from '@/lib/utils'
import Image from 'next/image'
import { QrCode, Barcode, ScanLine, History } from 'lucide-react'

export default function DashboardPage() {
  const [generatorTab, setGeneratorTab] = useState<'qr' | 'barcode'>('qr')
  const [historyTab, setHistoryTab] = useState<'scans' | 'qr' | 'barcodes'>('scans')

  const { data: scans, isLoading: loadingScans } = useScanHistory()
  const { data: qrCodes, isLoading: loadingQR } = useQRHistory()
  const { data: barcodes, isLoading: loadingBarcodes } = useBarcodeHistory()

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200/60">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">QR & Barcode Utility</h1>
            <p className="text-xs text-slate-500">Scan and generate codes instantly</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left Column: Live Scanner (7 cols) */}
          <div className="lg:col-span-7">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <ScanLine className="h-4 w-4 text-slate-400" />
                  <CardTitle>Live Scanner & File Upload</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <RealtimeScanner />
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Code Generator (5 cols) */}
          <div className="lg:col-span-5">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <QrCode className="h-4 w-4 text-slate-400" />
                  <CardTitle>Generator</CardTitle>
                </div>
                
                {/* Switcher Toggles */}
                <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg text-xs">
                  <button
                    onClick={() => setGeneratorTab('qr')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                      generatorTab === 'qr' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    QR Code
                  </button>
                  <button
                    onClick={() => setGeneratorTab('barcode')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                      generatorTab === 'barcode' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Barcode
                  </button>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {generatorTab === 'qr' ? <QRGenerator /> : <BarcodeGenerator />}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bottom Span: History Log */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-slate-400" />
              <CardTitle>Recent Activity</CardTitle>
            </div>

            {/* History Switcher */}
            <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg text-xs">
              <button
                onClick={() => setHistoryTab('scans')}
                className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  historyTab === 'scans' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Scans ({scans?.total_count ?? 0})
              </button>
              <button
                onClick={() => setHistoryTab('qr')}
                className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  historyTab === 'qr' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                QR ({qrCodes?.total_count ?? 0})
              </button>
              <button
                onClick={() => setHistoryTab('barcodes')}
                className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  historyTab === 'barcodes' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Barcodes ({barcodes?.total_count ?? 0})
              </button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {/* Scans */}
            {historyTab === 'scans' && (
              <div className="divide-y divide-slate-100">
                {loadingScans ? (
                  <p className="p-5 text-sm text-slate-400">Loading scans...</p>
                ) : !scans?.items?.length ? (
                  <p className="p-5 text-sm text-slate-400">No scans recorded yet.</p>
                ) : (
                  scans.items.slice(0, 5).map((item) => (
                    <div key={item.id} className="flex items-center justify-between px-5 py-3.5 text-xs">
                      <div className="min-w-0 flex-1 pr-4">
                        <p className="font-mono text-slate-800 truncate">{item.content}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{formatDate(item.scanned_at)}</p>
                      </div>
                      <Badge variant="info">{item.scan_type}</Badge>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* QR Codes */}
            {historyTab === 'qr' && (
              <div className="divide-y divide-slate-100">
                {loadingQR ? (
                  <p className="p-5 text-sm text-slate-400">Loading QR Codes...</p>
                ) : !qrCodes?.items?.length ? (
                  <p className="p-5 text-sm text-slate-400">No QR codes generated yet.</p>
                ) : (
                  qrCodes.items.slice(0, 5).map((qr) => (
                    <div key={qr.id} className="flex items-center gap-4 px-5 py-3.5 text-xs">
                      {qr.image_path && (
                        <div className="relative h-8 w-8 flex-shrink-0 overflow-hidden rounded bg-white p-0.5 border border-slate-150">
                          <Image src={imageUrl(qr.image_path)} alt="QR" fill className="object-contain" unoptimized />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-slate-800 truncate">{qr.content}</p>
                        <p className="text-[10px] text-slate-400">{formatDate(qr.created_at)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Barcodes */}
            {historyTab === 'barcodes' && (
              <div className="divide-y divide-slate-100">
                {loadingBarcodes ? (
                  <p className="p-5 text-sm text-slate-400">Loading barcodes...</p>
                ) : !barcodes?.items?.length ? (
                  <p className="p-5 text-sm text-slate-400">No barcodes generated yet.</p>
                ) : (
                  barcodes.items.slice(0, 5).map((bc) => (
                    <div key={bc.id} className="flex items-center gap-4 px-5 py-3.5 text-xs">
                      {bc.image_path && (
                        <div className="relative h-6 w-16 flex-shrink-0 overflow-hidden rounded bg-white p-0.5 border border-slate-150">
                          <Image src={imageUrl(bc.image_path)} alt="Barcode" fill className="object-contain" unoptimized />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-slate-800 truncate">{bc.content}</p>
                        <p className="text-[10px] text-slate-400">{bc.barcode_type} · {formatDate(bc.created_at)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
