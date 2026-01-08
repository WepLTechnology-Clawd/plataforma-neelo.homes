'use client'

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'
import { AlertTriangle, X } from 'lucide-react'

interface DeleteConfirmationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  count: number
  loading?: boolean
}

export function DeleteConfirmationDialog({
  open,
  onOpenChange,
  onConfirm,
  count,
  loading = false
}: DeleteConfirmationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[420px] max-w-[95vw] p-0 overflow-hidden border-0 rounded-2xl shadow-2xl"
        showCloseButton={false}
      >
        <VisuallyHidden>
          <DialogTitle>Confirmar eliminación</DialogTitle>
        </VisuallyHidden>

        <div className="flex flex-col">
          {/* Header */}
          <div className="px-6 py-5 bg-gradient-to-r from-[var(--neelo-navy)] to-[var(--neelo-navy-dark)] relative">
            <button
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="w-4 h-4 text-white" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">Confirmar eliminación</h2>
                <p className="text-sm text-white/70">Esta acción no se puede deshacer</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <p className="text-[var(--neelo-navy)] text-sm mb-4">
              Estás a punto de eliminar <span className="font-semibold">{count} pago{count > 1 ? 's' : ''}</span> de forma permanente.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <div className="flex gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800">
                  Los pagos eliminados no se podrán recuperar. Asegúrate de que realmente quieres eliminar estos registros.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-[var(--neelo-cream-light)] border-t border-[var(--neelo-gray)] flex gap-2">
            <button
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="flex-1 py-2.5 rounded-lg text-sm font-medium text-[var(--neelo-text-muted)] hover:text-[var(--neelo-navy)] hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-[var(--neelo-navy)] text-white hover:bg-[var(--neelo-navy-dark)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Eliminando...' : 'Eliminar'}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
