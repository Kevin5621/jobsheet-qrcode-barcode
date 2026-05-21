import { create } from 'zustand'
import type { QRCode } from '@/types/qr.types'
import type { Barcode } from '@/types/barcode.types'

interface QRState {
  lastGenerated: QRCode | null
  setLastGenerated: (qr: QRCode | null) => void
}

interface BarcodeState {
  lastGenerated: Barcode | null
  setLastGenerated: (b: Barcode | null) => void
}

export const useQRStore = create<QRState>((set) => ({
  lastGenerated: null,
  setLastGenerated: (qr) => set({ lastGenerated: qr }),
}))

export const useBarcodeStore = create<BarcodeState>((set) => ({
  lastGenerated: null,
  setLastGenerated: (b) => set({ lastGenerated: b }),
}))
