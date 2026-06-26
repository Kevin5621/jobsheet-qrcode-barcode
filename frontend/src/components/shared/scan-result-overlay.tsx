'use client'

import { Check, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { copyToClipboard, formatDate } from '@/lib/utils'
import type { ScanResult } from '@/types/scanner.types'
import toast from 'react-hot-toast'

interface ScanResultOverlayProps {
  results: ScanResult[]
}

export function ScanResultOverlay({ results }: ScanResultOverlayProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  if (results.length === 0) return null

  const handleCopy = async (content: string) => {
    await copyToClipboard(content)
    setCopiedId(content)
    toast.success('Copied!')
    setTimeout(() => setCopiedId(null), 2000)
  }

  const isURL = (s: string) => {
    try {
      new URL(s)
      return true
    } catch {
      return false
    }
  }

  return (
    <div className="space-y-2">
      {results.map((r, idx) => (
        <div
          key={idx}
          className="flex items-start justify-between gap-3 rounded-lg border-2 border-slate-900 bg-success-50/40 p-3 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
        >
          <div className="flex-1 min-w-0">
            <div className="mb-1 flex items-center gap-2">
              <Badge variant="success">{r.code_type}</Badge>
              <span className="text-xs text-slate-500 font-handwritten font-bold">{formatDate(r.timestamp)}</span>
            </div>
            <p className="break-all text-sm text-slate-900 font-mono mt-1">{r.content}</p>
          </div>

          <div className="flex flex-shrink-0 gap-1">
            <Button size="sm" variant="ghost" onClick={() => handleCopy(r.content)}>
              {copiedId === r.content ? (
                <Check className="h-3.5 w-3.5 text-success-500" />
              ) : (
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </svg>
              )}
            </Button>

            {isURL(r.content) && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => window.open(r.content, '_blank', 'noopener,noreferrer')}
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
