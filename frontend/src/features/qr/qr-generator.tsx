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
    <div className="space-y-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="URL or Text"
          placeholder="https://example.com"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />

        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs font-semibold text-slate-700">
            <span>Size</span>
            <span>{size}px</span>
          </div>
          <input
            type="range"
            min={128}
            max={512}
            step={64}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="accent-slate-900 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer w-full"
          />
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>128px</span>
            <span>512px</span>
          </div>
        </div>

        <Button type="submit" loading={isPending} className="w-full">
          <Wand2 className="h-4 w-4" />
          Generate QR Code
        </Button>
      </form>

      {/* Preview */}
      <div className="border-t border-slate-100 pt-4">
        {lastGenerated ? (
          <QRPreview qr={lastGenerated} />
        ) : (
          <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50">
            <div className="text-center">
              <QrCode className="mx-auto mb-1 h-6 w-6 text-slate-350" />
              <p className="text-xs text-slate-450">Generated QR code preview</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
