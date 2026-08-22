import { useState } from 'react'
import { Building2, Store, User } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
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
    if (!email) return
    setError(null)
    setIsLoading(true)

    try {
      await login(email, password || 'password123')
      onSuccess?.()
    } catch (err: any) {
      setError(err?.message || 'Gagal masuk. Periksa email dan password Anda.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDemoLogin = async (demoEmail: string) => {
    setError(null)
    setIsLoading(true)
    try {
      await login(demoEmail, 'password123')
      onSuccess?.()
    } catch (err: any) {
      setError(err?.message || 'Gagal masuk demo.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full">
      {error && (
        <div className="p-3 mb-4 bg-bauhaus-red/10 border-2 border-bauhaus-red text-bauhaus-red text-xs font-black uppercase tracking-wider">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="login-email"
          label="EMAIL / USERNAME"
          type="text"
          autoComplete="email"
          placeholder="nama@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          id="login-password"
          label="PASSWORD"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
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
          disabled={!email}
        >
          Masuk Sekarang
        </Button>
      </form>

      {/* Quick Demo Access Buttons */}
      <div className="mt-6 pt-4 border-t-2 border-neutral-900">
        <p className="text-[10px] font-black text-neutral-700 uppercase tracking-widest mb-3 text-center">
          PILIHAN AKUN DEMO INSTAN:
        </p>
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDemoLogin('traveler@kotau.id')}
            className="text-[11px] font-black tracking-wider w-full px-1 hover:bg-bauhaus-yellow focus-visible:outline-none focus-visible:bg-bauhaus-yellow"
            leftIcon={<User size={14} strokeWidth={2.5} />}
          >
            Traveler
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDemoLogin('mitra@kotau.id')}
            className="text-[11px] font-black tracking-wider w-full px-1 hover:bg-bauhaus-yellow focus-visible:outline-none focus-visible:bg-bauhaus-yellow"
            leftIcon={<Store size={14} strokeWidth={2.5} />}
          >
            Mitra LC
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDemoLogin('gov@kotau.id')}
            className="text-[11px] font-black tracking-wider w-full px-1 hover:bg-bauhaus-yellow focus-visible:outline-none focus-visible:bg-bauhaus-yellow"
            leftIcon={<Building2 size={14} strokeWidth={2.5} />}
          >
            Pemda LG
          </Button>
        </div>
      </div>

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
