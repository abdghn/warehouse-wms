import type {
  Item,
  Location,
  Stock,
  ApiResponse,
  CreateItemPayload,
  UpdateItemPayload,
  CreateLocationPayload,
  PaginatedResponse,
  PaginatedApiResponse,
} from '@/types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1'

// ─── Core fetch wrapper ───────────────────────────────────────────────────────
async function apiCall<T = null>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || `HTTP ${response.status}`)
  }
  return result as ApiResponse<T>
}

function extractData<T>(response: ApiResponse<T>): T {
  if (!response.data) throw new Error('No data in response')
  return response.data
}

// ─── Items API ────────────────────────────────────────────────────────────────
export const itemsApi = {
  async getAll(
    page = 1,
    limit = 10,
    search?: string,
    category?: string
  ): Promise<PaginatedResponse<Item>> {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    })
    if (search) params.append('search', search)
    if (category && category !== 'All') params.append('category', category)

    const response = await apiCall<Item[]>(`/items?${params}`) as PaginatedApiResponse<Item>
    const data = response.data || []
    const meta = response.meta || { page, limit, total: data.length }

    return { items: data, total: meta.total, page: meta.page, limit: meta.limit }
  },

  async getById(id: number): Promise<Item> {
    const response = await apiCall<Item>(`/items/${id}`)
    return extractData(response)
  },

  async create(payload: CreateItemPayload): Promise<Item> {
    const response = await apiCall<{ id: number }>('/items', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    const { id } = extractData(response)
    return {
      id,
      ...payload,
      quantity: 0,
      created_at: new Date().toISOString(),
      deleted_at: null,
    }
  },

  async update(id: number, payload: UpdateItemPayload): Promise<void> {
    await apiCall(`/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  async delete(id: number): Promise<void> {
    await apiCall(`/items/${id}`, { method: 'DELETE' })
  },
}

// ─── Locations API ────────────────────────────────────────────────────────────
export const locationsApi = {
  async getAll(): Promise<Location[]> {
    const response = await apiCall<Location[]>('/locations')
    return response.data || []
  },

  async getById(id: number): Promise<Location> {
    const response = await apiCall<Location>(`/locations/${id}`)
    return extractData(response)
  },

  async create(payload: CreateLocationPayload): Promise<Location> {
    const response = await apiCall<Location>('/locations', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    return extractData(response)
  },

  async update(id: number, payload: Partial<CreateLocationPayload>): Promise<void> {
    await apiCall(`/locations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  async delete(id: number): Promise<void> {
    await apiCall(`/locations/${id}`, { method: 'DELETE' })
  },
}

// ─── Stock API ────────────────────────────────────────────────────────────────
export const stockApi = {
  async getByItem(itemId: number): Promise<Stock[]> {
    const response = await apiCall<Stock[]>(`/stock/${itemId}`)
    return response.data || []
  },

  async receive(data: { item_id: number; location_id: number; qty: number }): Promise<void> {
    await apiCall('/stock/receive', { method: 'POST', body: JSON.stringify(data) })
  },

  async transfer(data: {
    item_id: number
    from_location_id: number
    to_location_id: number
    qty: number
  }): Promise<void> {
    await apiCall('/stock/transfer', { method: 'POST', body: JSON.stringify(data) })
  },
}