import api from './api'
import type { ApiResponse, PaginatedResponse } from '@/types/api.types'
import type { QRCode, GenerateQRRequest } from '@/types/qr.types'

export const qrService = {
  generate: async (req: GenerateQRRequest): Promise<QRCode> => {
    const { data } = await api.post<ApiResponse<QRCode>>('/qr/generate', req)
    return data.data!
  },

  getById: async (id: string): Promise<QRCode> => {
    const { data } = await api.get<ApiResponse<QRCode>>(`/qr/${id}`)
    return data.data!
  },

  list: async (page = 1, pageSize = 20): Promise<PaginatedResponse<QRCode>> => {
    const { data } = await api.get<ApiResponse<PaginatedResponse<QRCode>>>('/qr', {
      params: { page, page_size: pageSize },
    })
    return data.data!
  },
}
