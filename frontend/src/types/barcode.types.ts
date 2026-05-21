export type BarcodeFormat = 'CODE128' | 'EAN13' | 'UPC-A' | 'CODE39'

export interface Barcode {
  id: string
  user_id: string | null
  content: string
  barcode_type: BarcodeFormat
  format: string
  image_path: string
  svg_path: string
  metadata: Record<string, unknown>
  created_at: string
}

export interface GenerateBarcodeRequest {
  content: string
  barcode_type?: BarcodeFormat
  format?: 'png' | 'svg'
}

export const BARCODE_FORMATS: BarcodeFormat[] = ['CODE128', 'EAN13', 'UPC-A', 'CODE39']
