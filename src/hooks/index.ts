import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { itemsApi, locationsApi, stockApi } from '@/services/api'
import type { CreateItemPayload, UpdateItemPayload, CreateLocationPayload, Item, PaginatedResponse, ReceiveStockPayload, TransferStockPayload } from '@/types'

// ─── Query Keys ───────────────────────────────────────────────────────────────
export const queryKeys = {
  items: (page: number, limit: number, search: string, category: string) =>
    ['items', { page, limit, search, category }] as const,
  item: (id: number) => ['items', id] as const,
  stock: (itemId: number) => ['stock', itemId] as const,
  locations: () => ['locations'] as const,
}

// ─── useItems ─────────────────────────────────────────────────────────────────
export function useItems(params: {
  page: number
  limit: number
  search: string
  category: string
}) {
  return useQuery({
    queryKey: queryKeys.items(params.page, params.limit, params.search, params.category),
    queryFn: () => itemsApi.getAll(params.page, params.limit, params.search, params.category),
    placeholderData: (prev: PaginatedResponse<Item> | undefined) => prev,
  })
}

// ─── useItem (single) ─────────────────────────────────────────────────────────
export function useItem(id: number) {
  return useQuery({
    queryKey: queryKeys.item(id),
    queryFn: () => itemsApi.getById(id),
    enabled: !!id,
  })
}

// ─── useCreateItem ────────────────────────────────────────────────────────────
export function useCreateItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateItemPayload) => itemsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] })
      toast.success('Item created successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create item')
    },
  })
}

// ─── useUpdateItem ────────────────────────────────────────────────────────────
export function useUpdateItem(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateItemPayload) => itemsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] })
      queryClient.invalidateQueries({ queryKey: queryKeys.item(id) })
      toast.success('Item updated successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update item')
    },
  })
}

// ─── useDeleteItem ────────────────────────────────────────────────────────────
export function useDeleteItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => itemsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] })
      toast.success('Item deleted successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete item')
    },
  })
}

// ─── useStock ─────────────────────────────────────────────────────────────────
export function useStock(itemId: number) {
  return useQuery({
    queryKey: queryKeys.stock(itemId),
    queryFn: () => stockApi.getByItem(itemId),
    enabled: !!itemId,
  })
}

// ─── useLocations ─────────────────────────────────────────────────────────────
export function useLocations() {
  return useQuery({
    queryKey: queryKeys.locations(),
    queryFn: () => locationsApi.getAll(),
  })
}

// ─── useCreateLocation ────────────────────────────────────────────────────────
export function useCreateLocation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateLocationPayload) => locationsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.locations() })
      toast.success('Location created successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create location')
    },
  })
}

// ─── useUpdateLocation ────────────────────────────────────────────────────────
export function useUpdateLocation(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: Partial<CreateLocationPayload>) => locationsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.locations() })
      toast.success('Location updated successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update location')
    },
  })
}

// ─── useDeleteLocation ────────────────────────────────────────────────────────
export function useDeleteLocation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => locationsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.locations() })
      toast.success('Location deleted successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete location')
    },
  })
}

export function useReceiveStock() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ReceiveStockPayload) => stockApi.receive(payload),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stock(vars.item_id) })
      toast.success('Stock received')
    },
    onError: (error: Error) => toast.error(error.message || 'Failed to receive stock'),
  })
}

export function useTransferStock() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: TransferStockPayload) => stockApi.transfer(payload),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.stock(vars.item_id) })
      toast.success('Stock transferred')
    },
    onError: (error: Error) => toast.error(error.message || 'Failed to transfer stock'),
  })
}

// ─── useDebounce ──────────────────────────────────────────────────────────────
import { useState, useEffect } from 'react'

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}