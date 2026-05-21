import api from './api'
import type { ApiResponse, PaginatedResponse } from '@/types/api.types'
import type { ScanHistory, ScanFrameResult } from '@/types/scanner.types'

export const scannerService = {
  uploadScan: async (file: File): Promise<ScanFrameResult> => {
    const form = new FormData()
    form.append('image', file)
    const { data } = await api.post<ApiResponse<ScanFrameResult>>('/scanner/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.data!
  },

  listHistory: async (params?: {
    page?: number
    page_size?: number
    type?: string
    source?: string
  }): Promise<PaginatedResponse<ScanHistory>> => {
    const { data } = await api.get<ApiResponse<PaginatedResponse<ScanHistory>>>('/history/scans', {
      params,
    })
    return data.data!
  },
}
