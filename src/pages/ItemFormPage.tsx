import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'

import { Sidebar } from '@/components/Sidebar'
import { useItem, useCreateItem, useUpdateItem } from '@/hooks'
import type { CreateItemPayload } from '@/types'

const CATEGORIES = ['Electronics', 'Furniture', 'Food', 'Clothing', 'Other']

interface FormState {
  sku: string
  name: string
  category: string
  unit: string
}

const emptyForm: FormState = { sku: '', name: '', category: '', unit: '' }

export function ItemFormPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id
  const itemId = Number(id)

  const [form, setForm] = useState<FormState>(emptyForm)
  const [errors, setErrors] = useState<Partial<FormState>>({})

  const { data: item, isLoading: isLoadingItem } = useItem(itemId)
  const createItem = useCreateItem()
  const updateItem = useUpdateItem(itemId)

  useEffect(() => {
    if (item) {
      setForm({
        sku: item.sku,
        name: item.name,
        category: item.category,
        unit: item.unit,
      })
    }
  }, [item])

  const validate = (): boolean => {
    const newErrors: Partial<FormState> = {}
    if (!form.sku.trim()) newErrors.sku = 'SKU is required'
    if (!form.name.trim()) newErrors.name = 'Name is required'
    if (!form.category) newErrors.category = 'Category is required'
    if (!form.unit.trim()) newErrors.unit = 'Unit is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    try {
      if (isEdit) {
        await updateItem.mutateAsync({
          name: form.name,
          category: form.category,
          unit: form.unit,
        })
      } else {
        await createItem.mutateAsync(form as CreateItemPayload)
      }
      navigate('/')
    } catch {
      // error sudah dihandle di hook (toast)
    }
  }

  const isPending = createItem.isPending || updateItem.isPending
  const set = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <div className="flex items-center gap-4 px-8 py-6 border-b border-gray-200 bg-white">
          <Button variant="ghost" onClick={() => navigate('/')} className="gap-2 px-0">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? 'Edit Item' : 'Create New Item'}
          </h1>
        </div>

        <div className="flex-1 overflow-auto p-8">
          {isEdit && isLoadingItem ? (
            <div className="max-w-lg space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
             <div className="max-w-2xl mx-auto"> 
              <Card className="max-w-2xl"> 
                <CardHeader>
                  <CardTitle>{isEdit ? 'Edit Item' : 'Item Details'}</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* SKU */}
                    <div className="space-y-2">
                      <Label htmlFor="sku">
                        SKU <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="sku"
                        placeholder="e.g. SKU-001"
                        value={form.sku}
                        onChange={set('sku')}
                        disabled={isEdit}
                        className={isEdit ? 'bg-gray-100 text-gray-500' : ''}
                      />
                      {errors.sku && <p className="text-xs text-red-500">{errors.sku}</p>}
                      <p className="text-xs text-gray-500">Must be unique. Cannot be changed after creation.</p>
                    </div>

                    {/* Name */}
                    <div className="space-y-2">
                      <Label htmlFor="name">
                        Item Name <span className="text-red-500">*</span>
                      </Label>
                      <Input id="name" placeholder="Enter item name" value={form.name} onChange={set('name')} />
                      {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                    </div>

                    {/* Category */}
                    <div className="space-y-2">
                      <Label>
                        Category <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={form.category}
                        onValueChange={(val) => {
                          setForm((prev) => ({ ...prev, category: val }))
                          setErrors((prev) => ({ ...prev, category: undefined }))
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {CATEGORIES.map((cat) => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.category && <p className="text-xs text-red-500">{errors.category}</p>}
                    </div>

                    {/* Unit */}
                    <div className="space-y-2">
                      <Label htmlFor="unit">
                        Unit <span className="text-red-500">*</span>
                      </Label>
                      <Input id="unit" placeholder="e.g. pcs, kg, box" value={form.unit} onChange={set('unit')} />
                      {errors.unit && <p className="text-xs text-red-500">{errors.unit}</p>}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                      <Button type="button" variant="outline" onClick={() => navigate('/')} className="flex-1">
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isPending} className="flex-1">
                        {isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                        {isEdit ? 'Update Item' : 'Create Item'}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}