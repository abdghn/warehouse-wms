import { Warehouse, LayoutDashboard, MapPin } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export function Sidebar() {
  return (
    <div className="w-60 border-r border-gray-200 bg-slate-900 flex flex-col shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-800">
        <div className="bg-indigo-600 rounded-lg p-2">
          <Warehouse className="h-6 w-6 text-white" />
        </div>
        <span className="text-xl font-bold text-white">WMS</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        <NavLink
          to="/"
          end
          className={({ isActive }: { isActive: boolean }) =>
            `w-full flex items-center gap-3 px-4 py-3 rounded-md font-medium transition-colors ${
              isActive
                ? 'bg-indigo-600 text-white'
                : 'text-gray-400 hover:bg-slate-800'
            }`
          }
        >
          <LayoutDashboard className="h-5 w-5" />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/locations"
          className={({ isActive }: { isActive: boolean }) =>
            `w-full flex items-center gap-3 px-4 py-3 rounded-md font-medium transition-colors ${
              isActive
                ? 'bg-indigo-600 text-white'
                : 'text-gray-400 hover:bg-slate-800'
            }`
          }
        >
          <MapPin className="h-5 w-5" />
          <span>Locations</span>
        </NavLink>
      </nav>

      {/* Version */}
      <div className="px-6 py-4 border-t border-slate-800">
        <p className="text-xs text-gray-500">v1.0.0</p>
      </div>
    </div>
  )
}