'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Building2, Lock, User, Eye, EyeOff, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const [error, setError] = useState('')
  const [isFirstLogin, setIsFirstLogin] = useState(false)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/check')
      const data = await response.json()

      if (data.authenticated) {
        router.replace('/')
        return
      }

      setIsFirstLogin(data.isFirstLogin)
    } catch {
      // Continue to login page
    } finally {
      setChecking(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (response.ok) {
        router.replace('/')
      } else {
        setError(data.error || 'Error al iniciar sesion')
      }
    } catch {
      setError('Error de conexion')
    } finally {
      setLoading(false)
    }
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--neelo-navy)]" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] px-4">
      <Card className="w-full max-w-md border-[rgba(30,58,95,0.1)]">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br from-[var(--neelo-navy)] to-[var(--neelo-navy-dark)]">
              <Building2 className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="neelo-title text-2xl">neelo</CardTitle>
          <CardDescription className="neelo-label text-base">
            {isFirstLogin
              ? 'Configura tu usuario y contraseña para comenzar'
              : 'Accede a tu panel de pagos'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="neelo-name text-[var(--neelo-navy)]">
                Usuario
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--neelo-gray-dark)]" />
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Tu nombre de usuario"
                  className="pl-10 border-[var(--neelo-gray)] focus:border-[var(--neelo-navy)]"
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="neelo-name text-[var(--neelo-navy)]">
                Contraseña
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--neelo-gray-dark)]" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isFirstLogin ? 'Crea una contraseña segura' : 'Tu contraseña'}
                  className="pl-10 pr-10 border-[var(--neelo-gray)] focus:border-[var(--neelo-navy)]"
                  required
                  autoComplete={isFirstLogin ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--neelo-gray-dark)] hover:text-[var(--neelo-navy)] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-sm text-center py-2 px-3 rounded-lg bg-red-50 text-red-600 border border-red-200">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[var(--neelo-navy)] hover:bg-[var(--neelo-navy-dark)] text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  {isFirstLogin ? 'Configurando...' : 'Entrando...'}
                </>
              ) : isFirstLogin ? (
                'Crear cuenta'
              ) : (
                'Entrar'
              )}
            </Button>

            {isFirstLogin && (
              <p className="text-xs text-center text-[var(--neelo-gray-dark)] mt-4">
                Estas credenciales se guardaran de forma segura y podras cambiarlas desde Ajustes
              </p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
