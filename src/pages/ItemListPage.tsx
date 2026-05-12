import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Plus, Eye, Pencil, Trash2, Inbox, Loader2,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'

import { Sidebar } from '@/components/Sidebar'
import { useItems, useDeleteItem, useDebounce } from '@/hooks'
import type { Item } from '@/types'

const categories = ['All', 'Electronics', 'Furniture', 'Food', 'Clothing']
const ITEMS_PER_PAGE = 5

function getStockStatus(qty: number): 'in-stock' | 'low-stock' | 'out-of-stock' {
  if (qty <= 0) return 'out-of-stock'
  if (qty <= 10) return 'low-stock'
  return 'in-stock'
}

export function ItemListPage() {
  const navigate = useNavigate()
  const [searchInput, setSearchInput] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemToDelete, setItemToDelete] = useState<Item | null>(null)

  const debouncedSearch = useDebounce(searchInput, 300)

  const { data, isLoading } = useItems({
    page: currentPage,
    limit: ITEMS_PER_PAGE,
    search: debouncedSearch,
    category: selectedCategory,
  })

  const deleteItem = useDeleteItem()

  const items = data?.items ?? []
  const total = data?.total ?? 0
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE)

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return
    try {
      await deleteItem.mutateAsync(itemToDelete.id)
      setItemToDelete(null)
    } catch {
      // error sudah dihandle di hook (toast)
    }
  }

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Topbar */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-gray-200 bg-white shrink-0">
          <h1 className="text-2xl font-bold text-gray-900">Item List</h1>
          <Button onClick={() => navigate('/items/create')} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
        </div>

        {/* Scrollable content — filter + table */}
        <div className="flex-1 overflow-auto p-8 pb-4">

          {/* Filter Bar */}
          <div className="flex gap-4 mb-8">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name or SKU..."
                className="pl-10"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value)
                  setCurrentPage(1)
                }}
              />
            </div>
            <Select
              value={selectedCategory}
              onValueChange={(val) => { setSelectedCategory(val); setCurrentPage(1) }}
            >
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="rounded-lg border border-gray-200 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">No</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead>Stock Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item, index) => {
                    const status = getStockStatus(item.quantity ?? 0)
                    return (
                      <TableRow key={item.id}>
                        <TableCell>{(currentPage - 1) * ITEMS_PER_PAGE + index + 1}</TableCell>
                        <TableCell className="font-medium">{item.sku}</TableCell>
                        <TableCell>{item.name}</TableCell>
                        <TableCell>{item.category}</TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              status === 'in-stock' ? 'success'
                                : status === 'low-stock' ? 'warning'
                                  : 'destructive'
                            }
                          >
                            {status === 'in-stock' ? 'In Stock'
                              : status === 'low-stock' ? 'Low Stock'
                                : 'Out of Stock'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="ghost" onClick={() => navigate(`/items/${item.id}`)} className="gap-1">
                              <Eye className="h-4 w-4" /> View
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => navigate(`/items/${item.id}/edit`)} className="gap-1">
                              <Pencil className="h-4 w-4" /> Edit
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setItemToDelete(item)} className="gap-1 text-red-600 hover:text-red-700">
                              <Trash2 className="h-4 w-4" /> Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16">
              <Inbox className="h-12 w-12 text-gray-300 mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-1">No items found</p>
              <p className="text-sm text-gray-600 mb-6">Try adjusting your search or add a new item</p>
              <Button onClick={() => navigate('/items/create')}>Add Item</Button>
            </div>
          )}
        </div>

        {/* Pagination — di luar overflow-auto, selalu sticky di bottom */}
        {!isLoading && items.length > 0 && (
          <div className="flex items-center justify-between px-8 py-4 border-t border-gray-200 bg-white shrink-0">
            <p className="text-sm text-gray-600">
              Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
              {Math.min(currentPage * ITEMS_PER_PAGE, total)} of {total} items
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
              >
                Previous
              </Button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <Button
                  key={i + 1}
                  variant={currentPage === i + 1 ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}

      </div>

      {/* Delete Dialog */}
      {itemToDelete && (
        <AlertDialog open={!!itemToDelete} onOpenChange={() => setItemToDelete(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Item</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete{' '}
                <span className="font-semibold text-gray-900">{itemToDelete.sku}</span>? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel asChild>
                <Button variant="outline">Cancel</Button>
              </AlertDialogCancel>
              <Button variant="destructive" onClick={handleConfirmDelete} disabled={deleteItem.isPending}>
                {deleteItem.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Delete
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  )
}