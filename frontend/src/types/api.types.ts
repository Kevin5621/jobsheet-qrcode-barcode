// ─── API response envelope ───────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// ─── Pagination ───────────────────────────────────────────────
export interface PaginatedResponse<T> {
  items: T[]
  total_count: number
  page: number
  page_size: number
}

// ─── Auth ────────────────────────────────────────────────────
export interface User {
  id: string
  name: string
  email: string
  role: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
}
