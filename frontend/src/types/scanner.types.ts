export interface BoundingBox {
  x: number
  y: number
  width: number
  height: number
}

export interface ScanResult {
  content: string
  code_type: string
  timestamp: string
  bounding_box?: BoundingBox
}

export interface ScanFrameResult {
  results: ScanResult[]
  timestamp: string
}

export interface ScanHistory {
  id: string
  user_id: string | null
  content: string
  scan_type: string
  source: 'webcam' | 'upload'
  confidence?: number
  scanned_at: string
}

// WebSocket message types
export interface WSIncomingMessage {
  type: 'frame'
  payload: string // base64 image
}

export interface WSOutgoingMessage {
  type: 'result' | 'error' | 'ack'
  payload: ScanFrameResult | string
  timestamp: string
}
