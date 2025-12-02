'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { Lock, User, Key, Eye, EyeOff, Loader2, Check, Shield } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SettingsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const [loading, setLoading] = useState(false)
  const [currentUsername, setCurrentUsername] = useState('')
  const [activeTab, setActiveTab] = useState('credentials')

  // Credentials form
  const [currentPassword, setCurrentPassword] = useState('')
  const [newUsername, setNewUsername] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)

  // PIN form
  const [pinPassword, setPinPassword] = useState('')
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')

  useEffect(() => {
    if (open) {
      fetchSettings()
    }
  }, [open])

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings')
      if (response.ok) {
        const data = await response.json()
        setCurrentUsername(data.username)
        setNewUsername(data.username)
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
    }
  }

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/settings/credentials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newUsername,
          newPassword,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('Credenciales actualizadas correctamente')
        setCurrentPassword('')
        setNewPassword('')
        setCurrentUsername(newUsername)
      } else {
        toast.error(data.error || 'Error al actualizar')
      }
    } catch {
      toast.error('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdatePin = async (e: React.FormEvent) => {
    e.preventDefault()

    if (newPin !== confirmPin) {
      toast.error('Los PINs no coinciden')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/settings/pin', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: pinPassword,
          newPin,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('PIN actualizado correctamente')
        setPinPassword('')
        setNewPin('')
        setConfirmPin('')
      } else {
        toast.error(data.error || 'Error al actualizar PIN')
      }
    } catch {
      toast.error('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  const resetForms = () => {
    setCurrentPassword('')
    setNewPassword('')
    setNewUsername(currentUsername)
    setPinPassword('')
    setNewPin('')
    setConfirmPin('')
    setShowPasswords(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) resetForms()
        onOpenChange(isOpen)
      }}
    >
      <DialogContent className="sm:max-w-[480px] p-0 gap-0 overflow-hidden border-0 shadow-2xl">
        {/* Header con gradiente */}
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--neelo-navy)] via-[var(--neelo-navy)] to-[var(--neelo-navy-dark)]" />
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full blur-3xl transform translate-x-20 -translate-y-20" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full blur-2xl transform -translate-x-10 translate-y-10" />
          </div>

          <div className="relative px-6 py-6">
            <DialogHeader>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-white/10 backdrop-blur-sm border border-white/20 shadow-lg">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 pt-0.5">
                  <DialogTitle className="text-white text-xl font-semibold tracking-tight">
                    Ajustes de Seguridad
                  </DialogTitle>
                  <DialogDescription className="text-white/60 mt-0.5 text-sm">
                    Gestiona tus credenciales y configuración
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 bg-gradient-to-b from-[var(--neelo-cream-light)]/50 to-white">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2 h-14 p-1.5 bg-[var(--neelo-cream-light)] rounded-xl border border-[var(--neelo-gray)]/30">
              <TabsTrigger
                value="credentials"
                className={cn(
                  "gap-2.5 h-full rounded-lg font-medium transition-all duration-200",
                  "data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-[var(--neelo-navy)]",
                  "data-[state=inactive]:text-[var(--neelo-gray-dark)] data-[state=inactive]:hover:text-[var(--neelo-navy)]"
                )}
              >
                <User className="w-4 h-4" />
                <span>Credenciales</span>
              </TabsTrigger>
              <TabsTrigger
                value="pin"
                className={cn(
                  "gap-2.5 h-full rounded-lg font-medium transition-all duration-200",
                  "data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-[var(--neelo-navy)]",
                  "data-[state=inactive]:text-[var(--neelo-gray-dark)] data-[state=inactive]:hover:text-[var(--neelo-navy)]"
                )}
              >
                <Lock className="w-4 h-4" />
                <span>PIN de Cobros</span>
              </TabsTrigger>
            </TabsList>

            {/* Credentials Tab */}
            <TabsContent value="credentials" className="mt-6 animate-in fade-in-50 duration-300">
              <form onSubmit={handleUpdateCredentials} className="space-y-5">
                {/* Current user card */}
                <StatusCard
                  icon={<User className="w-6 h-6 text-white" />}
                  iconBg="bg-gradient-to-br from-[var(--neelo-navy)] to-[var(--neelo-navy-dark)]"
                  label="Usuario activo"
                  value={currentUsername}
                  badge={{ text: 'Conectado', variant: 'success' }}
                />

                {/* Form fields */}
                <div className="space-y-4">
                  <InputField
                    id="current-password"
                    label="Contraseña actual"
                    icon={<Lock className="w-4 h-4" />}
                    type={showPasswords ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Introduce tu contraseña actual"
                    showToggle
                    showPassword={showPasswords}
                    onTogglePassword={() => setShowPasswords(!showPasswords)}
                    required
                  />

                  <InputField
                    id="new-username"
                    label="Nuevo usuario"
                    icon={<User className="w-4 h-4" />}
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="Nuevo nombre de usuario"
                    required
                  />

                  <InputField
                    id="new-password"
                    label="Nueva contraseña"
                    icon={<Key className="w-4 h-4" />}
                    type={showPasswords ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo 4 caracteres"
                    showToggle
                    showPassword={showPasswords}
                    onTogglePassword={() => setShowPasswords(!showPasswords)}
                    required
                    minLength={4}
                  />
                </div>

                <SubmitButton loading={loading} text="Guardar cambios" />
              </form>
            </TabsContent>

            {/* PIN Tab */}
            <TabsContent value="pin" className="mt-6 animate-in fade-in-50 duration-300">
              <form onSubmit={handleUpdatePin} className="space-y-5">
                {/* PIN status card */}
                <StatusCard
                  icon={<Lock className="w-6 h-6 text-white" />}
                  iconBg="bg-gradient-to-br from-emerald-500 to-emerald-600"
                  label="PIN de seguridad"
                  value="Configurado"
                  badge={{ text: 'Activo', variant: 'success' }}
                />

                {/* Form fields - 3 campos como en Credenciales */}
                <div className="space-y-4">
                  <InputField
                    id="pin-password"
                    label="Contraseña de verificación"
                    icon={<Lock className="w-4 h-4" />}
                    type={showPasswords ? 'text' : 'password'}
                    value={pinPassword}
                    onChange={(e) => setPinPassword(e.target.value)}
                    placeholder="Tu contraseña de cuenta"
                    showToggle
                    showPassword={showPasswords}
                    onTogglePassword={() => setShowPasswords(!showPasswords)}
                    required
                  />

                  <div className="space-y-2">
                    <Label
                      htmlFor="new-pin"
                      className="text-sm font-medium text-[var(--neelo-navy)] flex items-center gap-2"
                    >
                      <Key className="w-4 h-4 text-[var(--neelo-gray-dark)]" />
                      Nuevo PIN (4 dígitos)
                    </Label>
                    <Input
                      id="new-pin"
                      type="text"
                      inputMode="numeric"
                      pattern="\d{4}"
                      maxLength={4}
                      value={newPin}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '')
                        setNewPin(value)
                      }}
                      placeholder="• • • •"
                      className={cn(
                        "h-12 font-mono text-center text-xl tracking-[0.5em]",
                        "border-2 border-[var(--neelo-gray)]/50 rounded-xl",
                        "focus:border-[var(--neelo-navy)] focus:ring-4 focus:ring-[var(--neelo-navy)]/10",
                        "transition-all duration-200"
                      )}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="confirm-pin"
                      className="text-sm font-medium text-[var(--neelo-navy)] flex items-center gap-2"
                    >
                      <Key className="w-4 h-4 text-[var(--neelo-gray-dark)]" />
                      Confirmar PIN
                    </Label>
                    <Input
                      id="confirm-pin"
                      type="text"
                      inputMode="numeric"
                      pattern="\d{4}"
                      maxLength={4}
                      value={confirmPin}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '')
                        setConfirmPin(value)
                      }}
                      placeholder="• • • •"
                      className={cn(
                        "h-12 font-mono text-center text-xl tracking-[0.5em]",
                        "border-2 border-[var(--neelo-gray)]/50 rounded-xl",
                        "focus:border-[var(--neelo-navy)] focus:ring-4 focus:ring-[var(--neelo-navy)]/10",
                        "transition-all duration-200",
                        newPin && confirmPin && newPin !== confirmPin && "border-red-400 focus:border-red-500"
                      )}
                      required
                    />
                    {newPin && confirmPin && newPin !== confirmPin && (
                      <p className="text-xs text-red-500 mt-1">Los PINs no coinciden</p>
                    )}
                  </div>
                </div>

                <SubmitButton
                  loading={loading}
                  text="Actualizar PIN"
                  disabled={newPin.length !== 4 || confirmPin.length !== 4 || newPin !== confirmPin}
                />
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Componente para la tarjeta de estado (usuario/PIN)
interface StatusCardProps {
  icon: React.ReactNode
  iconBg: string
  label: string
  value: string
  badge: { text: string; variant: 'success' | 'warning' }
}

