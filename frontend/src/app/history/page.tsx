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
        <div className="flex gap-3 bg-transparent p-1 w-fit">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 border-2 border-slate-900 px-4 py-2 text-sm font-bold font-handwritten transition-all duration-150 cursor-pointer rounded-lg ${
                tab === t.id
                  ? 'bg-primary-50 text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] translate-y-[0.5px]'
                  : 'bg-white text-slate-700 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-slate-50 hover:translate-y-[0.5px] hover:shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1.5px] active:shadow-none'
              }`}
            >
              {t.label}
              {t.count !== undefined && (
                <span className={`rounded px-1.5 py-0.5 text-xs border border-slate-900 ${tab === t.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>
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
                <p className="p-6 text-sm text-slate-500 font-handwritten font-bold">Loading...</p>
              ) : !scans?.items?.length ? (
                <p className="p-6 text-sm text-slate-500 font-handwritten font-bold">No scan history yet.</p>
              ) : (
                <div className="divide-y-2 divide-slate-100">
                  {scans.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between px-6 py-4">
                      <div>
                        <p className="text-sm font-mono text-slate-900 break-all">{item.content}</p>
                        <p className="text-xs text-slate-500 font-handwritten font-bold mt-0.5">{formatDate(item.scanned_at)}</p>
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
                <p className="p-6 text-sm text-slate-500 font-handwritten font-bold">Loading...</p>
              ) : !qrCodes?.items?.length ? (
                <p className="p-6 text-sm text-slate-500 font-handwritten font-bold">No QR codes generated yet.</p>
              ) : (
                <div className="divide-y-2 divide-slate-100">
                  {qrCodes.items.map((qr) => (
                    <div key={qr.id} className="flex items-center gap-4 px-6 py-4">
                      {qr.image_path && (
                        <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-md bg-white p-0.5 border border-slate-200 shadow-xs">
                          <Image src={imageUrl(qr.image_path)} alt="QR" fill className="object-contain" unoptimized />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-mono text-slate-900">{qr.content}</p>
                        <p className="text-xs text-slate-500 font-handwritten font-bold mt-0.5">{formatDate(qr.created_at)}</p>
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
                <p className="p-6 text-sm text-slate-500 font-handwritten font-bold">Loading...</p>
              ) : !barcodes?.items?.length ? (
                <p className="p-6 text-sm text-slate-500 font-handwritten font-bold">No barcodes generated yet.</p>
              ) : (
                <div className="divide-y-2 divide-slate-100">
                  {barcodes.items.map((bc) => (
                    <div key={bc.id} className="flex items-center gap-4 px-6 py-4">
                      {bc.image_path && (
                        <div className="relative h-10 w-24 flex-shrink-0 overflow-hidden rounded bg-white p-0.5 border border-slate-200 shadow-xs">
                          <Image src={imageUrl(bc.image_path)} alt="Barcode" fill className="object-contain" unoptimized />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-mono text-slate-900">{bc.content}</p>
                        <p className="text-xs text-slate-500 font-handwritten font-bold mt-0.5">{bc.barcode_type} · {formatDate(bc.created_at)}</p>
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
