'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'
import {
  Building2,
  Calendar,
  Hash,
  Euro,
  Sparkles,
  CheckCircle,
  Clock,
  XCircle,
  X,
  User,
  Home,
  FileText,
  Link,
  ExternalLink,
  Copy,
  Check,
  History,
  AlertTriangle,
  Receipt,
  CreditCard,
  ChevronRight,
  Pencil,
  Plus,
  Trash2
} from 'lucide-react'
import type { PaymentWithDetails } from '@/app/page'
import type { Payment } from '@/types/database'

interface EditPaymentDialogProps {
  payment: PaymentWithDetails | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (id: string, updates: Partial<Payment>) => void
}

type TabType = 'details' | 'edit' | 'history'

export function EditPaymentDialog({ payment, open, onOpenChange, onSave }: EditPaymentDialogProps) {
  const [activeTab, setActiveTab] = useState<TabType>('details')
  const [formData, setFormData] = useState({
    monthly_rate: 0,
    cleaning_fee: 0,
    security_deposit: 0,
    management_fee: 0,
    status: 'pending'
  })
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const [reservationPayments, setReservationPayments] = useState<Payment[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [showNewPaymentForm, setShowNewPaymentForm] = useState(false)
  const [creatingPayment, setCreatingPayment] = useState(false)
  const [deletingPaymentId, setDeletingPaymentId] = useState<string | null>(null)
  const [newPaymentData, setNewPaymentData] = useState({
    payment_date: '',
    monthly_rate: 0,
    cleaning_fee: 0,
    security_deposit: 0,
    management_fee: 0
  })

  const paymentLink = payment ? `https://payments.neelo.homes/?id=${payment.reservation_id}` : ''

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(paymentLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  useEffect(() => {
    const fetchReservationPayments = async () => {
      if (!payment?.reservation_id) return

      setLoadingHistory(true)
      try {
        const response = await fetch(`/api/payments/by-reservation?reservationId=${payment.reservation_id}`)
        if (!response.ok) throw new Error('Error fetching payments')
        const data = await response.json()
        setReservationPayments(data || [])
      } catch (error) {
        console.error('Error fetching reservation payments:', error)
      } finally {
        setLoadingHistory(false)
      }
    }

    if (open && payment) {
      fetchReservationPayments()
      setActiveTab('details')
    }
  }, [open, payment])

  useEffect(() => {
    if (payment) {
      setFormData({
        monthly_rate: payment.monthly_rate || 0,
        cleaning_fee: payment.cleaning_fee || 0,
        security_deposit: payment.security_deposit || 0,
        management_fee: payment.management_fee || 0,
        status: payment.status || 'pending'
      })
    }
  }, [payment])

  const calculatedTotal = formData.monthly_rate + formData.cleaning_fee + formData.security_deposit + formData.management_fee

  const handleSave = async () => {
    if (!payment) return
    setSaving(true)
    await onSave(payment.id, {
      monthly_rate: formData.monthly_rate,
      cleaning_fee: formData.cleaning_fee,
      security_deposit: formData.security_deposit,
      management_fee: formData.management_fee,
      status: formData.status,
      payment_total: calculatedTotal,
      is_manually_edited: true
    })
    setSaving(false)
  }

  const handleCreatePayment = async () => {
    if (!payment || !newPaymentData.payment_date) return

    setCreatingPayment(true)
    try {
      const newPaymentTotal = newPaymentData.monthly_rate + newPaymentData.cleaning_fee +
                              newPaymentData.security_deposit + newPaymentData.management_fee

      const newPaymentNumber = reservationPayments.length + 1

      // Extract year from payment_date
      const paymentYear = new Date(newPaymentData.payment_date).getFullYear()

      const createResponse = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reservation_id: payment.reservation_id,
          payment_date: newPaymentData.payment_date,
          payment_year: paymentYear,
          monthly_rate: newPaymentData.monthly_rate,
          cleaning_fee: newPaymentData.cleaning_fee,
          security_deposit: newPaymentData.security_deposit,
          management_fee: newPaymentData.management_fee,
          payment_total: newPaymentTotal,
          payment_number: newPaymentNumber,
          total_payments: newPaymentNumber,
          status: 'pending',
          is_manually_edited: true,
          is_manual_entry: true,
          guest_name: payment.guest_name,
          listing_nickname: payment.listing_nickname,
          external_reservation_id: payment.external_reservation_id,
          external_listing_id: payment.external_listing_id,
          external_guest_id: payment.external_guest_id,
          source: payment.source
        })
      })

      if (!createResponse.ok) throw new Error('Error creating payment')

      // Update total_payments for all payments in this reservation
      await fetch(`/api/payments/by-reservation?reservationId=${payment.reservation_id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ total_payments: newPaymentNumber })
      })

      // Refresh the payments list
      const refreshResponse = await fetch(`/api/payments/by-reservation?reservationId=${payment.reservation_id}`)
      if (refreshResponse.ok) {
        const updatedPayments = await refreshResponse.json()
        setReservationPayments(updatedPayments)
      }

      // Reset form
      setNewPaymentData({
        payment_date: '',
        monthly_rate: 0,
        cleaning_fee: 0,
        security_deposit: 0,
        management_fee: 0
      })
      setShowNewPaymentForm(false)
    } catch (error) {
      console.error('Error creating payment:', error)
    } finally {
      setCreatingPayment(false)
    }
  }

  const handleDeletePayment = async (paymentId: string) => {
    if (!payment) return

    const isCurrentPayment = paymentId === payment.id

    if (!confirm('¿Estás seguro de que quieres eliminar este pago?')) return

    setDeletingPaymentId(paymentId)
    try {
      const deleteResponse = await fetch(`/api/payments/${paymentId}`, {
        method: 'DELETE'
      })

      if (!deleteResponse.ok) throw new Error('Error deleting payment')

      // Refresh the payments list
      const refreshResponse = await fetch(`/api/payments/by-reservation?reservationId=${payment.reservation_id}`)
      if (refreshResponse.ok) {
        const updatedPayments = await refreshResponse.json()

        // Renumber payments and update total_payments
        const newTotalPayments = updatedPayments.length

        for (let i = 0; i < updatedPayments.length; i++) {
          await fetch(`/api/payments/${updatedPayments[i].id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              payment_number: i + 1,
              total_payments: newTotalPayments
            })
          })
        }

        // Refresh again to get updated numbers
        const finalResponse = await fetch(`/api/payments/by-reservation?reservationId=${payment.reservation_id}`)
        if (finalResponse.ok) {
          const finalPayments = await finalResponse.json()
          setReservationPayments(finalPayments)
        }

        // If we deleted the current payment, close the dialog
        if (isCurrentPayment) {
          onOpenChange(false)
        }
      }
    } catch (error) {
      console.error('Error deleting payment:', error)
    } finally {
      setDeletingPaymentId(null)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const getPaymentStatusInfo = (p: Payment) => {
    // Normalize status to lowercase for case-insensitive comparison
    const normalizedStatus = p.status?.toLowerCase() || null

    // Get current month boundaries
    const today = new Date()
    const currentYear = today.getFullYear()
    const currentMonth = today.getMonth()

    // First day of current month
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1)
    // First day of next month
    const firstDayOfNextMonth = new Date(currentYear, currentMonth + 1, 1)

    const paymentDateObj = new Date(p.payment_date)

    // Determine if payment is in past months, current month, or future months
    const isPastMonth = paymentDateObj < firstDayOfMonth
    const isFutureMonth = paymentDateObj >= firstDayOfNextMonth

    // Vencido: pending + past months
    if (normalizedStatus === 'pending' && isPastMonth) {
      return {
        icon: AlertTriangle,
        label: 'Vencido',
        bgClass: 'bg-[var(--status-error-bg)]',
        textClass: 'text-[var(--status-error)]',
        dotClass: 'bg-[var(--status-error)]'
      }
    }

    // Futuro: pending + future months
    if (normalizedStatus === 'pending' && isFutureMonth) {
      return {
        icon: Calendar,
        label: 'Futuro',
        bgClass: 'bg-blue-50',
        textClass: 'text-blue-700',
        dotClass: 'bg-blue-500'
      }
    }

    switch (normalizedStatus) {
      case 'paid':
        return {
          icon: CheckCircle,
          label: 'Pagado',
          bgClass: 'bg-[var(--status-success-bg)]',
          textClass: 'text-[var(--status-success)]',
          dotClass: 'bg-[var(--status-success)]'
        }
      case 'pending':
        // Pendiente: pending + current month
        return {
          icon: Clock,
          label: 'Pendiente',
          bgClass: 'bg-[var(--status-warning-bg)]',
          textClass: 'text-[var(--status-warning)]',
          dotClass: 'bg-[var(--status-warning)]'
        }
      case 'cancelled':
        return {
          icon: XCircle,
          label: 'Cancelado',
          bgClass: 'bg-[var(--neelo-gray)]',
          textClass: 'text-[var(--neelo-navy)]',
          dotClass: 'bg-[var(--neelo-gray-dark)]'
        }
      default:
        return {
          icon: Clock,
          label: p.status || 'Sin estado',
          bgClass: 'bg-[var(--neelo-gray)]',
          textClass: 'text-[var(--neelo-navy)]',
          dotClass: 'bg-[var(--neelo-gray-dark)]'
        }
    }
  }

  const getCurrentStatusInfo = () => {
    if (!payment) return null
    return getPaymentStatusInfo(payment as unknown as Payment)
  }

  if (!payment) return null

  const statusOptions = [
    { value: 'pending', label: 'Pendiente', icon: Clock, colorClass: 'text-[var(--status-warning)]', bgClass: 'bg-[var(--status-warning-bg)]' },
    { value: 'paid', label: 'Pagado', icon: CheckCircle, colorClass: 'text-[var(--status-success)]', bgClass: 'bg-[var(--status-success-bg)]' },
    { value: 'cancelled', label: 'Cancelado', icon: XCircle, colorClass: 'text-gray-500', bgClass: 'bg-[var(--neelo-gray)]' },
  ]

  const tabs = [
    { id: 'details' as TabType, label: 'Detalles', icon: Receipt },
    { id: 'edit' as TabType, label: 'Editar', icon: Pencil },
    { id: 'history' as TabType, label: 'Historial', icon: History, badge: reservationPayments.length },
  ]

  const currentStatus = getCurrentStatusInfo()
  const paidPayments = reservationPayments.filter(p => p.status?.toLowerCase() === 'paid').length
  const totalPayments = reservationPayments.length

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[680px] max-w-[95vw] max-h-[90vh] p-0 overflow-hidden border-0 rounded-2xl shadow-2xl"
        showCloseButton={false}
      >
        <VisuallyHidden>
          <DialogTitle>Pago de {payment.guest_name}</DialogTitle>
        </VisuallyHidden>

        <div className="flex flex-col h-full max-h-[90vh]">
          {/* Header Compacto */}
          <div className="px-6 py-4 bg-gradient-to-r from-[var(--neelo-navy)] to-[var(--neelo-navy-dark)] relative">
            <button
              onClick={() => onOpenChange(false)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all bg-white/10 hover:bg-white/20"
            >
              <X className="w-4 h-4 text-white" />
            </button>

            <div className="flex items-start gap-4">
              {/* Avatar con inicial */}
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
                <span className="text-lg font-semibold text-white">
                  {payment.guest_name?.charAt(0).toUpperCase() || 'G'}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-lg font-semibold text-white truncate">{payment.guest_name}</h2>
                  {payment.is_manually_edited && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[0.625rem] font-medium bg-white/15 text-white/90">
                      <Sparkles className="w-3 h-3" />
                      Editado
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-white/70 text-sm">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    {payment.listing_nickname || 'Sin propiedad'}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(payment.payment_date)}
                  </span>
                </div>
              </div>

              {/* Estado y Total */}
              <div className="text-right flex-shrink-0">
                <p className="text-xl font-bold text-white">{formatCurrency(payment.payment_total || 0)}</p>
                {currentStatus && (
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium mt-1 ${currentStatus.bgClass} ${currentStatus.textClass}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${currentStatus.dotClass}`} />
                    {currentStatus.label}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="px-6 py-2 bg-[var(--neelo-cream-light)] border-b border-[var(--neelo-gray)] flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${isActive
                      ? 'bg-white text-[var(--neelo-navy)] shadow-sm'
                      : 'text-[var(--neelo-text-muted)] hover:text-[var(--neelo-navy)] hover:bg-white/50'
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                  {tab.badge !== undefined && (
                    <span className={`ml-1 px-1.5 py-0.5 rounded text-[0.625rem] font-semibold ${isActive ? 'bg-[var(--neelo-navy)] text-white' : 'bg-[var(--neelo-gray)] text-[var(--neelo-navy)]'
                      }`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto bg-white">
            {/* Tab: Detalles */}
            {activeTab === 'details' && (
              <div className="p-6 space-y-6">
                {/* Quick Stats */}
                <div className="grid grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-[var(--neelo-cream-light)] text-center">
                    <p className="text-[0.625rem] font-medium text-[var(--neelo-text-muted)] uppercase tracking-wider mb-1">Pago</p>
                    <p className="text-lg font-bold text-[var(--neelo-navy)]">{payment.payment_number || 1}</p>
                    <p className="text-[0.625rem] text-[var(--neelo-text-muted)]">de {totalPayments}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--neelo-cream-light)] text-center">
                    <p className="text-[0.625rem] font-medium text-[var(--neelo-text-muted)] uppercase tracking-wider mb-1">Pagados</p>
                    <p className="text-lg font-bold text-[var(--status-success)]">{paidPayments}</p>
                    <p className="text-[0.625rem] text-[var(--neelo-text-muted)]">de {totalPayments}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--neelo-cream-light)] text-center">
                    <p className="text-[0.625rem] font-medium text-[var(--neelo-text-muted)] uppercase tracking-wider mb-1">Reserva</p>
                    <p className="text-sm font-bold text-[var(--neelo-navy)] truncate">#{payment.external_reservation_id?.slice(-6) || '-'}</p>
                    <p className="text-[0.625rem] text-[var(--neelo-text-muted)]">{payment.payment_month}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--neelo-cream-light)] text-center">
                    <p className="text-[0.625rem] font-medium text-[var(--neelo-text-muted)] uppercase tracking-wider mb-1">Total Reserva</p>
                    <p className="text-sm font-bold text-[var(--neelo-navy)]">{formatCurrency(payment.reservation_total || 0)}</p>
                    <p className="text-[0.625rem] text-[var(--neelo-text-muted)]">acumulado</p>
                  </div>
                </div>

                {/* Desglose del Pago */}
                <div>
                  <h3 className="text-xs font-semibold text-[var(--neelo-navy)] uppercase tracking-wider mb-3 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[var(--neelo-gold)]" />
                    Desglose del Pago
                  </h3>
                  <div className="rounded-xl border border-[var(--neelo-gray)] overflow-hidden">
                    <div className="divide-y divide-[var(--neelo-gray)]">
                      {[
                        { label: 'Mensualidad', value: payment.monthly_rate },
                        { label: 'Limpieza', value: payment.cleaning_fee },
                        { label: 'Fianza', value: payment.security_deposit },
                        { label: 'Gestión', value: payment.management_fee },
                      ].map((item) => (
                        <div key={item.label} className="flex justify-between items-center px-4 py-3 hover:bg-[var(--neelo-cream-light)] transition-colors">
                          <span className="text-sm text-[var(--neelo-text-muted)]">{item.label}</span>
                          <span className="text-sm font-medium text-[var(--neelo-navy)]">{formatCurrency(item.value || 0)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between items-center px-4 py-3 bg-[var(--neelo-navy)]">
                      <span className="text-sm font-medium text-white">Total</span>
                      <span className="text-lg font-bold text-white">{formatCurrency(payment.payment_total || 0)}</span>
                    </div>
                  </div>
                </div>

                {/* IDs y Link */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-xs font-semibold text-[var(--neelo-navy)] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[var(--neelo-gold)]" />
                      Referencias
                    </h3>
                    <div className="space-y-2">
                      {[
                        { label: 'ID Reserva', value: payment.external_reservation_id, icon: Hash },
                        { label: 'ID Huésped', value: payment.external_guest_id, icon: User },
                        { label: 'ID Propiedad', value: payment.external_listing_id, icon: Home },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center gap-2 p-2 rounded-lg bg-[var(--neelo-cream-light)]">
                          <item.icon className="w-3.5 h-3.5 text-[var(--neelo-gold)]" />
                          <span className="text-[0.625rem] font-medium text-[var(--neelo-text-muted)] uppercase">{item.label}</span>
                          <span className="ml-auto font-mono text-xs text-[var(--neelo-navy)] truncate max-w-[120px]">{item.value || '-'}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-[var(--neelo-navy)] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Link className="w-4 h-4 text-[var(--neelo-gold)]" />
                      Link de Pago
                    </h3>
                    <div className="p-3 rounded-xl bg-[var(--neelo-cream-light)] space-y-3">
                      <p className="font-mono text-xs text-[var(--neelo-navy)] truncate">{paymentLink}</p>
                      <div className="flex gap-2">
                        <button
                          onClick={handleCopyLink}
                          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all bg-white ring-1 ring-inset ring-[var(--neelo-gray-dark)] hover:bg-[var(--neelo-gray)] text-[var(--neelo-navy)]"
                        >
                          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          {copied ? 'Copiado' : 'Copiar'}
                        </button>
                        <a
                          href={paymentLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all bg-[var(--neelo-navy)] hover:bg-[var(--neelo-navy-dark)] text-white"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Abrir
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Editar */}
            {activeTab === 'edit' && (
              <div className="p-6 space-y-6">
                {/* Importes */}
                <div>
                  <h3 className="text-xs font-semibold text-[var(--neelo-navy)] uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Euro className="w-4 h-4 text-[var(--neelo-gold)]" />
                    Importes
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { id: 'monthly_rate', label: 'Mensualidad', key: 'monthly_rate' as const },
                      { id: 'cleaning_fee', label: 'Limpieza', key: 'cleaning_fee' as const },
                      { id: 'security_deposit', label: 'Fianza', key: 'security_deposit' as const },
                      { id: 'management_fee', label: 'Gestión', key: 'management_fee' as const },
                    ].map((field) => (
                      <div key={field.id} className="space-y-1.5">
                        <label htmlFor={field.id} className="text-xs font-medium text-[var(--neelo-navy)]">
                          {field.label}
                        </label>
                        <div className="relative">
                          <div className="absolute left-0 top-0 bottom-0 w-10 flex items-center justify-center rounded-l-lg bg-[var(--neelo-cream)]">
                            <Euro className="w-4 h-4 text-[var(--neelo-gold)]" />
                          </div>
                          <input
                            id={field.id}
                            type="number"
                            step="0.01"
                            value={formData[field.key]}
                            onChange={(e) => setFormData({ ...formData, [field.key]: parseFloat(e.target.value) || 0 })}
                            className="w-full h-11 pl-12 pr-4 rounded-lg border-0 outline-none transition-shadow text-sm font-medium bg-[var(--neelo-cream-light)] text-[var(--neelo-navy)] ring-[1.5px] ring-inset ring-[var(--neelo-gray-dark)] focus:ring-2 focus:ring-[var(--neelo-navy)]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Estado */}
                <div>
                  <h3 className="text-xs font-semibold text-[var(--neelo-navy)] uppercase tracking-wider mb-4">
                    Estado del Pago
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                    {statusOptions.map((option) => {
                      const Icon = option.icon
                      const isSelected = formData.status === option.value
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setFormData({ ...formData, status: option.value })}
                          className={`flex flex-col items-center gap-2 py-4 rounded-xl transition-all ${isSelected
                              ? `${option.bgClass} ${option.colorClass} ring-2 ring-inset ring-current`
                              : 'bg-[var(--neelo-cream-light)] text-[var(--neelo-gray-dark)] ring-[1.5px] ring-inset ring-[var(--neelo-gray-dark)] hover:ring-[var(--neelo-navy)]'
                            }`}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="text-sm font-medium">{option.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Preview del Total */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-[var(--neelo-navy)] to-[var(--neelo-navy-dark)]">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-white/70 mb-1">Total Calculado</p>
                      <p className="text-2xl font-bold text-white">{formatCurrency(calculatedTotal)}</p>
                    </div>
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="px-6 py-3 rounded-xl text-sm font-semibold transition-all bg-white text-[var(--neelo-navy)] hover:bg-[var(--neelo-cream)] disabled:opacity-50"
                    >
                      {saving ? 'Guardando...' : 'Guardar Cambios'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Historial */}
            {activeTab === 'history' && (
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-semibold text-[var(--neelo-navy)] uppercase tracking-wider flex items-center gap-2">
                    <History className="w-4 h-4 text-[var(--neelo-gold)]" />
                    Todos los Pagos de la Reserva
                  </h3>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1.5 text-[var(--status-success)]">
                      <CheckCircle className="w-3.5 h-3.5" />
                      {paidPayments} pagados
                    </span>
                    <span className="flex items-center gap-1.5 text-[var(--status-warning)]">
                      <Clock className="w-3.5 h-3.5" />
                      {totalPayments - paidPayments} pendientes
                    </span>
                    <button
                      onClick={() => setShowNewPaymentForm(!showNewPaymentForm)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all bg-[var(--neelo-navy)] text-white hover:bg-[var(--neelo-navy-dark)]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Crear Pago
                    </button>
                  </div>
                </div>

                {/* Formulario Crear Nuevo Pago */}
                {showNewPaymentForm && (
                  <div className="mb-4 p-4 rounded-xl bg-[var(--neelo-cream)] border border-[var(--neelo-gray)]">
                    <h4 className="text-sm font-semibold text-[var(--neelo-navy)] mb-4 flex items-center gap-2">
                      <Plus className="w-4 h-4 text-[var(--neelo-gold)]" />
                      Nuevo Pago Manual
                    </h4>

                    {/* Fecha */}
                    <div className="mb-4">
                      <label className="text-xs font-medium text-[var(--neelo-navy)] mb-1.5 block">
                        Fecha del Pago *
                      </label>
                      <div className="relative">
                        <div className="absolute left-0 top-0 bottom-0 w-10 flex items-center justify-center rounded-l-lg bg-[var(--neelo-cream-light)]">
                          <Calendar className="w-4 h-4 text-[var(--neelo-gold)]" />
                        </div>
                        <input
                          type="date"
                          value={newPaymentData.payment_date}
                          onChange={(e) => setNewPaymentData({ ...newPaymentData, payment_date: e.target.value })}
                          className="w-full h-10 pl-12 pr-4 rounded-lg border-0 outline-none text-sm bg-white text-[var(--neelo-navy)] ring-[1.5px] ring-inset ring-[var(--neelo-gray-dark)] focus:ring-2 focus:ring-[var(--neelo-navy)]"
                        />
                      </div>
                    </div>

                    {/* Importes en grid */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      {[
                        { key: 'monthly_rate' as const, label: 'Mensualidad' },
                        { key: 'cleaning_fee' as const, label: 'Limpieza' },
                        { key: 'security_deposit' as const, label: 'Fianza' },
                        { key: 'management_fee' as const, label: 'Gestión' },
                      ].map((field) => (
                        <div key={field.key}>
                          <label className="text-xs font-medium text-[var(--neelo-navy)] mb-1.5 block">
                            {field.label}
                          </label>
                          <div className="relative">
                            <div className="absolute left-0 top-0 bottom-0 w-9 flex items-center justify-center rounded-l-lg bg-[var(--neelo-cream-light)]">
                              <Euro className="w-3.5 h-3.5 text-[var(--neelo-gold)]" />
                            </div>
                            <input
                              type="number"
                              step="0.01"
                              value={newPaymentData[field.key]}
                              onChange={(e) => setNewPaymentData({ ...newPaymentData, [field.key]: parseFloat(e.target.value) || 0 })}
                              className="w-full h-10 pl-11 pr-3 rounded-lg border-0 outline-none text-sm bg-white text-[var(--neelo-navy)] ring-[1.5px] ring-inset ring-[var(--neelo-gray-dark)] focus:ring-2 focus:ring-[var(--neelo-navy)]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Total y botones */}
                    <div className="flex items-center justify-between pt-3 border-t border-[var(--neelo-gray)]">
                      <div>
                        <p className="text-xs text-[var(--neelo-text-muted)]">Total del pago</p>
                        <p className="text-lg font-bold text-[var(--neelo-navy)]">
                          {formatCurrency(newPaymentData.monthly_rate + newPaymentData.cleaning_fee + newPaymentData.security_deposit + newPaymentData.management_fee)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setShowNewPaymentForm(false)}
                          className="px-4 py-2 rounded-lg text-sm font-medium text-[var(--neelo-text-muted)] hover:text-[var(--neelo-navy)] hover:bg-white transition-all"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={handleCreatePayment}
                          disabled={creatingPayment || !newPaymentData.payment_date}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[var(--neelo-navy)] text-white hover:bg-[var(--neelo-navy-dark)] disabled:opacity-50 transition-all"
                        >
                          {creatingPayment ? (
                            <>Creando...</>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" />
                              Crear Pago
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {loadingHistory ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-[var(--neelo-cream-light)]">
                        <div className="w-10 h-10 rounded-lg neelo-skeleton" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 w-32 rounded neelo-skeleton" />
                          <div className="h-3 w-24 rounded neelo-skeleton" />
                        </div>
                        <div className="h-6 w-20 rounded-full neelo-skeleton" />
                      </div>
                    ))}
                  </div>
                ) : reservationPayments.length === 0 ? (
                  <div className="text-center py-12">
                    <History className="w-12 h-12 text-[var(--neelo-gray-dark)] mx-auto mb-3" />
                    <p className="text-sm text-[var(--neelo-text-muted)]">No hay pagos registrados</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {reservationPayments.map((p) => {
                      const statusInfo = getPaymentStatusInfo(p)
                      const isCurrentPayment = p.id === payment.id
                      const StatusIcon = statusInfo.icon

                      return (
                        <div
                          key={p.id}
                          className={`flex items-center gap-4 p-4 rounded-xl transition-all ${isCurrentPayment
                              ? 'bg-[var(--neelo-navy)] text-white'
                              : 'bg-[var(--neelo-cream-light)] hover:bg-[var(--neelo-cream)]'
                            }`}
                        >
                          {/* Número de Pago */}
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold ${isCurrentPayment
                              ? 'bg-white/20 text-white'
                              : 'bg-white text-[var(--neelo-navy)]'
                            }`}>
                            {p.payment_number}
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className={`text-sm font-medium ${isCurrentPayment ? 'text-white' : 'text-[var(--neelo-navy)]'}`}>
                                {formatDate(p.payment_date)}
                              </p>
                              {isCurrentPayment && (
                                <span className="px-2 py-0.5 rounded text-[0.625rem] font-semibold bg-white/20 text-white">
                                  ACTUAL
                                </span>
                              )}
                            </div>
                            <p className={`text-xs ${isCurrentPayment ? 'text-white/70' : 'text-[var(--neelo-text-muted)]'}`}>
                              {p.payment_month}
                            </p>
                          </div>

                          {/* Importe */}
                          <p className={`text-sm font-semibold ${isCurrentPayment ? 'text-white' : 'text-[var(--neelo-navy)]'}`}>
                            {formatCurrency(p.payment_total || 0)}
                          </p>

                          {/* Estado */}
                          {!isCurrentPayment && (
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusInfo.bgClass} ${statusInfo.textClass}`}>
                              <StatusIcon className="w-3 h-3" />
                              {statusInfo.label}
                            </span>
                          )}

                          {/* Delete button */}
                          <button
                            onClick={() => handleDeletePayment(p.id)}
                            disabled={deletingPaymentId === p.id}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all disabled:opacity-50 ${
                              isCurrentPayment
                                ? 'text-white/50 hover:text-white hover:bg-white/20'
                                : 'text-[var(--neelo-gray-dark)] hover:text-[var(--status-error)] hover:bg-[var(--status-error-bg)]'
                            }`}
                            title="Eliminar pago"
                          >
                            {deletingPaymentId === p.id ? (
                              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer con acciones rápidas */}
          <div className="px-6 py-4 bg-[var(--neelo-cream-light)] border-t border-[var(--neelo-gray)] flex items-center justify-between">
            <button
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all text-[var(--neelo-text-muted)] hover:text-[var(--neelo-navy)] hover:bg-white"
            >
              Cerrar
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all bg-white ring-1 ring-inset ring-[var(--neelo-gray-dark)] hover:bg-[var(--neelo-gray)] text-[var(--neelo-navy)]"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copiado' : 'Copiar Link'}
              </button>
              {activeTab !== 'edit' && (
                <button
                  onClick={() => setActiveTab('edit')}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all bg-[var(--neelo-navy)] hover:bg-[var(--neelo-navy-dark)] text-white"
                >
                  <Pencil className="w-4 h-4" />
                  Editar Pago
                </button>
              )}
              {activeTab === 'edit' && (
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all bg-[var(--neelo-navy)] hover:bg-[var(--neelo-navy-dark)] text-white disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4" />
                  {saving ? 'Guardando...' : 'Guardar'}
                </button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}