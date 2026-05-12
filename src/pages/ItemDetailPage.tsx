import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, RotateCw, Download, ArrowLeftRight, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Sidebar } from '@/components/Sidebar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle,
} from '@/components/ui/sheet'
import { useItem, useStock, useReceiveStock, useTransferStock, useLocations } from '@/hooks'
import type { Stock, Location, ReceiveStockPayload, TransferStockPayload, EnrichedStock } from '@/types'

// ─── Receive Sheet ────────────────────────────────────────────────────────────
function ReceiveSheet({
  open, onOpenChange, itemId,
}: { open: boolean; onOpenChange: (v: boolean) => void; itemId: number }) {
  const [locationId, setLocationId] = useState('')
  const [qty, setQty] = useState('')
  const { data: locations = [] } = useLocations()
  const receiveMutation = useReceiveStock()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!locationId || Number(qty) <= 0) return
    const payload: ReceiveStockPayload = {
      item_id: itemId,
      location_id: Number(locationId),
      qty: Number(qty),
    }
    await receiveMutation.mutateAsync(payload)
    onOpenChange(false)
    setLocationId('')
    setQty('')
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right">
        <SheetHeader className="mb-6">
          <SheetTitle>Receive Stock</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pb-24">
          <div className="space-y-2">
            <Label>Location <span className="text-red-500">*</span></Label>
            <Select value={locationId} onValueChange={setLocationId}>
              <SelectTrigger><SelectValue placeholder="Select location" /></SelectTrigger>
              <SelectContent>
                {locations.map((loc: Location) => (
                  <SelectItem key={loc.id} value={String(loc.id)}>
                    {loc.code} — {loc.zone} ({loc.type})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Quantity <span className="text-red-500">*</span></Label>
            <Input type="number" min="1" placeholder="e.g. 100"
              value={qty} onChange={(e) => setQty(e.target.value)} />
            <p className="text-xs text-gray-500">
              Quantity will be added on top of existing stock at that location.
            </p>
          </div>
          <SheetFooter className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t">
            <Button type="button" variant="outline" className="flex-1"
              onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={receiveMutation.isPending} className="flex-1">
              {receiveMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Receive
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}

// ─── Transfer Sheet ───────────────────────────────────────────────────────────
function TransferSheet({
  open, onOpenChange, itemId,
}: { open: boolean; onOpenChange: (v: boolean) => void; itemId: number }) {
  const [fromId, setFromId] = useState('')
  const [toId, setToId] = useState('')
  const [qty, setQty] = useState('')
  const { data: stock = [] } = useStock(itemId)
  const { data: locations = [] } = useLocations()
  const transferMutation = useTransferStock()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fromId || !toId || fromId === toId || Number(qty) <= 0) return
    
    // Validate sufficient stock available
    const fromStock = stock.find((s: Stock) => s.location_id === Number(fromId))
    const transferQty = Number(qty)
    
    if (!fromStock || transferQty > fromStock.qty) {
      toast.error(`Insufficient stock. Available: ${fromStock?.qty || 0}`)
      return
    }
    
    const payload: TransferStockPayload = {
      item_id: itemId,
      from_location_id: Number(fromId),
      to_location_id: Number(toId),
      qty: transferQty,
    }
    await transferMutation.mutateAsync(payload)
    onOpenChange(false)
    setFromId(''); setToId(''); setQty('')
  }

  const fromStock = stock.find((s: Stock) => s.location_id === Number(fromId))

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right">
        <SheetHeader className="mb-6">
          <SheetTitle>Transfer Stock</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pb-24">
          <div className="space-y-2">
            <Label>From Location <span className="text-red-500">*</span></Label>
            <Select value={fromId} onValueChange={setFromId}>
              <SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger>
              <SelectContent>
                {stock.map((s: Stock) => (
                  <SelectItem key={s.location_id} value={String(s.location_id)}>
                    {s.location_code} (available: {s.qty})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fromStock && (
              <p className="text-xs text-gray-500">Available: {fromStock.qty} units</p>
            )}
          </div>
          <div className="space-y-2">
            <Label>To Location <span className="text-red-500">*</span></Label>
            <Select value={toId} onValueChange={setToId}>
              <SelectTrigger><SelectValue placeholder="Select destination" /></SelectTrigger>
              <SelectContent>
                {locations
                  .filter((l: Location) => String(l.id) !== fromId)
                  .map((loc: Location) => (
                    <SelectItem key={loc.id} value={String(loc.id)}>
                      {loc.code} — {loc.zone} ({loc.type})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Quantity <span className="text-red-500">*</span></Label>
            <Input type="number" min="1" placeholder="e.g. 30"
              value={qty} onChange={(e) => setQty(e.target.value)} />
            <p className="text-xs text-gray-500">
              Transfer is atomic — rolls back automatically if stock is insufficient.
            </p>
          </div>
          <SheetFooter className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t">
            <Button type="button" variant="outline" className="flex-1"
              onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={transferMutation.isPending} className="flex-1">
              {transferMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Transfer
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}

// ─── Main Detail Page ─────────────────────────────────────────────────────────
export function ItemDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const itemId = Number(id)

  const { data: item, isLoading: isLoadingItem, isError } = useItem(itemId)
  const { data: stock = [], isLoading: isLoadingStock, refetch: refetchStock } = useStock(itemId)
  const { data: locations = [] } = useLocations()

  const [receiveOpen, setReceiveOpen] = useState(false)
  const [transferOpen, setTransferOpen] = useState(false)

  const totalQty = stock.reduce((sum: number, s: Stock) => sum + s.qty, 0)

const enrichedStock = stock.map((s: Stock): EnrichedStock => {
  const loc = locations.find((l: Location) => l.id === s.location_id)
  return {
    ...s,
    zone: loc?.zone ?? '-',
    type: loc?.type ?? '-',
  }
})

  if (isLoadingItem) {
    return (
      <div className="flex h-screen bg-white">
        <Sidebar />
        <div className="flex-1 p-8 space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    )
  }

  if (isError || !item) {
    return (
      <div className="flex h-screen bg-white">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-lg font-medium text-gray-900 mb-2">Item not found</p>
            <Button onClick={() => navigate('/items')}>Back to Dashboard</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-gray-200">
          <Button variant="ghost" onClick={() => navigate('/items')} className="gap-2 px-0">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Button>
          <Button onClick={() => navigate(`/items/${itemId}/edit`)} className="gap-2">
            <Pencil className="h-4 w-4" /> Edit
          </Button>
        </div>

        <div className="flex-1 overflow-auto p-8 space-y-8">
          {/* Item Info Card */}
          <Card>
            <CardHeader><CardTitle>Item Information</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-6">
                {[
                  ['SKU', item.sku],
                  ['Name', item.name],
                  ['Category', item.category],
                  ['Unit', item.unit],
                  ['Total Stock', totalQty],
                  ['Created', new Date(item.created_at).toLocaleString('en-GB', {
                    day: '2-digit', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit',
                  })],
                ].map(([label, value]) => (
                  <div key={label as string}>
                    <p className="text-sm text-gray-500 mb-1">{label}</p>
                    <p className="font-medium">{value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t">
                <Badge>{item.category}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Stock by Location */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Stock by Location</CardTitle>
              <div className="flex gap-2">
                <Button size="sm" variant="outline"
                  onClick={() => refetchStock()} disabled={isLoadingStock}>
                  <RotateCw className={`h-4 w-4 ${isLoadingStock ? 'animate-spin' : ''}`} />
                </Button>
                <Button size="sm" variant="outline" onClick={() => setReceiveOpen(true)}>
                  <Download className="h-4 w-4 mr-1" /> Receive
                </Button>
                <Button size="sm" variant="outline"
                  onClick={() => setTransferOpen(true)} disabled={stock.length === 0}>
                  <ArrowLeftRight className="h-4 w-4 mr-1" /> Transfer
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingStock ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
                </div>
              ) : enrichedStock.length > 0 ? (
                <div className="rounded-lg border border-gray-200 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Location Code</TableHead>
                        <TableHead>Zone</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Quantity</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {enrichedStock.map((s: EnrichedStock) => (
                        <TableRow key={s.location_id}>
                          <TableCell className="font-mono text-sm">{s.location_code}</TableCell>
                          <TableCell>{s.zone}</TableCell>
                          <TableCell>{s.type}</TableCell>
                          <TableCell className="font-medium">{s.qty} {item.unit}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <p className="text-sm text-gray-500 py-6 text-center">
                  No stock records yet. Use Receive to add stock to a location.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ReceiveSheet open={receiveOpen} onOpenChange={setReceiveOpen} itemId={itemId} />
      <TransferSheet open={transferOpen} onOpenChange={setTransferOpen} itemId={itemId} />
    </div>
  )
}