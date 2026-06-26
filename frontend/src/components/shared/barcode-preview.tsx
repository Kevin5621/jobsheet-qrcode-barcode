'use client'

import Image from 'next/image'
import { Download, Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { imageUrl, copyToClipboard, downloadUrl } from '@/lib/utils'
import type { Barcode } from '@/types/barcode.types'
import toast from 'react-hot-toast'

interface BarcodePreviewProps {
  barcode: Barcode
}

export function BarcodePreview({ barcode }: BarcodePreviewProps) {
  const [copied, setCopied] = useState(false)
  const src = imageUrl(barcode.image_path)

  const handleCopy = async () => {
    await copyToClipboard(barcode.content)
    setCopied(true)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    downloadUrl(src, `barcode-${barcode.id}.png`)
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-slate-900 bg-white p-6 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
      <div className="flex w-full items-center justify-between border-b border-slate-100 pb-2">
        <span className="text-sm font-bold text-slate-900 font-handwritten">Preview</span>
        <Badge variant="info">{barcode.barcode_type}</Badge>
      </div>

      <div className="relative h-28 w-full overflow-hidden rounded-lg border-2 border-slate-900 bg-white px-4 py-2 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
        {src && (
          <Image
            src={src}
            alt={`${barcode.barcode_type} barcode`}
            fill
            className="object-contain"
            unoptimized
          />
        )}
      </div>

      <div className="w-full rounded-lg bg-slate-50 border-2 border-slate-900 px-3 py-2 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
        <p className="truncate text-sm font-mono text-slate-800">{barcode.content}</p>
      </div>

      <div className="flex w-full gap-2">
        <Button variant="outline" size="sm" className="flex-1" onClick={handleCopy}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied!' : 'Copy'}
        </Button>
        <Button variant="primary" size="sm" className="flex-1" onClick={handleDownload}>
          <Download className="h-4 w-4" />
          Download
        </Button>
      </div>
    </div>
  )
}
