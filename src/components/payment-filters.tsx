'use client'

import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Search,
  X,
  Users,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Filter
} from 'lucide-react'
import type { Filters } from '@/app/page'

interface PaymentFiltersProps {
  filters: Filters
  setFilters: (filters: Filters) => void
}

const YEARS = ['2024', '2025', '2026']

const MONTHS = [
  { value: '1', label: 'Enero' },
  { value: '2', label: 'Febrero' },
  { value: '3', label: 'Marzo' },
  { value: '4', label: 'Abril' },
  { value: '5', label: 'Mayo' },
  { value: '6', label: 'Junio' },
  { value: '7', label: 'Julio' },
  { value: '8', label: 'Agosto' },
  { value: '9', label: 'Septiembre' },
  { value: '10', label: 'Octubre' },
  { value: '11', label: 'Noviembre' },
  { value: '12', label: 'Diciembre' },
]

const STATUS_CONFIG = {
  all: { label: 'Todos', icon: Filter, color: 'bg-[var(--neelo-gray)]', textColor: 'text-[var(--neelo-navy)]' },
  pending: { label: 'Pendiente', icon: Clock, color: 'bg-amber-500', textColor: 'text-amber-600' },
  paid: { label: 'Pagado', icon: CheckCircle, color: 'bg-emerald-500', textColor: 'text-emerald-600' },
  overdue: { label: 'Vencido', icon: AlertTriangle, color: 'bg-red-500', textColor: 'text-red-600' },
  future: { label: 'Futuro', icon: Calendar, color: 'bg-blue-500', textColor: 'text-blue-600' },
  cancelled: { label: 'Cancelado', icon: XCircle, color: 'bg-gray-400', textColor: 'text-gray-500' },
}

