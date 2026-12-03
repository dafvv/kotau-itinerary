import { useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { loginSchema, mapAuthErrorMessage } from '@/lib/api/auth'
import { Input, Button } from '@/components/ui'

interface LoginFormProps {
  onSuccess?: () => void
  onSwitchToRegister?: () => void
}

export function LoginForm({ onSuccess, onSwitchToRegister }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { login } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const validation = loginSchema.safeParse({ email, password })
    if (!validation.success) {
      setError(
        validation.error.issues[0]?.message ??
          'Periksa kembali email dan kata sandi Anda.'
      )
      return
    }

    setIsLoading(true)
    try {
      await login(validation.data.email, validation.data.password)
      onSuccess?.()
    } catch (err: unknown) {
      setError(mapAuthErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full">
      {error && (
        <div
          role="alert"
          className="p-3.5 mb-4 rounded-xl bg-error-bg border border-error/20 text-error text-xs font-medium"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          id="login-password"
          label="Kata sandi"
          type="password"
          autoComplete="current-password"
          placeholder="Minimal 8 karakter"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full mt-2"
          isLoading={isLoading}
          disabled={!email.trim() || !password}
        >
          Masuk
        </Button>
      </form>

      {onSwitchToRegister && (
        <p className="mt-5 text-center text-xs text-stone-500">
          Belum punya akun?{' '}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-semibold text-primary-600 hover:text-primary-700 hover:underline cursor-pointer"
          >
            Daftar di sini
          </button>
        </p>
      )}
    </div>
  )
}
