'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Webcam from 'react-webcam'
import { Camera, CameraOff, Square, Upload, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScanResultOverlay } from '@/components/shared/scan-result-overlay'
import { useWebSocketScanner } from '@/hooks/use-scanner'
import { useScannerStore } from '@/store/scanner-store'
import { scannerService } from '@/services/scanner.service'
import toast from 'react-hot-toast'

const FRAME_INTERVAL_MS = 300

export function RealtimeScanner() {
  const webcamRef = useRef<Webcam>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [isUploading, setIsUploading] = useState(false)
  const { status, results, error, clearResults } = useScannerStore()
  const { connect, disconnect, sendFrame } = useWebSocketScanner()

  const captureAndSend = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot()
    if (!imageSrc) return
    // Strip the data URI prefix — the WS helper expects raw base64 or full data URI.
    sendFrame(imageSrc)
  }, [sendFrame])

  const startScanning = () => {
    connect()
    clearResults()
    intervalRef.current = setInterval(captureAndSend, FRAME_INTERVAL_MS)
  }

  const stopScanning = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    disconnect()
  }

  // Cleanup on unmount.
  useEffect(() => {
    return () => {
      stopScanning()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const result = await scannerService.uploadScan(file)
      if (result.results.length > 0) {
        useScannerStore.getState().addResults(result.results)
        toast.success(`Found ${result.results.length} code(s)!`)
      } else {
        toast.error('No QR/barcode found in the image')
      }
    } catch {
      toast.error('Scan failed. Please try another image.')
    } finally {
      setIsUploading(false)
      // Reset input so the same file can be re-selected.
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const isScanning = status === 'scanning'

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Camera feed */}
      <div className="space-y-4">
        <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-black shadow-xs">
          <Webcam
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            screenshotQuality={0.8}
            videoConstraints={{ facingMode: 'environment', width: 640, height: 480 }}
            className="w-full"
          />

          {/* Scanning overlay indicator */}
          {isScanning && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-48 w-48 rounded-lg border border-white/20 relative">
                <div className="absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2 border-emerald-500" />
                <div className="absolute right-0 top-0 h-4 w-4 border-r-2 border-t-2 border-emerald-500" />
                <div className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-emerald-500" />
                <div className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-emerald-500" />
              </div>
            </div>
          )}

          {/* Status badge */}
          <div className="absolute left-3 top-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-semibold border bg-white/90 backdrop-blur-xs text-slate-800 shadow-xs border-slate-200`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isScanning ? 'animate-pulse bg-emerald-500' : 'bg-slate-400'
                }`}
              />
              {isScanning ? 'Scanning' : 'Stopped'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-3">
          {!isScanning ? (
            <Button className="flex-1" size="lg" onClick={startScanning}>
              <Camera className="h-4 w-4" />
              Start Scanning
            </Button>
          ) : (
            <Button className="flex-1" size="lg" variant="danger" onClick={stopScanning}>
              <Square className="h-4 w-4" />
              Stop Scanning
            </Button>
          )}

          <Button
            variant="outline"
            size="lg"
            loading={isUploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Upload Image
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50/50 px-3 py-2 text-xs text-red-600">
            {error}
          </p>
        )}
      </div>

      {/* Results */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
            Results
            {results.length > 0 && (
              <span className="ml-1.5 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                {results.length}
              </span>
            )}
          </h3>
          {results.length > 0 && (
            <button
              onClick={clearResults}
              className="text-xs text-slate-400 hover:text-slate-600 transition-colors cursor-pointer font-medium"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="max-h-96 space-y-2 overflow-y-auto">
          {results.length === 0 ? (
            <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50">
              <div className="text-center p-4">
                <CameraOff className="mx-auto mb-1.5 h-5 w-5 text-slate-350" />
                <p className="text-xs text-slate-400">Ready to scan</p>
              </div>
            </div>
          ) : (
            <ScanResultOverlay results={results} />
          )}
        </div>
      </div>
    </div>
  )
}
