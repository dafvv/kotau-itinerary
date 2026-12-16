import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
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
  const [showPassword, setShowPassword] = useState(false)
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
          className="p-3.5 mb-4 rounded-2xl bg-pastel-blush border border-pastel-blush-border text-pastel-blush-ink text-xs font-medium"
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
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Minimal 8 karakter"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          rightAddon={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              className="flex items-center text-ink-400 hover:text-ink-700 transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
          required
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          pill
          className="w-full mt-2"
          isLoading={isLoading}
          disabled={!email.trim() || !password}
        >
          Masuk
        </Button>
      </form>

      {onSwitchToRegister && (
        <p className="mt-5 text-center text-xs text-ink-500">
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
