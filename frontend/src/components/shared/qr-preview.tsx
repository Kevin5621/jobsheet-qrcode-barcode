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
    <div className="flex flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between border-b border-slate-100 pb-1.5">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Preview</span>
      </div>

      <div className="relative h-44 w-44 rounded-lg overflow-hidden border border-slate-200 bg-white p-2">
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

      <div className="w-full rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5">
        <p className="truncate text-xs text-slate-800 font-mono text-center">{qr.content}</p>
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

      {qr.svg_path && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-xs text-slate-500 hover:text-slate-900"
          onClick={() => downloadUrl(imageUrl(qr.svg_path), `qr-${qr.id}.svg`)}
        >
          <Download className="h-3 w-3 mr-1" />
          Download SVG
        </Button>
      )}
    </div>
  )
}
