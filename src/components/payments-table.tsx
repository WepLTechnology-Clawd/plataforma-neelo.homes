'use client'

import { useState, useEffect } from 'react'
import {
  CheckCircle,
  Clock,
  XCircle,
  AlertTriangle,
  Building2,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  Square,
  CheckSquare,
  MoreHorizontal,
  Calendar,
  User,
  Euro,
  Sparkles,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Trash2
} from 'lucide-react'
import type { PaymentWithDetails } from '@/app/page'

interface PaymentsTableProps {
  payments: PaymentWithDetails[]
  loading: boolean
  onEdit: (payment: PaymentWithDetails) => void
  onStatusChange: (id: string, status: string) => void
  selectedPayments: Set<string>
  onSelectionChange: (paymentId: string, selected: boolean) => void
  onSelectAll: (selected: boolean) => void
  customersWithToken: Set<string>
  onDeleteMultiple: () => void
}

const formatCurrency = (amount: number | null) => {
  if (amount === null) return '—'
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return {
    day: date.getDate(),
    month: date.toLocaleDateString('es-ES', { month: 'short' }),
    year: date.getFullYear()
  }
}

const getStatusConfig = (status: string | null, paymentDate: string) => {
  // Normalize status to lowercase for case-insensitive comparison
  const normalizedStatus = status?.toLowerCase() || null

  // Get current month boundaries
  const today = new Date()
  const currentYear = today.getFullYear()
  const currentMonth = today.getMonth()

  // First day of current month
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1)
  // First day of next month
  const firstDayOfNextMonth = new Date(currentYear, currentMonth + 1, 1)

  const paymentDateObj = new Date(paymentDate)

  // Determine if payment is in past months, current month, or future months
  const isCurrentMonth = paymentDateObj >= firstDayOfMonth && paymentDateObj < firstDayOfNextMonth
  const isPastMonth = paymentDateObj < firstDayOfMonth
  const isFutureMonth = paymentDateObj >= firstDayOfNextMonth

  // Vencido: pending + past months
  if (normalizedStatus === 'pending' && isPastMonth) {
    return {
      label: 'Vencido',
      icon: AlertTriangle,
      bgClass: 'bg-red-50',
      textClass: 'text-red-700',
      dotClass: 'bg-red-500',
      ringClass: 'ring-red-200'
    }
  }

  // Futuro: pending + future months
  if (normalizedStatus === 'pending' && isFutureMonth) {
    return {
      label: 'Futuro',
      icon: Calendar,
      bgClass: 'bg-blue-50',
      textClass: 'text-blue-700',
      dotClass: 'bg-blue-500',
      ringClass: 'ring-blue-200'
    }
  }

  switch (normalizedStatus) {
    case 'paid':
      return {
        label: 'Pagado',
        icon: CheckCircle,
        bgClass: 'bg-emerald-50',
        textClass: 'text-emerald-700',
        dotClass: 'bg-emerald-500',
        ringClass: 'ring-emerald-200'
      }
    case 'pending':
      // Pendiente: pending + current month
      return {
        label: 'Pendiente',
        icon: Clock,
        bgClass: 'bg-amber-50',
        textClass: 'text-amber-700',
        dotClass: 'bg-amber-500',
        ringClass: 'ring-amber-200'
      }
    case 'cancelled':
      return {
        label: 'Cancelado',
        icon: XCircle,
        bgClass: 'bg-gray-100',
        textClass: 'text-gray-600',
        dotClass: 'bg-gray-400',
        ringClass: 'ring-gray-200'
      }
    default:
      return {
        label: status || 'Sin estado',
        icon: Clock,
        bgClass: 'bg-gray-100',
        textClass: 'text-gray-600',
        dotClass: 'bg-gray-400',
        ringClass: 'ring-gray-200'
      }
  }
}

const ITEMS_PER_PAGE = 25

type SortColumn = 'date' | 'guest' | 'property' | 'payment_number' | 'amount' | 'status'
type SortDirection = 'asc' | 'desc'

interface SortConfig {
  column: SortColumn
  direction: SortDirection
}

