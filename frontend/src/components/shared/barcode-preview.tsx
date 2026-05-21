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
    <div className="flex flex-col items-center gap-4 rounded-xl border border-secondary-700 bg-secondary-800/60 p-6">
      <div className="flex w-full items-center justify-between">
        <span className="text-sm font-medium text-secondary-300">Preview</span>
        <Badge variant="info">{barcode.barcode_type}</Badge>
      </div>

      <div className="relative h-28 w-full overflow-hidden rounded-lg border border-secondary-600 bg-white px-4 py-2">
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

      <div className="w-full rounded-lg bg-secondary-900 px-3 py-2">
        <p className="truncate text-sm font-mono text-secondary-300">{barcode.content}</p>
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
