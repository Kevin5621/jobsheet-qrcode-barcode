import { useQuery } from '@tanstack/react-query'
import { historyService } from '@/services/history.service'

export function useScanHistory(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['history', 'scans', page, pageSize],
    queryFn: () => historyService.listScans(page, pageSize),
  })
}

export function useQRHistory(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['history', 'qr', page, pageSize],
    queryFn: () => historyService.listQRCodes(page, pageSize),
  })
}

export function useBarcodeHistory(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['history', 'barcodes', page, pageSize],
    queryFn: () => historyService.listBarcodes(page, pageSize),
  })
}
