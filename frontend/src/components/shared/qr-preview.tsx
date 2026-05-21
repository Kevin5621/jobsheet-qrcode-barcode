'use client'

import Image from 'next/image'
import { Download, Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { imageUrl, copyToClipboard, downloadUrl } from '@/lib/utils'
import type { QRCode } from '@/types/qr.types'
import toast from 'react-hot-toast'

interface QRPreviewProps {
  qr: QRCode
}

export function QRPreview({ qr }: QRPreviewProps) {
  const [copied, setCopied] = useState(false)
  const src = imageUrl(qr.image_path)

  const handleCopy = async () => {
    await copyToClipboard(qr.content)
    setCopied(true)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    downloadUrl(src, `qr-${qr.id}.png`)
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-secondary-700 bg-secondary-800/60 p-6">
      <div className="relative h-56 w-56 rounded-lg overflow-hidden border border-secondary-600 bg-white p-2">
        {src && (
          <Image
            src={src}
            alt="Generated QR Code"
            fill
            className="object-contain"
            unoptimized
          />
        )}
      </div>

      <div className="w-full rounded-lg bg-secondary-900 px-3 py-2">
        <p className="truncate text-sm text-secondary-300">{qr.content}</p>
      </div>

      <div className="flex w-full gap-2">
        <Button variant="outline" size="sm" className="flex-1" onClick={handleCopy}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied!' : 'Copy URL'}
        </Button>
        <Button variant="primary" size="sm" className="flex-1" onClick={handleDownload}>
          <Download className="h-4 w-4" />
          Download PNG
        </Button>
      </div>

      {qr.svg_path && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full"
          onClick={() => downloadUrl(imageUrl(qr.svg_path), `qr-${qr.id}.svg`)}
        >
          <Download className="h-4 w-4" />
          Download SVG
        </Button>
      )}
    </div>
  )
}
