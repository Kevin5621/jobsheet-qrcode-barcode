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
    <div className="flex flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between border-b border-slate-100 pb-1.5">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Preview</span>
        <Badge variant="info">{barcode.barcode_type}</Badge>
      </div>

      <div className="relative h-20 w-full overflow-hidden rounded-lg border border-slate-200 bg-white px-4 py-2">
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

      <div className="w-full rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5">
        <p className="truncate text-xs font-mono text-slate-800 text-center">{barcode.content}</p>
      </div>

      <div className="flex w-full gap-2">
        <Button variant="outline" size="sm" className="flex-1" onClick={handleCopy}>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </Button>
        <Button variant="primary" size="sm" className="flex-1" onClick={handleDownload}>
          <Download className="h-3.5 w-3.5" />
          Download
        </Button>
      </div>
    </div>
  )
}
