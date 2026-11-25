import { useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { loginSchema, mapAuthErrorMessage } from '@/lib/api/auth'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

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
      setError(validation.error.issues[0]?.message ?? 'Periksa kembali email dan kata sandi Anda.')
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
          className="p-3 mb-4 bg-bauhaus-red/10 border-2 border-bauhaus-red text-bauhaus-red text-xs font-bold tracking-wide"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="login-email"
          label="EMAIL"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          id="login-password"
          label="KATA SANDI"
          type="password"
          autoComplete="current-password"
          placeholder="Min. 8 karakter"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Button
          type="submit"
          variant="secondary"
          size="lg"
          className="w-full uppercase tracking-widest mt-2"
          isLoading={isLoading}
          disabled={!email.trim() || !password}
        >
          Masuk Sekarang
        </Button>
      </form>

      {onSwitchToRegister && (
        <p className="mt-5 text-center text-xs font-bold text-neutral-600 uppercase tracking-wider">
          Belum punya akun?{' '}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-black text-bauhaus-blue hover:text-bauhaus-red underline cursor-pointer"
          >
            Daftar di sini
          </button>
        </p>
      )}
    </div>
  )
}