export function PaymentsTable({
  payments,
  loading,
  onEdit,
  onStatusChange,
  selectedPayments,
  onSelectionChange,
  onSelectAll,
  customersWithToken,
  onDeleteMultiple
}: PaymentsTableProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null)

  useEffect(() => {
    setCurrentPage(1)
  }, [payments.length])

  // Sorting function
  const handleSort = (column: SortColumn) => {
    setSortConfig(prev => {
      if (prev?.column === column) {
        // Toggle direction or reset
        if (prev.direction === 'asc') {
          return { column, direction: 'desc' }
        } else {
          return null // Reset sorting
        }
      }
      return { column, direction: 'asc' }
    })
    setCurrentPage(1) // Reset to first page when sorting
  }

  // Get sort icon for a column
  const getSortIcon = (column: SortColumn) => {
    if (sortConfig?.column !== column) {
      return <ArrowUpDown className="w-3 h-3 opacity-40" />
    }
    if (sortConfig.direction === 'asc') {
      return <ArrowUp className="w-3 h-3" />
    }
    return <ArrowDown className="w-3 h-3" />
  }

  // Sort payments
  const sortedPayments = [...payments].sort((a, b) => {
    if (!sortConfig) return 0

    const { column, direction } = sortConfig
    const multiplier = direction === 'asc' ? 1 : -1

    switch (column) {
      case 'date':
        return multiplier * (new Date(a.payment_date).getTime() - new Date(b.payment_date).getTime())
      case 'guest':
        return multiplier * (a.guest_name || '').localeCompare(b.guest_name || '')
      case 'property':
        return multiplier * (a.listing_nickname || '').localeCompare(b.listing_nickname || '')
      case 'payment_number':
        return multiplier * ((a.payment_number || 0) - (b.payment_number || 0))
      case 'amount':
        return multiplier * ((a.payment_total || 0) - (b.payment_total || 0))
      case 'status': {
        // Order: Vencido > Pendiente > Futuro > Pagado > Cancelado
        const getStatusOrder = (payment: PaymentWithDetails) => {
          const status = payment.status?.toLowerCase()
          const paymentDate = new Date(payment.payment_date)
          const today = new Date()
          const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
          const firstDayOfNextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1)

          if (status === 'paid') return 4
          if (status === 'cancelled') return 5
          if (status === 'pending') {
            if (paymentDate < firstDayOfMonth) return 1 // Vencido
            if (paymentDate >= firstDayOfNextMonth) return 3 // Futuro
            return 2 // Pendiente
          }
          return 6
        }
        return multiplier * (getStatusOrder(a) - getStatusOrder(b))
      }
      default:
        return 0
    }
  })

  const totalPages = Math.ceil(sortedPayments.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const currentPayments = sortedPayments.slice(startIndex, endIndex)

  const allCurrentSelected = currentPayments.length > 0 && currentPayments.every(p => selectedPayments.has(p.id))
  const someSelected = selectedPayments.size > 0

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }

  if (loading) {
    return (
      <div className="neelo-card overflow-hidden animate-fade-in">
        <div className="px-5 py-4 border-b border-[var(--neelo-gray)]">
          <div className="h-5 w-24 rounded neelo-skeleton" />
        </div>
        <div className="divide-y divide-[var(--neelo-gray)]">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="px-5 py-4 flex items-center gap-4">
              <div className="w-5 h-5 rounded neelo-skeleton" />
              <div className="w-11 h-11 rounded-xl neelo-skeleton" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 rounded neelo-skeleton" />
                <div className="h-3 w-24 rounded neelo-skeleton" />
              </div>
              <div className="h-6 w-20 rounded-full neelo-skeleton" />
              <div className="h-5 w-20 rounded neelo-skeleton" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (payments.length === 0) {
    return (
      <div className="neelo-card p-12 text-center animate-fade-in">
        <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-[var(--neelo-cream)]">
          <CreditCard className="w-7 h-7 text-[var(--neelo-navy)]" />
        </div>
        <h3 className="text-base font-semibold text-[var(--neelo-navy)] mb-1">No hay pagos</h3>
        <p className="text-sm text-[var(--neelo-text-muted)]">Ajusta los filtros para ver resultados</p>
      </div>
    )
  }

  return (
    <div className="neelo-card overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="px-5 py-3 flex items-center justify-between border-b border-[var(--neelo-gray)] bg-white">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-[var(--neelo-navy)]">
            {payments.length} pagos
          </span>
          {someSelected && (
            <span className="text-xs text-[var(--neelo-text-muted)]">
              · {selectedPayments.size} seleccionados
            </span>
          )}
        </div>

        {/* Selection Actions */}
        {someSelected && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onSelectAll(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--neelo-text-muted)] hover:text-[var(--neelo-navy)] hover:bg-[var(--neelo-cream-light)] transition-colors"
            >
              Deseleccionar
            </button>
            <button
              onClick={onDeleteMultiple}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500 text-white hover:bg-red-600 transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Eliminar
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-[var(--neelo-cream-light)] border-b border-[var(--neelo-gray)]">
              <th className="w-12 px-4 py-3">
                <button
                  onClick={() => onSelectAll(!allCurrentSelected)}
                  className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${allCurrentSelected
                      ? 'text-[var(--neelo-navy)]'
                      : 'text-[var(--neelo-gray-dark)] hover:text-[var(--neelo-navy)]'
                    }`}
                >
                  {allCurrentSelected ? (
                    <CheckSquare className="w-[18px] h-[18px]" />
                  ) : (
                    <Square className="w-[18px] h-[18px]" />
                  )}
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('date')}
                  className={`inline-flex items-center gap-1.5 text-[0.625rem] font-semibold uppercase tracking-wider transition-colors hover:text-[var(--neelo-navy)] ${
                    sortConfig?.column === 'date' ? 'text-[var(--neelo-navy)]' : 'text-[var(--neelo-text-muted)]'
                  }`}
                >
                  Fecha
                  {getSortIcon('date')}
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('guest')}
                  className={`inline-flex items-center gap-1.5 text-[0.625rem] font-semibold uppercase tracking-wider transition-colors hover:text-[var(--neelo-navy)] ${
                    sortConfig?.column === 'guest' ? 'text-[var(--neelo-navy)]' : 'text-[var(--neelo-text-muted)]'
                  }`}
                >
                  Huésped
                  {getSortIcon('guest')}
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('property')}
                  className={`inline-flex items-center gap-1.5 text-[0.625rem] font-semibold uppercase tracking-wider transition-colors hover:text-[var(--neelo-navy)] ${
                    sortConfig?.column === 'property' ? 'text-[var(--neelo-navy)]' : 'text-[var(--neelo-text-muted)]'
                  }`}
                >
                  Propiedad
                  {getSortIcon('property')}
                </button>
              </th>
              <th className="px-4 py-3 text-center">
                <button
                  onClick={() => handleSort('payment_number')}
                  className={`inline-flex items-center gap-1.5 text-[0.625rem] font-semibold uppercase tracking-wider transition-colors hover:text-[var(--neelo-navy)] ${
                    sortConfig?.column === 'payment_number' ? 'text-[var(--neelo-navy)]' : 'text-[var(--neelo-text-muted)]'
                  }`}
                >
                  Nº
                  {getSortIcon('payment_number')}
                </button>
              </th>
              <th className="px-4 py-3 text-right">
                <button
                  onClick={() => handleSort('amount')}
                  className={`inline-flex items-center gap-1.5 text-[0.625rem] font-semibold uppercase tracking-wider transition-colors hover:text-[var(--neelo-navy)] ${
                    sortConfig?.column === 'amount' ? 'text-[var(--neelo-navy)]' : 'text-[var(--neelo-text-muted)]'
                  }`}
                >
                  Importe
                  {getSortIcon('amount')}
                </button>
              </th>
              <th className="px-4 py-3 text-center">
                <button
                  onClick={() => handleSort('status')}
                  className={`inline-flex items-center gap-1.5 text-[0.625rem] font-semibold uppercase tracking-wider transition-colors hover:text-[var(--neelo-navy)] ${
                    sortConfig?.column === 'status' ? 'text-[var(--neelo-navy)]' : 'text-[var(--neelo-text-muted)]'
                  }`}
                >
                  Estado
                  {getSortIcon('status')}
                </button>
              </th>
              <th className="w-12 px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--neelo-gray)]">
            {currentPayments.map((payment) => {
              const statusConfig = getStatusConfig(payment.status, payment.payment_date)
              const date = formatDate(payment.payment_date)
              const isSelected = selectedPayments.has(payment.id)
              const StatusIcon = statusConfig.icon

              return (
                <tr
                  key={payment.id}
                  onClick={() => onEdit(payment)}
                  className={`group cursor-pointer transition-colors ${isSelected
                      ? 'bg-[var(--neelo-cream-light)]'
                      : 'bg-white hover:bg-[var(--neelo-cream-light)]/50'
                    }`}
                >
                  {/* Checkbox */}
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onSelectionChange(payment.id, !isSelected)}
                      className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${isSelected
                          ? 'text-[var(--neelo-navy)]'
                          : 'text-[var(--neelo-gray-dark)] hover:text-[var(--neelo-navy)]'
                        }`}
                    >
                      {isSelected ? (
                        <CheckSquare className="w-[18px] h-[18px]" />
                      ) : (
                        <Square className="w-[18px] h-[18px]" />
                      )}
                    </button>
                  </td>

                  {/* Date */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl flex flex-col items-center justify-center bg-[var(--neelo-cream)] group-hover:bg-white transition-colors">
                        <span className="text-base font-bold text-[var(--neelo-navy)] leading-none">
                          {date.day}
                        </span>
                        <span className="text-[0.625rem] font-medium text-[var(--neelo-text-muted)] uppercase">
                          {date.month}
                        </span>
                      </div>
                      <span className="text-xs text-[var(--neelo-text-muted)]">{date.year}</span>
                    </div>
                  </td>

                  {/* Guest */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold bg-gradient-to-br from-[var(--neelo-navy)] to-[var(--neelo-navy-light)] text-white">
                        {payment.guest_name?.charAt(0).toUpperCase() || '?'}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-medium text-[var(--neelo-navy)] truncate max-w-[160px]">
                            {payment.guest_name || '—'}
                          </p>
                          {customersWithToken.has(payment.external_guest_id || '') && (
                            <CreditCard className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-[0.625rem] font-mono text-[var(--neelo-text-muted)]">
                          #{payment.external_reservation_id?.slice(-6)}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Property */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[var(--neelo-gray-dark)] flex-shrink-0" />
                      <span className="text-sm text-[var(--neelo-navy)] truncate max-w-[140px]">
                        {payment.listing_nickname || '—'}
                      </span>
                    </div>
                  </td>

                  {/* Payment Number */}
                  <td className="px-4 py-3 text-center">
                    <div className="inline-flex items-center gap-0.5 text-sm">
                      <span className="font-semibold text-[var(--neelo-navy)]">{payment.payment_number}</span>
                      <span className="text-[var(--neelo-gray-dark)]">/</span>
                      <span className="text-[var(--neelo-text-muted)]">{payment.total_payments}</span>
                    </div>
                  </td>

                  {/* Amount */}
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {payment.is_manually_edited && (
                        <Sparkles className="w-3.5 h-3.5 text-[var(--neelo-gold)]" />
                      )}
                      <span className="text-sm font-semibold text-[var(--neelo-navy)] tabular-nums">
                        {formatCurrency(payment.payment_total)}
                      </span>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.bgClass} ${statusConfig.textClass}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dotClass}`} />
                        {statusConfig.label}
                      </span>
                      {payment.error && payment.status?.toLowerCase() === 'pending' && (
                        <div className="relative group/error">
                          <AlertTriangle className="w-4 h-4 text-red-500 cursor-help" />
                          <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover/error:block z-50 pointer-events-none">
                            <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-2 max-w-xs whitespace-normal shadow-lg">
                              <div className="font-semibold mb-1">Error de pago</div>
                              <div>{payment.error}</div>
                              <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1">
                                <div className="border-4 border-transparent border-t-gray-900"></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--neelo-gray-dark)] hover:text-[var(--neelo-navy)] hover:bg-[var(--neelo-cream)] transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-5 py-3 flex items-center justify-between border-t border-[var(--neelo-gray)] bg-[var(--neelo-cream-light)]">
          <p className="text-xs text-[var(--neelo-text-muted)]">
            {startIndex + 1}-{Math.min(endIndex, sortedPayments.length)} de {sortedPayments.length}
          </p>

          <div className="flex items-center gap-1">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all bg-white text-[var(--neelo-navy)] hover:bg-[var(--neelo-cream)] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(page => {
                  if (totalPages <= 5) return true
                  if (page === 1 || page === totalPages) return true
                  if (Math.abs(page - currentPage) <= 1) return true
                  return false
                })
                .map((page, idx, arr) => {
                  const showEllipsis = idx > 0 && page - arr[idx - 1] > 1
                  return (
                    <div key={page} className="flex items-center">
                      {showEllipsis && (
                        <span className="w-8 text-center text-xs text-[var(--neelo-text-muted)]">…</span>
                      )}
                      <button
                        onClick={() => goToPage(page)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-medium transition-all ${currentPage === page
                            ? 'bg-[var(--neelo-navy)] text-white'
                            : 'bg-white text-[var(--neelo-navy)] hover:bg-[var(--neelo-cream)]'
                          }`}
                      >
                        {page}
                      </button>
                    </div>
                  )
                })}
            </div>

            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all bg-white text-[var(--neelo-navy)] hover:bg-[var(--neelo-cream)] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}