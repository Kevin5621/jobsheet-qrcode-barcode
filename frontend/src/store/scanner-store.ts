import { create } from 'zustand'
import type { ScanResult } from '@/types/scanner.types'

type ScannerStatus = 'idle' | 'scanning' | 'paused' | 'error'

interface ScannerState {
  status: ScannerStatus
  results: ScanResult[]
  error: string | null
  setStatus: (s: ScannerStatus) => void
  addResults: (r: ScanResult[]) => void
  clearResults: () => void
  setError: (e: string | null) => void
}

export const useScannerStore = create<ScannerState>((set) => ({
  status: 'idle',
  results: [],
  error: null,
  setStatus: (status) => set({ status }),
  addResults: (newResults) =>
    set((state) => ({
      results: [...newResults, ...state.results].slice(0, 100),
    })),
  clearResults: () => set({ results: [] }),
  setError: (error) => set({ error }),
}))
