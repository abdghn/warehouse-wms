// ─── Item ────────────────────────────────────────────────────────────────────
export interface Item {
  id: number
  sku: string
  name: string
  category: string
  unit: string
  quantity: number
  created_at: string
  deleted_at: string | null
}

export interface CreateItemPayload {
  sku: string
  name: string
  category: string
  unit: string
}

export interface UpdateItemPayload {
  name?: string
  category?: string
  unit?: string
}

// ─── Location ─────────────────────────────────────────────────────────────────
export interface Location {
  id: number
  code: string
  zone: string
  type: string
  name?: string
  capacity?: number
  currentStock?: number
  status?: 'active' | 'inactive' | 'maintenance'
}

export interface CreateLocationPayload {
  code: string
  zone: string
  type: string
  name?: string
  capacity?: number
}

// ─── Stock ────────────────────────────────────────────────────────────────────
export interface Stock {
  location_id: number
  location_code: string
  qty: number
}

export interface StockTransfer {
  item_id: number
  location_id: number
  qty: number
}

export interface StockLog {
  id: number
  item_id: number
  from_location_id: number | null
  to_location_id: number | null
  qty: number
  action: 'receive' | 'transfer'
  created_at: string
}

// ─── API Response ─────────────────────────────────────────────────────────────
export interface ApiResponse<T = null> {
  success: boolean
  message: string
  data?: T
  errors?: { field: string; reason: string }[]
}

export interface PaginatedMeta {
  page: number
  limit: number
  total: number
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
}

// tambahkan di bagian Stock section
export interface ReceiveStockPayload {
  item_id: number
  location_id: number
  qty: number
}

export interface TransferStockPayload {
  item_id: number
  from_location_id: number
  to_location_id: number
  qty: number
}

export interface EnrichedStock extends Stock {
  zone: string
  type: string
}

// ─── Paginated API Response ───────────────────────────────────────────────────
export interface PaginatedApiResponse<T> extends ApiResponse<T[]> {
  meta?: PaginatedMeta
}