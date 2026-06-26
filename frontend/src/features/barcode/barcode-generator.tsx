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
    <div className="space-y-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Value to Encode"
          placeholder="e.g. 12345678"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-700">Barcode Format</label>
          <div className="grid grid-cols-2 gap-2">
            {BARCODE_FORMATS.map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setBarcodeType(fmt)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  barcodeType === fmt
                    ? 'bg-slate-900 border-transparent text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        <Button type="submit" loading={isPending} className="w-full">
          <Wand2 className="h-4 w-4" />
          Generate Barcode
        </Button>
      </form>

      {/* Preview */}
      <div className="border-t border-slate-100 pt-4">
        {lastGenerated ? (
          <BarcodePreview barcode={lastGenerated} />
        ) : (
          <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50">
            <div className="text-center">
              <Barcode className="mx-auto mb-1 h-6 w-6 text-slate-350" />
              <p className="text-xs text-slate-450">Generated barcode preview</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
