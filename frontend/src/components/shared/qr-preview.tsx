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
    <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-slate-900 bg-white p-6 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
      <div className="relative h-56 w-56 rounded-lg overflow-hidden border-2 border-slate-900 bg-white p-2 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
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

      <div className="w-full rounded-lg bg-slate-50 border-2 border-slate-900 px-3 py-2 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
        <p className="truncate text-sm text-slate-800 font-mono">{qr.content}</p>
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