export function PaymentFilters({ filters, setFilters }: PaymentFiltersProps) {
  const handleClearFilters = () => {
    setFilters({
      status: 'all',
      month: 'all',
      search: '',
      dateFrom: '',
      dateTo: '',
      year: new Date().getFullYear().toString(),
      showCollaborators: false
    })
  }

  const activeFilters = [
    filters.status !== 'all' && STATUS_CONFIG[filters.status as keyof typeof STATUS_CONFIG]?.label,
    filters.month !== 'all' && MONTHS.find(m => m.value === filters.month)?.label,
    filters.search && `"${filters.search}"`,
    filters.showCollaborators && 'Colaboradores',
    filters.year !== 'all' && filters.year !== new Date().getFullYear().toString() && filters.year,
  ].filter(Boolean)

  const hasActiveFilters = activeFilters.length > 0
  const currentStatus = STATUS_CONFIG[filters.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.all

  return (
    <div className="neelo-card overflow-hidden mb-6 animate-fade-in">
      {/* Main Filter Bar */}
      <div className="p-4 flex items-center gap-3">
        {/* Search - Primary action */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--neelo-gray-dark)]" />
          <Input
            placeholder="Buscar huésped o reserva..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="pl-10 pr-10 h-10 border-0 rounded-xl bg-[var(--neelo-cream-light)] text-sm placeholder:text-[var(--neelo-gray-dark)] focus-visible:ring-2 focus-visible:ring-[var(--neelo-navy)]"
          />
          {filters.search && (
            <button
              onClick={() => setFilters({ ...filters, search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center bg-[var(--neelo-gray)] hover:bg-[var(--neelo-gray-dark)] transition-colors"
            >
              <X className="w-3 h-3 text-[var(--neelo-navy)]" />
            </button>
          )}
        </div>

        {/* Quick Status Pills */}
        <div className="hidden lg:flex items-center gap-1.5 p-1 rounded-xl bg-[var(--neelo-cream-light)]">
          {(['all', 'pending', 'paid', 'overdue', 'future'] as const).map((status) => {
            const config = STATUS_CONFIG[status]
            const isActive = filters.status === status
            return (
              <button
                key={status}
                onClick={() => setFilters({ ...filters, status })}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${isActive
                    ? 'bg-white shadow-sm text-[var(--neelo-navy)]'
                    : 'text-[var(--neelo-text-muted)] hover:text-[var(--neelo-navy)]'
                  }`}
              >
                <span className={`w-2 h-2 rounded-full ${config.color}`} />
                {config.label}
              </button>
            )
          })}
        </div>

        {/* Mobile Status Select */}
        <div className="lg:hidden">
          <Select value={filters.status} onValueChange={(v) => setFilters({ ...filters, status: v })}>
            <SelectTrigger className="h-10 w-[130px] border-0 rounded-xl bg-[var(--neelo-cream-light)] text-sm">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${currentStatus.color}`} />
                <span>{currentStatus.label}</span>
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-xl border-0 shadow-lg">
              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                <SelectItem key={key} value={key} className="rounded-lg text-sm">
                  <span className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${config.color}`} />
                    {config.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Divider */}
        <div className="w-px h-8 bg-[var(--neelo-gray)]" />

        {/* Month Select */}
        <Select value={filters.month} onValueChange={(v) => setFilters({ ...filters, month: v })}>
          <SelectTrigger
            className={`h-10 w-[140px] border-0 rounded-xl text-sm transition-all ${filters.month !== 'all'
                ? 'bg-[var(--neelo-navy)] text-white'
                : 'bg-[var(--neelo-cream-light)] text-[var(--neelo-navy)]'
              }`}
          >
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <SelectValue placeholder="Mes" />
            </div>
          </SelectTrigger>
          <SelectContent className="rounded-xl border-0 shadow-lg max-h-64">
            <SelectItem value="all" className="rounded-lg text-sm">
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[var(--neelo-gray-dark)]" />
                Todos
              </span>
            </SelectItem>
            {MONTHS.map((m) => (
              <SelectItem key={m.value} value={m.value} className="rounded-lg text-sm">
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Year Select */}
        <Select value={filters.year} onValueChange={(v) => setFilters({ ...filters, year: v })}>
          <SelectTrigger className="h-10 w-[100px] border-0 rounded-xl bg-[var(--neelo-cream-light)] text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[var(--neelo-gray-dark)]" />
              <SelectValue placeholder="Año" />
            </div>
          </SelectTrigger>
          <SelectContent className="rounded-xl border-0 shadow-lg">
            <SelectItem value="all" className="rounded-lg text-sm">Todos</SelectItem>
            {YEARS.map((y) => (
              <SelectItem key={y} value={y} className="rounded-lg text-sm">{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Collaborators Toggle */}
        <button
          onClick={() => setFilters({ ...filters, showCollaborators: !filters.showCollaborators })}
          className={`h-10 w-10 flex items-center justify-center rounded-xl transition-all ${filters.showCollaborators
              ? 'bg-[var(--neelo-navy)] text-white'
              : 'bg-[var(--neelo-cream-light)] text-[var(--neelo-navy)] hover:bg-[var(--neelo-cream)]'
            }`}
          title="Mostrar colaboradores"
        >
          <Users className="w-4 h-4" />
        </button>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <button
            onClick={handleClearFilters}
            className="h-10 px-3 flex items-center gap-1.5 rounded-xl text-xs font-medium transition-all bg-red-50 text-red-600 hover:bg-red-100"
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Limpiar</span>
          </button>
        )}
      </div>

      {/* Active Filters Tags */}
      {hasActiveFilters && (
        <div className="px-4 pb-4 flex items-center gap-2 flex-wrap">
          <span className="text-[0.625rem] font-medium text-[var(--neelo-text-muted)] uppercase tracking-wider">
            Filtros activos:
          </span>
          {activeFilters.map((filter, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-[var(--neelo-navy)]/10 text-[var(--neelo-navy)]"
            >
              {filter}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}