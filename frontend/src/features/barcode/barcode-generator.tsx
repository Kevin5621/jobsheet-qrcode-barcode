'use client'

import { useState } from 'react'
import { Barcode, Wand2 } from 'lucide-react'
import { useGenerateBarcode } from '@/hooks/use-barcode'
import { useBarcodeStore } from '@/store/qr-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { BarcodePreview } from '@/components/shared/barcode-preview'
import { BARCODE_FORMATS, type BarcodeFormat } from '@/types/barcode.types'

export function BarcodeGenerator() {
  const [content, setContent] = useState('')
  const [barcodeType, setBarcodeType] = useState<BarcodeFormat>('CODE128')
  const { mutate, isPending } = useGenerateBarcode()
  const lastGenerated = useBarcodeStore((s) => s.lastGenerated)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    mutate({ content: content.trim(), barcode_type: barcodeType })
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Form */}
      <div className="rounded-xl border-2 border-slate-900 bg-white p-6 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 border-2 border-slate-900 shadow-[1.5px_1.5px_0px_0px_rgba(15,23,42,1)]">
            <Barcode className="h-5 w-5 text-primary-600" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 font-handwritten text-lg">Barcode Generator</h2>
            <p className="text-xs text-slate-500 font-handwritten">Generate multi-format barcodes</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Content"
            placeholder="Enter content to encode"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-bold text-slate-900 font-handwritten">Barcode Type</label>
            <div className="grid grid-cols-2 gap-3">
              {BARCODE_FORMATS.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setBarcodeType(fmt)}
                  className={`rounded-lg border-2 border-slate-900 px-3 py-2 text-sm font-bold font-handwritten transition-all duration-150 cursor-pointer ${
                    barcodeType === fmt
                      ? 'bg-primary-50 text-slate-900 shadow-[1.5px_1.5px_0px_0px_rgba(15,23,42,1)] translate-y-[0.5px]'
                      : 'bg-white text-slate-700 hover:bg-slate-50 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-y-[1.5px] active:shadow-none'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" loading={isPending} className="w-full" size="lg">
            <Wand2 className="h-4 w-4" />
            Generate Barcode
          </Button>
        </form>
      </div>

      {/* Preview */}
      <div>
        {lastGenerated ? (
          <BarcodePreview barcode={lastGenerated} />
        ) : (
          <div className="flex h-full min-h-64 items-center justify-center rounded-xl border-2 border-dashed border-slate-900 bg-slate-50/50">
            <div className="text-center p-6">
              <Barcode className="mx-auto mb-2 h-10 w-10 text-slate-400" />
              <p className="text-sm text-slate-500 font-handwritten font-bold">Barcode preview will appear here</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
