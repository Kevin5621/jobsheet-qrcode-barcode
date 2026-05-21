import type { WSIncomingMessage, WSOutgoingMessage } from '@/types/scanner.types'

type MessageHandler = (msg: WSOutgoingMessage) => void
type ErrorHandler = (event: Event) => void

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:8080/ws'

export class ScannerWebSocket {
  private ws: WebSocket | null = null
  private onMessage: MessageHandler
  private onError: ErrorHandler
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private shouldReconnect = true

  constructor(onMessage: MessageHandler, onError: ErrorHandler) {
    this.onMessage = onMessage
    this.onError = onError
  }

  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) return

    this.ws = new WebSocket(`${WS_URL}/scanner`)

    this.ws.onopen = () => {
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer)
        this.reconnectTimer = null
      }
    }

    this.ws.onmessage = (event) => {
      try {
        const msg: WSOutgoingMessage = JSON.parse(event.data as string)
        this.onMessage(msg)
      } catch {
        // Discard malformed frames silently.
      }
    }

    this.ws.onerror = (event) => {
      this.onError(event)
    }

    this.ws.onclose = () => {
      if (this.shouldReconnect) {
        this.reconnectTimer = setTimeout(() => this.connect(), 3000)
      }
    }
  }

  sendFrame(base64Image: string): void {
    if (this.ws?.readyState !== WebSocket.OPEN) return
    const msg: WSIncomingMessage = { type: 'frame', payload: base64Image }
    this.ws.send(JSON.stringify(msg))
  }

  disconnect(): void {
    this.shouldReconnect = false
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
    }
    this.ws?.close()
    this.ws = null
  }

  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN
  }
}
