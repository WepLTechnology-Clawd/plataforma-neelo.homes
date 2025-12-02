'use client'

import { useState, useRef, useEffect } from 'react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'
import { ShieldCheck, X, AlertTriangle } from 'lucide-react'

interface PinConfirmationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  title?: string
  description?: string
  confirmText?: string
  pin: string // The correct PIN to validate against
}

export function PinConfirmationDialog({
  open,
  onOpenChange,
  onConfirm,
  title = 'Confirmar acción',
  description = 'Introduce el PIN de 4 dígitos para continuar',
  confirmText = 'Confirmar',
  pin
}: PinConfirmationDialogProps) {
  const [digits, setDigits] = useState(['', '', '', ''])
  const [error, setError] = useState(false)
  const [shake, setShake] = useState(false)
  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null)
  ]

  // Focus first input when dialog opens
  useEffect(() => {
    if (open) {
      setDigits(['', '', '', ''])
      setError(false)
      setTimeout(() => inputRefs[0].current?.focus(), 100)
    }
  }, [open])

  const handleDigitChange = (index: number, value: string) => {
    // Only allow numbers
    if (value && !/^\d$/.test(value)) return

    const newDigits = [...digits]
    newDigits[index] = value
    setDigits(newDigits)
    setError(false)

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs[index + 1].current?.focus()
    }

    // Check PIN when all digits are entered
    if (value && index === 3) {
      const enteredPin = newDigits.join('')
      if (enteredPin === pin) {
        onConfirm()
        onOpenChange(false)
      } else {
        setError(true)
        setShake(true)
        setTimeout(() => {
          setShake(false)
          setDigits(['', '', '', ''])
          inputRefs[0].current?.focus()
        }, 500)
      }
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle backspace
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs[index - 1].current?.focus()
    }
    // Handle paste
    if (e.key === 'v' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      navigator.clipboard.readText().then(text => {
        const pastedDigits = text.replace(/\D/g, '').slice(0, 4).split('')
        const newDigits = ['', '', '', '']
        pastedDigits.forEach((d, i) => {
          newDigits[i] = d
        })
        setDigits(newDigits)
        if (pastedDigits.length === 4) {
          const enteredPin = newDigits.join('')
          if (enteredPin === pin) {
            onConfirm()
            onOpenChange(false)
          } else {
            setError(true)
            setShake(true)
            setTimeout(() => {
              setShake(false)
              setDigits(['', '', '', ''])
              inputRefs[0].current?.focus()
            }, 500)
          }
        } else {
          inputRefs[pastedDigits.length]?.current?.focus()
        }
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[360px] max-w-[95vw] p-0 overflow-hidden border-0 rounded-2xl shadow-2xl"
        showCloseButton={false}
      >
        <VisuallyHidden>
          <DialogTitle>{title}</DialogTitle>
        </VisuallyHidden>

        <div className="flex flex-col">
          {/* Header */}
          <div className="px-6 py-5 bg-gradient-to-r from-[var(--neelo-navy)] to-[var(--neelo-navy-dark)] relative">
            <button
              onClick={() => onOpenChange(false)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all bg-white/10 hover:bg-white/20"
            >
              <X className="w-4 h-4 text-white" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">{title}</h2>
                <p className="text-sm text-white/70">{description}</p>
              </div>
            </div>
          </div>

          {/* PIN Input */}
          <div className="p-6">
            <div
              className={`flex justify-center gap-3 mb-4 ${shake ? 'animate-shake' : ''}`}
            >
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={inputRefs[index]}
                  type="password"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className={`w-14 h-14 text-center text-2xl font-bold rounded-xl border-2 outline-none transition-all ${
                    error
                      ? 'border-[var(--status-error)] bg-[var(--status-error-bg)] text-[var(--status-error)]'
                      : digit
                      ? 'border-[var(--neelo-navy)] bg-[var(--neelo-cream-light)] text-[var(--neelo-navy)]'
                      : 'border-[var(--neelo-gray-dark)] bg-white text-[var(--neelo-navy)] focus:border-[var(--neelo-navy)]'
                  }`}
                />
              ))}
            </div>

            {error && (
              <div className="flex items-center justify-center gap-2 text-[var(--status-error)] text-sm mb-4">
                <AlertTriangle className="w-4 h-4" />
                <span>PIN incorrecto, inténtalo de nuevo</span>
              </div>
            )}

            <p className="text-center text-xs text-[var(--neelo-text-muted)]">
              Introduce el PIN de seguridad para confirmar el cobro
            </p>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-[var(--neelo-cream-light)] border-t border-[var(--neelo-gray)]">
            <button
              onClick={() => onOpenChange(false)}
              className="w-full py-2.5 rounded-lg text-sm font-medium text-[var(--neelo-text-muted)] hover:text-[var(--neelo-navy)] hover:bg-white transition-all"
            >
              Cancelar
            </button>
          </div>
        </div>
      </DialogContent>

      <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-8px); }
          40%, 80% { transform: translateX(8px); }
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>
    </Dialog>
  )
}
