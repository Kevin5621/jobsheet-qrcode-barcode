'use client'

import { useState } from 'react'
import { QrCode, Wand2 } from 'lucide-react'
import { useGenerateQR } from '@/hooks/use-qr'
import { useQRStore } from '@/store/qr-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { QRPreview } from '@/components/shared/qr-preview'

export function QRGenerator() {
  const [content, setContent] = useState('')
  const [size, setSize] = useState(256)
  const { mutate, isPending } = useGenerateQR()
  const lastGenerated = useQRStore((s) => s.lastGenerated)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    mutate({ content: content.trim(), size })
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Form */}
      <div className="rounded-xl border-2 border-slate-900 bg-white p-6 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 border-2 border-slate-900 shadow-[1.5px_1.5px_0px_0px_rgba(15,23,42,1)]">
            <QrCode className="h-5 w-5 text-primary-600" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 font-handwritten text-lg">QR Code Generator</h2>
            <p className="text-xs text-slate-500 font-handwritten">Convert any URL or text to QR code</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="URL or Text"
            placeholder="https://example.com"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-bold text-slate-900 font-handwritten">
              Size: {size}px
            </label>
            <input
              type="range"
              min={128}
              max={1024}
              step={64}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="accent-slate-900 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer border border-slate-900"
            />
            <div className="flex justify-between text-xs text-slate-400 font-handwritten">
              <span>128px</span>
              <span>1024px</span>
            </div>
          </div>

          <Button type="submit" loading={isPending} className="w-full" size="lg">
            <Wand2 className="h-4 w-4" />
            Generate QR Code
          </Button>
        </form>
      </div>

      {/* Preview */}
      <div>
        {lastGenerated ? (
          <QRPreview qr={lastGenerated} />
        ) : (
          <div className="flex h-full min-h-64 items-center justify-center rounded-xl border-2 border-dashed border-slate-900 bg-slate-50/50">
            <div className="text-center p-6">
              <QrCode className="mx-auto mb-2 h-10 w-10 text-slate-400" />
              <p className="text-sm text-slate-500 font-handwritten font-bold">QR preview will appear here</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
