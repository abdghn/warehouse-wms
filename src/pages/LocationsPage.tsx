import { useState, useMemo } from 'react'
import {  Search, MapPin } from 'lucide-react'
import { Sidebar } from '@/components/Sidebar'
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
import { useLocations } from '@/hooks'
import type { Location } from '@/types'

const TYPE_COLORS: Record<string, string> = {
  STORAGE:   'bg-blue-100 text-blue-800',
  PICKING:   'bg-green-100 text-green-800',
  RECEIVING: 'bg-amber-100 text-amber-800',
  SHIPPING:  'bg-purple-100 text-purple-800',
}

const ITEMS_PER_PAGE = 10

export function LocationsPage() {
  const { data: locations = [], isLoading } = useLocations()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedZone, setSelectedZone] = useState('All')
  const [selectedType, setSelectedType] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const availableZones = useMemo(
    () => ['All', ...new Set(locations.map((l: Location) => l.zone))] as string[],
    [locations]
  )
  const availableTypes = useMemo(
    () => ['All', ...new Set(locations.map((l: Location) => l.type))] as string[],
    [locations]
  )

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase()
    return locations.filter((loc: Location) => {
      const matchesSearch = loc.code.toLowerCase().includes(q) || loc.zone.toLowerCase().includes(q)
      const matchesZone = selectedZone === 'All' || loc.zone === selectedZone
      const matchesType = selectedType === 'All' || loc.type === selectedType
      return matchesSearch && matchesZone && matchesType
    })
  }, [locations, searchQuery, selectedZone, selectedType])

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Topbar */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-gray-200 shrink-0">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Stock Locations</h1>
          </div>
        </div>

        {/* Scrollable content — filters + table */}
        <div className="flex-1 overflow-auto p-8 pb-4">

          {/* Filters */}
          <div className="flex gap-4 mb-8">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by code or zone…"
                className="pl-10"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1) }}
              />
            </div>
            <Select value={selectedZone} onValueChange={(v) => { setSelectedZone(v); setCurrentPage(1) }}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                {availableZones.map((z) => <SelectItem key={z} value={z}>{z}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={selectedType} onValueChange={(v) => { setSelectedType(v); setCurrentPage(1) }}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                {availableTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : paginated.length > 0 ? (
            <div className="rounded-lg border border-gray-200 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">No</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Zone</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-xs text-gray-400 font-normal">ID</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginated.map((loc, index) => (
                    <TableRow key={loc.id}>
                      <TableCell className="text-gray-500">
                        {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                      </TableCell>
                      <TableCell className="font-mono text-sm font-medium">{loc.code}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{loc.zone}</Badge>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          TYPE_COLORS[loc.type] ?? 'bg-gray-100 text-gray-800'
                        }`}>
                          {loc.type}
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-gray-400">{loc.id}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16">
              <MapPin className="h-12 w-12 text-gray-300 mb-4" />
              <p className="text-lg font-medium mb-1">No locations found</p>
              {!searchQuery && selectedZone === 'All' && selectedType === 'All' && (
                <code className="text-xs bg-gray-100 px-3 py-2 rounded mt-2 text-gray-600">
                  INSERT INTO locations (code, zone, type) VALUES (...)
                </code>
              )}
            </div>
          )}
        </div>

        {/* Pagination — di luar overflow-auto, selalu sticky di bottom */}
        {!isLoading && paginated.length > 0 && (
          <div className="flex items-center justify-between px-8 py-4 border-t border-gray-200 bg-white shrink-0">
            <p className="text-sm text-gray-600">
              Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
              {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}>Previous</Button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <Button key={i + 1} variant={currentPage === i + 1 ? 'default' : 'outline'}
                  size="sm" onClick={() => setCurrentPage(i + 1)}>{i + 1}</Button>
              ))}
              <Button variant="outline" size="sm"
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage((p) => p + 1)}>Next</Button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}