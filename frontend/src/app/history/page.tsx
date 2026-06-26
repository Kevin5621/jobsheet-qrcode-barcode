'use client'

import { useState } from 'react'
import { Header } from '@/components/layout/header'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useScanHistory, useQRHistory, useBarcodeHistory } from '@/hooks/use-history'
import { formatDate, imageUrl } from '@/lib/utils'
import Image from 'next/image'

type Tab = 'scans' | 'qr' | 'barcodes'

export default function HistoryPage() {
  const [tab, setTab] = useState<Tab>('scans')

  const { data: scans, isLoading: loadingScans } = useScanHistory()
  const { data: qrCodes, isLoading: loadingQR } = useQRHistory()
  const { data: barcodes, isLoading: loadingBarcodes } = useBarcodeHistory()

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'scans', label: 'Scans', count: scans?.total_count },
    { id: 'qr', label: 'QR Codes', count: qrCodes?.total_count },
    { id: 'barcodes', label: 'Barcodes', count: barcodes?.total_count },
  ]

  return (
    <div>
      <Header title="History" subtitle="Browse your generated codes and scan records" />

      <div className="p-6 space-y-6">
        {/* Tabs */}
        <div className="flex gap-1 rounded-xl border border-secondary-700 bg-secondary-800/60 p-1 w-fit">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                tab === t.id
                  ? 'bg-primary-600 text-white'
                  : 'text-secondary-400 hover:text-white'
              }`}
            >
              {t.label}
              {t.count !== undefined && (
                <span className={`rounded-full px-1.5 py-0.5 text-xs ${tab === t.id ? 'bg-primary-700' : 'bg-secondary-700'}`}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Scan History */}
        {tab === 'scans' && (
          <Card>
            <CardContent className="p-0">
              {loadingScans ? (
                <p className="p-6 text-sm text-secondary-400">Loading...</p>
              ) : !scans?.items?.length ? (
                <p className="p-6 text-sm text-secondary-400">No scan history yet.</p>
              ) : (
                <div className="divide-y divide-secondary-700">
                  {scans.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between px-6 py-4">
                      <div>
                        <p className="text-sm font-medium text-white break-all">{item.content}</p>
                        <p className="text-xs text-secondary-500 mt-0.5">{formatDate(item.scanned_at)}</p>
                      </div>
                      <Badge variant="info">{item.scan_type}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* QR History */}
        {tab === 'qr' && (
          <Card>
            <CardContent className="p-0">
              {loadingQR ? (
                <p className="p-6 text-sm text-secondary-400">Loading...</p>
              ) : !qrCodes?.items?.length ? (
                <p className="p-6 text-sm text-secondary-400">No QR codes generated yet.</p>
              ) : (
                <div className="divide-y divide-secondary-700">
                  {qrCodes.items.map((qr) => (
                    <div key={qr.id} className="flex items-center gap-4 px-6 py-4">
                      {qr.image_path && (
                        <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-md bg-white p-0.5">
                          <Image src={imageUrl(qr.image_path)} alt="QR" fill className="object-contain" unoptimized />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">{qr.content}</p>
                        <p className="text-xs text-secondary-500">{formatDate(qr.created_at)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Barcode History */}
        {tab === 'barcodes' && (
          <Card>
            <CardContent className="p-0">
              {loadingBarcodes ? (
                <p className="p-6 text-sm text-secondary-400">Loading...</p>
              ) : !barcodes?.items?.length ? (
                <p className="p-6 text-sm text-secondary-400">No barcodes generated yet.</p>
              ) : (
                <div className="divide-y divide-secondary-700">
                  {barcodes.items.map((bc) => (
                    <div key={bc.id} className="flex items-center gap-4 px-6 py-4">
                      {bc.image_path && (
                        <div className="relative h-10 w-24 flex-shrink-0 overflow-hidden rounded bg-white p-0.5">
                          <Image src={imageUrl(bc.image_path)} alt="Barcode" fill className="object-contain" unoptimized />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">{bc.content}</p>
                        <p className="text-xs text-secondary-500">{bc.barcode_type} · {formatDate(bc.created_at)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
