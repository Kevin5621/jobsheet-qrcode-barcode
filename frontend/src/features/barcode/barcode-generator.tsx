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
      <div className="rounded-xl border border-secondary-700 bg-secondary-800/60 p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-600/20">
            <Barcode className="h-5 w-5 text-primary-400" />
          </div>
          <div>
            <h2 className="font-semibold text-white">Barcode Generator</h2>
            <p className="text-xs text-secondary-400">Generate multi-format barcodes</p>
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
            <label className="text-sm font-medium text-secondary-300">Barcode Type</label>
            <div className="grid grid-cols-2 gap-2">
              {BARCODE_FORMATS.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setBarcodeType(fmt)}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    barcodeType === fmt
                      ? 'border-primary-500 bg-primary-600/20 text-primary-300'
                      : 'border-secondary-600 bg-secondary-800 text-secondary-400 hover:border-secondary-500 hover:text-white'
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
          <div className="flex h-full min-h-64 items-center justify-center rounded-xl border border-dashed border-secondary-600 bg-secondary-800/30">
            <div className="text-center">
              <Barcode className="mx-auto mb-2 h-10 w-10 text-secondary-600" />
              <p className="text-sm text-secondary-500">Barcode preview will appear here</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
