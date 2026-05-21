import api from './api'
import type { ApiResponse, PaginatedResponse } from '@/types/api.types'
import type { Barcode, GenerateBarcodeRequest } from '@/types/barcode.types'

export const barcodeService = {
  generate: async (req: GenerateBarcodeRequest): Promise<Barcode> => {
    const { data } = await api.post<ApiResponse<Barcode>>('/barcode/generate', req)
    return data.data!
  },

  getById: async (id: string): Promise<Barcode> => {
    const { data } = await api.get<ApiResponse<Barcode>>(`/barcode/${id}`)
    return data.data!
  },

  list: async (page = 1, pageSize = 20): Promise<PaginatedResponse<Barcode>> => {
    const { data } = await api.get<ApiResponse<PaginatedResponse<Barcode>>>('/barcode', {
      params: { page, page_size: pageSize },
    })
    return data.data!
  },
}
