import { Routes, Route, Navigate } from 'react-router-dom'
import { ItemListPage } from './pages/ItemListPage'
import { ItemDetailPage } from './pages/ItemDetailPage'
import { ItemFormPage } from './pages/ItemFormPage'
import { LocationsPage } from './pages/LocationsPage'

export function App() {
  return (
    <Routes>
      {/* Redirect root ke /items */}
      <Route path="/" element={<Navigate to="/items" replace />} />

      {/* ── Items ─────────────────────────────────────────── */}
      <Route path="/items" element={<ItemListPage />} />
      <Route path="/items/create" element={<ItemFormPage />} />
      <Route path="/items/:id" element={<ItemDetailPage />} />
      <Route path="/items/:id/edit" element={<ItemFormPage />} />

      {/* ── Locations ─────────────────────────────────────── */}
      <Route path="/locations" element={<LocationsPage />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/items" replace />} />
    </Routes>
  )
}