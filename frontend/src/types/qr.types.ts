export interface QRCode {
  id: string
  user_id: string | null
  content: string
  format: string
  size: number
  image_path: string
  svg_path: string
  metadata: Record<string, unknown>
  created_at: string
}

export interface GenerateQRRequest {
  content: string
  size?: number
  format?: 'png' | 'svg'
}

export interface GenerateQRResponse extends QRCode {}
