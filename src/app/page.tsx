'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import type { Payment } from '@/types/database'
import { PaymentsTable } from '@/components/payments-table'
import { PaymentFilters } from '@/components/payment-filters'
import { PaymentStats } from '@/components/payment-stats'
import { EditPaymentDialog } from '@/components/edit-payment-dialog'
import { PinConfirmationDialog } from '@/components/pin-confirmation-dialog'
import { SettingsDialog } from '@/components/settings-dialog'
import { DeleteConfirmationDialog } from '@/components/delete-confirmation-dialog'
import { Toaster } from '@/components/ui/sonner'
import { toast } from 'sonner'
import { Building2, RefreshCw, Send, CreditCard, Settings, LogOut, Loader2, Download } from 'lucide-react'

// Payment already has all the denormalized fields we need
export type PaymentWithDetails = Payment

export type Filters = {
  status: string
  month: string
  search: string
  dateFrom: string
  dateTo: string
  year: string
  showCollaborators: boolean
}

export default function Home() {
  const router = useRouter()
  const [payments, setPayments] = useState<PaymentWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState<PaymentWithDetails | null>(null)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [selectedPaymentIds, setSelectedPaymentIds] = useState<Set<string>>(new Set())
  const [sendingLinks, setSendingLinks] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [chargePin, setChargePin] = useState('1234')
  const [customersWithToken, setCustomersWithToken] = useState<Set<string>>(new Set())
  const [filters, setFilters] = useState<Filters>({
    status: 'all',
    month: 'all',
    search: '',
    dateFrom: '',
    dateTo: '',
    year: '', // Will be set on client side to avoid hydration mismatch
    showCollaborators: false
  })

  // Set initial year on client side to avoid hydration mismatch
  const [isHydrated, setIsHydrated] = useState(false)
  useEffect(() => {
    if (!isHydrated) {
      setFilters(prev => ({ ...prev, year: new Date().getFullYear().toString() }))
      setIsHydrated(true)
    }
  }, [isHydrated])

  const fetchPayments = useCallback(async () => {
    setLoading(true)
    try {
      // Build query params for API
      const params = new URLSearchParams()
      if (filters.status !== 'all') params.set('status', filters.status)
      if (filters.year !== 'all') params.set('year', filters.year)
      if (filters.dateFrom) params.set('dateFrom', filters.dateFrom)
      if (filters.dateTo) params.set('dateTo', filters.dateTo)

      // Fetch payments and customers with tokens in parallel
      const [paymentsResponse, tokensResponse] = await Promise.all([
        fetch(`/api/payments?${params.toString()}`),
        fetch('/api/customers/with-token')
      ])

      if (!paymentsResponse.ok) throw new Error('Error fetching payments')

      let filteredData = (await paymentsResponse.json()) as PaymentWithDetails[]

      // Process customers with tokens
      if (tokensResponse.ok) {
        const tokensData = await tokensResponse.json()
        setCustomersWithToken(new Set(tokensData))
      }

      // If we need to filter by collaborators, fetch customers via API
      if (!filters.showCollaborators) {
        const customersResponse = await fetch('/api/customers?customer_type=colaborador')
        if (customersResponse.ok) {
          const customersData = await customersResponse.json()
          if (customersData && customersData.length > 0) {
            const collaboratorIds = new Set(customersData.map((c: { external_id: string }) => c.external_id))
            filteredData = filteredData.filter(p => !collaboratorIds.has(p.external_guest_id))
          }
        }
      }

      // Client-side filters
      if (filters.search) {
        const searchLower = filters.search.toLowerCase()
        filteredData = filteredData.filter(p =>
          p.guest_name?.toLowerCase().includes(searchLower) ||
          p.listing_nickname?.toLowerCase().includes(searchLower) ||
          p.external_reservation_id?.toLowerCase().includes(searchLower)
        )
      }
      if (filters.month !== 'all') {
        const monthNum = parseInt(filters.month)
        filteredData = filteredData.filter(p => {
          const paymentDate = new Date(p.payment_date)
          return paymentDate.getMonth() + 1 === monthNum
        })
      }

      setPayments(filteredData)
    } catch (error) {
      console.error('Error fetching payments:', error)
      toast.error('Error cargando pagos')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [filters])

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings')
      if (response.ok) {
        const data = await response.json()
        if (data.charge_pin) {
          setChargePin(data.charge_pin)
        }
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.replace('/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  useEffect(() => {
    fetchSettings()
  }, [])

  useEffect(() => {
    // Only fetch after hydration when year is set
    if (isHydrated) {
      fetchPayments()
    }
  }, [fetchPayments, isHydrated])

  const handleRefresh = () => {
    setRefreshing(true)
    fetchPayments()
  }

  const handleSync = async () => {
    setSyncing(true)
    toast.info('Sincronizando base de datos... Esto puede tardar unos minutos.')

    try {
      const response = await fetch('/api/sync', {
        method: 'GET',
      })

      if (response.ok) {
        toast.success('Base de datos sincronizada correctamente')
        // Recargar los pagos después de sincronizar
        fetchPayments()
      } else {
        const data = await response.json()
        throw new Error(data.error || 'Error en la sincronización')
      }
    } catch (error) {
      console.error('Error syncing:', error)
      toast.error('Error sincronizando la base de datos')
    } finally {
      setSyncing(false)
    }
  }

  const handleEditPayment = (payment: PaymentWithDetails) => {
    setSelectedPayment(payment)
    setIsEditOpen(true)
  }

  const handleUpdatePayment = async (id: string, updates: Partial<Payment>) => {
    try {
      const response = await fetch(`/api/payments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })

      if (!response.ok) throw new Error('Error updating payment')

      toast.success('Pago actualizado correctamente')
      setIsEditOpen(false)
      fetchPayments()
    } catch (error) {
      console.error('Error updating payment:', error)
      toast.error('Error actualizando pago')
    }
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    await handleUpdatePayment(id, { status: newStatus })
  }

  const handleSelectionChange = (paymentId: string, selected: boolean) => {
    setSelectedPaymentIds(prev => {
      const newSet = new Set(prev)
      if (selected) {
        newSet.add(paymentId)
      } else {
        newSet.delete(paymentId)
      }
      return newSet
    })
  }

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      const allIds = new Set(payments.map(p => p.id))
      setSelectedPaymentIds(allIds)
    } else {
      setSelectedPaymentIds(new Set())
    }
  }

  const handleSendLinks = async () => {
    if (selectedPaymentIds.size === 0) {
      toast.error('Selecciona al menos un pago')
      return
    }

    setSendingLinks(true)
    try {
      // Get selected payments
      const selectedPayments = payments.filter(p => selectedPaymentIds.has(p.id))

      // Get unique reservation IDs to fetch dates
      const reservationIds = [...new Set(selectedPayments.map(p => p.reservation_id))]

      // Fetch reservation dates and customer_id via API
      const reservationsResponse = await fetch(`/api/reservations?ids=${reservationIds.join(',')}`)
      const reservationsData = reservationsResponse.ok ? await reservationsResponse.json() : []

      // Get unique customer IDs to fetch emails
      const customerIds = [...new Set(reservationsData?.map((r: { customer_id: string | null }) => r.customer_id).filter((id: string | null): id is string => id !== null) || [])]

      // Fetch customer emails via API
      const customersResponse = await fetch(`/api/customers?ids=${customerIds.join(',')}`)
      const customersData = customersResponse.ok ? await customersResponse.json() : []

      // Create maps for quick lookup
      const customerEmails = new Map(
        customersData?.map((c: { id: string; email: string }) => [c.id, c.email]) || []
      )

      type ReservationInfo = { start_date: string; end_date: string; customer_id: string | null }
      const reservationDates = new Map<string, ReservationInfo>(
        reservationsData?.map((r: { id: string; start_date: string; end_date: string; customer_id: string | null }) => [r.id, {
          start_date: r.start_date,
          end_date: r.end_date,
          customer_id: r.customer_id
        }] as [string, ReservationInfo]) || []
      )

      // Build payload with all required fields
      const selectedPaymentsData = selectedPayments.map(p => {
        const reservationInfo = reservationDates.get(p.reservation_id)
        const customerEmail = reservationInfo?.customer_id
          ? customerEmails.get(reservationInfo.customer_id)
          : null
        return {
          payment_id: p.id,
          reservation_id: p.reservation_id,
          due_date: p.payment_date,
          amount_cents: Math.round((p.payment_total || 0) * 100),
          status: p.status,
          payment_month: p.payment_number,
          is_initial_payment: p.is_first_payment,
          source: p.source,
          property_name: p.listing_nickname,
          reservation_external_id: p.external_reservation_id,
          external_ref_reservation: p.external_reservation_id,
          fees_cents: Math.round((p.management_fee || 0) * 100),
          deposit_cents: Math.round((p.security_deposit || 0) * 100),
          monthly_rent_cents: Math.round((p.monthly_rate || 0) * 100),
          cleaning_fee_cents: Math.round((p.cleaning_fee || 0) * 100),
          guest_name: p.guest_name,
          external_guest_id: p.external_guest_id,
          customer_email: customerEmail,
          check_in_date: reservationInfo?.start_date || null,
          check_out_date: reservationInfo?.end_date || null,
          reservation_total: p.reservation_total,
          payment_link: `https://payments.neelo.homes/?id=${p.reservation_id}`
        }
      })

      const response = await fetch('/api/send-links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(selectedPaymentsData)
      })

      if (response.ok) {
        toast.success(`Links enviados para ${selectedPaymentIds.size} pago(s)`)
        setSelectedPaymentIds(new Set())
      } else {
        throw new Error('Error en la respuesta del servidor')
      }
    } catch (error) {
      console.error('Error sending links:', error)
      toast.error('Error enviando links')
    } finally {
      setSendingLinks(false)
    }
  }

  const [charging, setCharging] = useState(false)
  const [showPinDialog, setShowPinDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleCobrarClick = () => {
    if (selectedPaymentIds.size === 0) {
      toast.error('Selecciona al menos un pago')
      return
    }
    setShowPinDialog(true)
  }

  const handleCobrar = async () => {
    setCharging(true)
    const selectedPaymentsData = payments.filter(p => selectedPaymentIds.has(p.id))

    let successCount = 0
    let errorCount = 0

    for (const payment of selectedPaymentsData) {
      try {
        const response = await fetch('/api/charge', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            paymentId: payment.id,
            reservationId: payment.reservation_id
          })
        })

        if (response.ok) {
          successCount++
        } else {
          errorCount++
        }
      } catch (error) {
        errorCount++
      }
    }

    if (successCount > 0) {
      toast.success(`${successCount} cobro(s) procesado(s) correctamente`)
      fetchPayments()
    }
    if (errorCount > 0) {
      toast.error(`${errorCount} cobro(s) fallido(s)`)
    }

    setSelectedPaymentIds(new Set())
    setCharging(false)
  }

  const handleDeleteClick = () => {
    if (selectedPaymentIds.size === 0) {
      toast.error('Selecciona al menos un pago')
      return
    }
    setShowDeleteDialog(true)
  }

  const handleDeleteConfirm = async () => {
    setDeleting(true)
    try {
      const response = await fetch('/api/payments/bulk-delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentIds: Array.from(selectedPaymentIds)
        })
      })

      if (response.ok) {
        const data = await response.json()
        toast.success(`${data.deletedCount} pago(s) eliminado(s) correctamente`)
        setSelectedPaymentIds(new Set())
        setShowDeleteDialog(false)
        fetchPayments()
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error eliminando pagos')
      }
    } catch (error) {
      console.error('Error deleting payments:', error)
      toast.error('Error eliminando pagos')
    } finally {
      setDeleting(false)
    }
  }

  const handleExport = () => {
    if (payments.length === 0) {
      toast.error('No hay pagos para exportar')
      return
    }

    // Get status label based on payment date and status
    const getStatusLabel = (payment: PaymentWithDetails) => {
      const status = payment.status?.toLowerCase()
      const paymentDate = new Date(payment.payment_date)
      const today = new Date()
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
      const firstDayOfNextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1)

      if (status === 'paid') return 'Pagado'
      if (status === 'cancelled') return 'Cancelado'
      if (status === 'pending') {
        if (paymentDate < firstDayOfMonth) return 'Vencido'
        if (paymentDate >= firstDayOfNextMonth) return 'Futuro'
        return 'Pendiente'
      }
      return status || 'Sin estado'
    }

    // CSV headers
    const headers = [
      'Fecha',
      'Huésped',
      'ID Huésped',
      'ID Reserva',
      'Propiedad',
      'Nº Pago',
      'Total Pagos',
      'Mensualidad',
      'Limpieza',
      'Fianza',
      'Gestión',
      'Total',
      'Total Reserva',
      'Estado',
      'Tiene Token',
      'Editado Manualmente',
      'Primer Pago',
      'Fuente',
      'Error'
    ]

    // CSV rows
    const rows = payments.map(p => [
      new Date(p.payment_date).toLocaleDateString('es-ES'),
      p.guest_name || '',
      p.external_guest_id || '',
      p.external_reservation_id || '',
      p.listing_nickname || '',
      p.payment_number?.toString() || '',
      p.total_payments?.toString() || '',
      (p.monthly_rate || 0).toFixed(2),
      (p.cleaning_fee || 0).toFixed(2),
      (p.security_deposit || 0).toFixed(2),
      (p.management_fee || 0).toFixed(2),
      (p.payment_total || 0).toFixed(2),
      (p.reservation_total || 0).toFixed(2),
      getStatusLabel(p),
      customersWithToken.has(p.external_guest_id || '') ? 'Sí' : 'No',
      p.is_manually_edited ? 'Sí' : 'No',
      p.is_first_payment ? 'Sí' : 'No',
      p.source || '',
      p.error || ''
    ])

    // Build CSV content
    const csvContent = [
      headers.join(';'),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(';'))
    ].join('\n')

    // Add BOM for Excel compatibility with special characters
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })

    // Create download link
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url

    // Generate filename with current date and active filters info
    const today = new Date()
    const dateStr = today.toISOString().split('T')[0]
    let filename = `pagos_${dateStr}`
    if (filters.year !== 'all') filename += `_${filters.year}`
    if (filters.month !== 'all') {
      const monthNames = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
      filename += `_${monthNames[parseInt(filters.month) - 1]}`
    }
    if (filters.status !== 'all') filename += `_${filters.status}`
    filename += '.csv'

    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast.success(`Exportados ${payments.length} pagos`)
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Toaster position="top-right" richColors />

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[rgba(30,58,95,0.08)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-[var(--neelo-navy)] to-[var(--neelo-navy-dark)]">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="neelo-title text-xl">neelo</h1>
                <span className="neelo-label">Payments</span>
              </div>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-2">
              {/* Selected count badge */}
              {selectedPaymentIds.size > 0 && (
                <span className="px-2.5 py-1 rounded-full neelo-number-small bg-[var(--neelo-navy)] text-white">
                  {selectedPaymentIds.size} seleccionado{selectedPaymentIds.size > 1 ? 's' : ''}
                </span>
              )}

              {/* Enviar Link button */}
              <button
                onClick={handleSendLinks}
                disabled={sendingLinks || selectedPaymentIds.size === 0}
                className="flex items-center gap-2 px-3 py-2 rounded-lg neelo-name transition-all bg-[var(--status-info)] text-white hover:bg-[var(--status-info-text)] disabled:opacity-50 disabled:cursor-not-allowed min-w-[44px] justify-center"
              >
                {sendingLinks ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">
                  {sendingLinks ? 'Enviando...' : 'Enviar link'}
                </span>
              </button>

              {/* Cobrar button */}
              <button
                onClick={handleCobrarClick}
                disabled={charging || selectedPaymentIds.size === 0}
                className="flex items-center gap-2 px-3 py-2 rounded-lg neelo-name transition-all bg-[var(--status-success)] text-white hover:bg-[var(--status-success-text)] disabled:opacity-50 disabled:cursor-not-allowed min-w-[44px] justify-center"
              >
                {charging ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CreditCard className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">
                  {charging ? 'Cobrando...' : 'Cobrar'}
                </span>
              </button>

              {/* Divider */}
              <div className="w-px h-6 bg-[var(--neelo-gray-dark)]" />

              {/* Sync button */}
              <button
                onClick={handleSync}
                disabled={syncing}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg neelo-name transition-all ${syncing
                  ? 'bg-[var(--neelo-navy)] text-white'
                  : 'text-[var(--neelo-navy)] hover:bg-[var(--neelo-cream)]'
                  }`}
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{syncing ? 'Sincronizando...' : 'Sincronizar'}</span>
              </button>

              {/* Export button */}
              <button
                onClick={handleExport}
                disabled={payments.length === 0}
                className="flex items-center gap-2 px-3 py-2 rounded-lg neelo-name transition-all text-[var(--neelo-navy)] hover:bg-[var(--neelo-cream)] disabled:opacity-50 disabled:cursor-not-allowed"
                title="Exportar a CSV"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Exportar</span>
              </button>

              {/* Date - only render after hydration to avoid mismatch */}
              <div className="neelo-name px-3 py-2 rounded-lg text-[var(--neelo-navy)] bg-[var(--neelo-cream-light)]">
                {isHydrated ? new Date().toLocaleDateString('es-ES', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short'
                }) : '\u00A0'}
              </div>

              {/* Divider */}
              <div className="w-px h-6 bg-[var(--neelo-gray-dark)]" />

              {/* Settings button */}
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg neelo-name transition-all text-[var(--neelo-navy)] hover:bg-[var(--neelo-cream)]"
                title="Ajustes"
              >
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline">Ajustes</span>
              </button>

              {/* Logout button */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 rounded-lg neelo-name transition-all text-[var(--neelo-navy)] hover:bg-red-50 hover:text-red-600"
                title="Cerrar sesion"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <PaymentStats payments={payments} loading={loading} />

        {/* Filters */}
        <PaymentFilters
          filters={filters}
          setFilters={setFilters}
          currentYear={filters.year}
        />

        {/* Table */}
        <PaymentsTable
          payments={payments}
          loading={loading}
          onEdit={handleEditPayment}
          onStatusChange={handleStatusChange}
          selectedPayments={selectedPaymentIds}
          onSelectionChange={handleSelectionChange}
          onSelectAll={handleSelectAll}
          customersWithToken={customersWithToken}
          onDeleteMultiple={handleDeleteClick}
        />
      </main>

      {/* Edit Dialog */}
      <EditPaymentDialog
        payment={selectedPayment}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        onSave={handleUpdatePayment}
      />

      {/* PIN Confirmation Dialog */}
      <PinConfirmationDialog
        open={showPinDialog}
        onOpenChange={setShowPinDialog}
        onConfirm={handleCobrar}
        title="Confirmar Cobro"
        description={`Vas a cobrar ${selectedPaymentIds.size} pago(s)`}
        pin={chargePin}
      />

      {/* Settings Dialog */}
      <SettingsDialog
        open={isSettingsOpen}
        onOpenChange={(open) => {
          setIsSettingsOpen(open)
          if (!open) {
            // Refresh PIN when settings dialog closes
            fetchSettings()
          }
        }}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDeleteConfirm}
        count={selectedPaymentIds.size}
        loading={deleting}
      />
    </div>
  )
}
