import { useCallback, useEffect, useRef } from 'react'
import { ScannerWebSocket } from '@/lib/websocket'
import { useScannerStore } from '@/store/scanner-store'
import type { WSOutgoingMessage, ScanFrameResult } from '@/types/scanner.types'

export function useWebSocketScanner() {
  const wsRef = useRef<ScannerWebSocket | null>(null)
  const { setStatus, addResults, setError } = useScannerStore()

  const handleMessage = useCallback(
    (msg: WSOutgoingMessage) => {
      if (msg.type === 'result') {
        const result = msg.payload as ScanFrameResult
        if (result.results?.length > 0) {
          addResults(result.results)
        }
      } else if (msg.type === 'error') {
        setError(msg.payload as string)
      }
    },
    [addResults, setError]
  )

  const handleError = useCallback(() => {
    setStatus('error')
    setError('WebSocket connection error')
  }, [setStatus, setError])

  const connect = useCallback(() => {
    if (!wsRef.current) {
      wsRef.current = new ScannerWebSocket(handleMessage, handleError)
    }
    wsRef.current.connect()
    setStatus('scanning')
    setError(null)
  }, [handleMessage, handleError, setStatus, setError])

  const disconnect = useCallback(() => {
    wsRef.current?.disconnect()
    wsRef.current = null
    setStatus('idle')
  }, [setStatus])

  const sendFrame = useCallback((base64: string) => {
    wsRef.current?.sendFrame(base64)
  }, [])

  useEffect(() => {
    return () => {
      wsRef.current?.disconnect()
    }
  }, [])

  return { connect, disconnect, sendFrame }
}
