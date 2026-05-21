import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { barcodeService } from '@/services/barcode.service'
import { useBarcodeStore } from '@/store/qr-store'
import type { GenerateBarcodeRequest } from '@/types/barcode.types'

export function useGenerateBarcode() {
  const queryClient = useQueryClient()
  const setLastGenerated = useBarcodeStore((s) => s.setLastGenerated)

  return useMutation({
    mutationFn: (req: GenerateBarcodeRequest) => barcodeService.generate(req),
    onSuccess: (data) => {
      setLastGenerated(data)
      queryClient.invalidateQueries({ queryKey: ['barcode', 'list'] })
      toast.success('Barcode generated!')
    },
    onError: () => {
      toast.error('Failed to generate barcode')
    },
  })
}

export function useBarcodeList(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['barcode', 'list', page, pageSize],
    queryFn: () => barcodeService.list(page, pageSize),
  })
}
