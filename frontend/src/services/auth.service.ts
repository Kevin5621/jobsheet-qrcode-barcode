import api from './api'
import type { ApiResponse, AuthResponse, LoginRequest, RegisterRequest, User } from '@/types/api.types'

export const authService = {
  register: async (req: RegisterRequest): Promise<AuthResponse> => {
    const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/register', req)
    return data.data!
  },

  login: async (req: LoginRequest): Promise<AuthResponse> => {
    const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/login', req)
    return data.data!
  },

  getProfile: async (): Promise<User> => {
    const { data } = await api.get<ApiResponse<User>>('/auth/me')
    return data.data!
  },
}
