import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { qrService } from '@/services/qr.service'
import { useQRStore } from '@/store/qr-store'
import type { GenerateQRRequest } from '@/types/qr.types'

export function useGenerateQR() {
  const queryClient = useQueryClient()
  const setLastGenerated = useQRStore((s) => s.setLastGenerated)

  return useMutation({
    mutationFn: (req: GenerateQRRequest) => qrService.generate(req),
    onSuccess: (data) => {
      setLastGenerated(data)
      queryClient.invalidateQueries({ queryKey: ['qr', 'list'] })
      toast.success('QR code generated!')
    },
    onError: () => {
      toast.error('Failed to generate QR code')
    },
  })
}

export function useQRList(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['qr', 'list', page, pageSize],
    queryFn: () => qrService.list(page, pageSize),
  })
}

export function useQRById(id: string) {
  return useQuery({
    queryKey: ['qr', id],
    queryFn: () => qrService.getById(id),
    enabled: !!id,
  })
}
