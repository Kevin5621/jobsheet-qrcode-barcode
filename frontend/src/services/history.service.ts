import api from './api'
import type { ApiResponse, PaginatedResponse } from '@/types/api.types'
import type { QRCode } from '@/types/qr.types'
import type { Barcode } from '@/types/barcode.types'
import type { ScanHistory } from '@/types/scanner.types'

export const historyService = {
  listScans: async (page = 1, pageSize = 20): Promise<PaginatedResponse<ScanHistory>> => {
    const { data } = await api.get<ApiResponse<PaginatedResponse<ScanHistory>>>('/history/scans', {
      params: { page, page_size: pageSize },
    })
    return data.data!
  },

  listQRCodes: async (page = 1, pageSize = 20): Promise<PaginatedResponse<QRCode>> => {
    const { data } = await api.get<ApiResponse<PaginatedResponse<QRCode>>>('/history/qr', {
      params: { page, page_size: pageSize },
    })
    return data.data!
  },

  listBarcodes: async (page = 1, pageSize = 20): Promise<PaginatedResponse<Barcode>> => {
    const { data } = await api.get<ApiResponse<PaginatedResponse<Barcode>>>('/history/barcodes', {
      params: { page, page_size: pageSize },
    })
    return data.data!
  },
}
