import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/features/auth/useAuth'

interface RegisterFormProps {
  onSuccess?: () => void
  onSwitchToLogin?: () => void
}

export function RegisterForm({ onSuccess, onSwitchToLogin }: RegisterFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { register } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setError(null)
    setIsLoading(true)

    try {
      await register(email, password || 'password123', username || email.split('@')[0])
      onSuccess?.()
    } catch (err: any) {
      setError(err?.message || 'Registrasi gagal. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleRegister = async () => {
    setError(null)
    setIsLoading(true)
    try {
      await register('google_user@kotau.id', 'password123', 'google_user')
      onSuccess?.()
    } catch (err: any) {
      setError(err?.message || 'Registrasi gagal. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full">
      {error && (
        <div className="p-3 mb-4 rounded-xl bg-brand-red/10 border border-brand-red/20 text-brand-red text-xs font-semibold animate-in fade-in">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="reg-username"
          label="Username"
          type="text"
          autoComplete="username"
          placeholder="cth: traveler_yogi"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <Input
          id="reg-email"
          label="Email (Any input accepted)"
          type="text"
          autoComplete="email"
          placeholder="nama@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          id="reg-password"
          label="Password (Any input accepted)"
          type="password"
          autoComplete="new-password"
          placeholder="Min. 8 karakter"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isLoading}
          className="w-full mt-6"
        >
          Buat Akun
        </Button>
      </form>

      {}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-surface-card px-3 text-xs text-text-muted">atau daftar dengan</span>
        </div>
      </div>

      <Button
        type="button"
        variant="secondary"
        size="lg"
        isLoading={isLoading}
        onClick={handleGoogleRegister}
        className="w-full"
        leftIcon={
          !isLoading ? (
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
          ) : undefined
        }
      >
        Daftar dengan Google
      </Button>

      {onSwitchToLogin && (
        <p className="mt-6 text-center text-sm text-text-secondary">
          Sudah punya akun?{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="font-semibold text-brand-blue hover:underline cursor-pointer"
          >
            Masuk di sini
          </button>
        </p>
      )}
    </div>
  )
}
