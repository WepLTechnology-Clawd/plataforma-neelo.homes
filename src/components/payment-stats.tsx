'use client'

import type { PaymentWithDetails } from '@/app/page'
import { TrendingUp, Clock, AlertTriangle, Euro } from 'lucide-react'

interface PaymentStatsProps {
  payments: PaymentWithDetails[]
  loading?: boolean
}

export function PaymentStats({ payments, loading }: PaymentStatsProps) {
  // Get current month boundaries
  const today = new Date()
  const currentYear = today.getFullYear()
  const currentMonth = today.getMonth()

  // First day of current month
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1)
  // First day of next month
  const firstDayOfNextMonth = new Date(currentYear, currentMonth + 1, 1)

  const stats = {
    total: payments.reduce((sum, p) => sum + (p.payment_total || 0), 0),
    // Pending: pending status + current month
    pending: payments.filter(p => {
      if (p.status?.toLowerCase() !== 'pending') return false
      const paymentDate = new Date(p.payment_date)
      return paymentDate >= firstDayOfMonth && paymentDate < firstDayOfNextMonth
    }).reduce((sum, p) => sum + (p.payment_total || 0), 0),
    paid: payments.filter(p => p.status?.toLowerCase() === 'paid').reduce((sum, p) => sum + (p.payment_total || 0), 0),
    // Overdue: pending status + past months
    overdue: payments.filter(p => {
      if (p.status?.toLowerCase() !== 'pending') return false
      const paymentDate = new Date(p.payment_date)
      return paymentDate < firstDayOfMonth
    }),
    // Future: pending status + future months
    future: payments.filter(p => {
      if (p.status?.toLowerCase() !== 'pending') return false
      const paymentDate = new Date(p.payment_date)
      return paymentDate >= firstDayOfNextMonth
    }),
    // Count pending only for current month
    countPending: payments.filter(p => {
      if (p.status?.toLowerCase() !== 'pending') return false
      const paymentDate = new Date(p.payment_date)
      return paymentDate >= firstDayOfMonth && paymentDate < firstDayOfNextMonth
    }).length,
    countPaid: payments.filter(p => p.status?.toLowerCase() === 'paid').length,
  }

  const overdueAmount = stats.overdue.reduce((sum, p) => sum + (p.payment_total || 0), 0)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('es-ES').format(num)
  }

  if (loading) {
    return (
      <div className="mb-8">
        <div className="neelo-card-dark p-8 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="text-center">
                <div className="h-12 w-32 mx-auto mb-2 rounded-lg neelo-skeleton opacity-20" />
                <div className="h-4 w-24 mx-auto rounded neelo-skeleton opacity-20" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mb-8 stagger-children">
      {/* Hero Stats Banner */}
      <div className="neelo-card-dark p-8 mb-6 relative overflow-hidden shadow-[var(--shadow-lg)]">
        {/* Pattern overlay */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-4">
          {/* Total */}
          <div className="text-center border-b md:border-b-0 md:border-r border-white/10 pb-6 md:pb-0 md:pr-4">
            <p className="neelo-number-hero text-white mb-2">
              {formatCurrency(stats.total)}
            </p>
            <p className="text-xs font-medium tracking-wide text-white/70">Total Filtrado</p>
            <p className="text-xs mt-1 text-white/50">
              {formatNumber(payments.length)} pagos
            </p>
          </div>

          {/* Pending */}
          <div className="text-center border-b md:border-b-0 md:border-r border-white/10 pb-6 md:pb-0 md:pr-4">
            <p className="neelo-number-hero text-[var(--neelo-hero-highlight)] mb-2">
              {formatCurrency(stats.pending)}
            </p>
            <p className="text-xs font-medium tracking-wide text-white/70">Pendiente de Cobro</p>
            <p className="text-xs mt-1 text-white/50">
              {formatNumber(stats.countPending)} pagos
            </p>
          </div>

          {/* Paid */}
          <div className="text-center">
            <p className="neelo-number-hero text-[var(--neelo-hero-success)] mb-2">
              {formatCurrency(stats.paid)}
            </p>
            <p className="text-xs font-medium tracking-wide text-white/70">Cobrado</p>
            <p className="text-xs mt-1 text-white/50">
              {formatNumber(stats.countPaid)} pagos
            </p>
          </div>
        </div>
      </div>

      {/* Secondary Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Collection Rate */}
        <div className="neelo-card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="neelo-label text-[var(--neelo-text-muted)] mb-1">Tasa de Cobro</p>
              <p className="neelo-number-medium text-[var(--neelo-navy)]">
                {stats.total > 0 ? Math.round((stats.paid / stats.total) * 100) : 0}%
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[var(--neelo-cream)]">
              <TrendingUp className="w-5 h-5 text-[var(--neelo-navy)]" />
            </div>
          </div>
          <div className="mt-4 neelo-progress">
            <div
              className="neelo-progress-bar"
              style={{ width: `${stats.total > 0 ? (stats.paid / stats.total) * 100 : 0}%` }}
            />
          </div>
        </div>

        {/* Average Payment */}
        <div className="neelo-card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="neelo-label text-[var(--neelo-text-muted)] mb-1">Pago Medio</p>
              <p className="neelo-number-medium text-[var(--neelo-navy)]">
                {formatCurrency(payments.length > 0 ? stats.total / payments.length : 0)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[var(--neelo-cream)]">
              <Euro className="w-5 h-5 text-[var(--neelo-navy)]" />
            </div>
          </div>
        </div>

        {/* Pending Count */}
        <div className="neelo-card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="neelo-label text-[var(--neelo-text-muted)] mb-1">Por Procesar</p>
              <p className="neelo-number-medium text-[var(--status-warning)]">
                {stats.countPending}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[var(--status-warning-bg)]">
              <Clock className="w-5 h-5 text-[var(--status-warning)]" />
            </div>
          </div>
        </div>

        {/* Overdue */}
        <div className="neelo-card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="neelo-label text-[var(--neelo-text-muted)] mb-1">Vencidos</p>
              <p className={`neelo-number-medium ${stats.overdue.length > 0 ? 'text-[var(--status-error)]' : 'text-[var(--neelo-navy)]'}`}>
                {stats.overdue.length}
              </p>
              {stats.overdue.length > 0 && (
                <p className="text-xs mt-1 text-[var(--status-error)]">
                  {formatCurrency(overdueAmount)}
                </p>
              )}
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stats.overdue.length > 0 ? 'bg-[var(--status-error-bg)]' : 'bg-[var(--neelo-cream)]'
              }`}>
              <AlertTriangle className={`w-5 h-5 ${stats.overdue.length > 0 ? 'text-[var(--status-error)]' : 'text-[var(--neelo-navy)]'
                }`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