function StatusCard({ icon, iconBg, label, value, badge }: StatusCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white border border-[var(--neelo-gray)]/40 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="absolute inset-0 bg-gradient-to-r from-[var(--neelo-navy)]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="relative flex items-center gap-4 p-4">
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shadow-lg", iconBg)}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-[var(--neelo-gray-dark)] uppercase tracking-wider">
            {label}
          </p>
          <p className="font-semibold text-lg text-[var(--neelo-navy)] truncate mt-0.5">{value}</p>
        </div>
        <div className={cn(
          "px-3 py-1.5 rounded-full text-xs font-medium",
          badge.variant === 'success' && "bg-emerald-50 border border-emerald-200 text-emerald-700"
        )}>
          {badge.text}
        </div>
      </div>
    </div>
  )
}

// Componente reutilizable para inputs
interface InputFieldProps {
  id: string
  label: string
  icon: React.ReactNode
  type: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder: string
  showToggle?: boolean
  showPassword?: boolean
  onTogglePassword?: () => void
  required?: boolean
  minLength?: number
}

function InputField({
  id,
  label,
  icon,
  type,
  value,
  onChange,
  placeholder,
  showToggle,
  showPassword,
  onTogglePassword,
  required,
  minLength,
}: InputFieldProps) {
  return (
    <div className="space-y-2">
      <Label
        htmlFor={id}
        className="text-sm font-medium text-[var(--neelo-navy)] flex items-center gap-2"
      >
        <span className="text-[var(--neelo-gray-dark)]">{icon}</span>
        {label}
      </Label>
      <div className="relative group">
        <Input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={cn(
            "h-12 pl-4 pr-12 rounded-xl",
            "border-2 border-[var(--neelo-gray)]/50",
            "focus:border-[var(--neelo-navy)] focus:ring-4 focus:ring-[var(--neelo-navy)]/10",
            "placeholder:text-[var(--neelo-gray-dark)]/50",
            "transition-all duration-200"
          )}
          required={required}
          minLength={minLength}
        />
        {showToggle && (
          <button
            type="button"
            onClick={onTogglePassword}
            className={cn(
              "absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-md",
              "text-[var(--neelo-gray-dark)] hover:text-[var(--neelo-navy)]",
              "hover:bg-[var(--neelo-cream-light)]",
              "transition-all duration-200"
            )}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  )
}

// Componente para el botón de submit
interface SubmitButtonProps {
  loading: boolean
  text: string
  disabled?: boolean
}

function SubmitButton({ loading, text, disabled }: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      disabled={loading || disabled}
      className={cn(
        "w-full h-12 rounded-xl text-base font-semibold text-white",
        "bg-gradient-to-r from-[var(--neelo-navy)] to-[var(--neelo-navy-dark)]",
        "hover:from-[var(--neelo-navy-dark)] hover:to-[var(--neelo-navy-dark)]",
        "shadow-lg shadow-[var(--neelo-navy)]/25 hover:shadow-xl hover:shadow-[var(--neelo-navy)]/30",
        "transform hover:-translate-y-0.5",
        "transition-all duration-200",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
      )}
    >
      {loading ? (
        <div className="flex items-center gap-2 text-white">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Procesando...</span>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-white">
          <Check className="w-5 h-5" />
          <span>{text}</span>
        </div>
      )}
    </Button>
  )
}
