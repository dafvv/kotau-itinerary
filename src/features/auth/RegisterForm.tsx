import { useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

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

  return (
    <div className="w-full">
      {error && (
        <div className="p-3 mb-4 bg-bauhaus-red/10 border-2 border-bauhaus-red text-bauhaus-red text-xs font-black uppercase tracking-wider">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="reg-username"
          label="USERNAME"
          type="text"
          autoComplete="username"
          placeholder="cth: budi_traveler"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <Input
          id="reg-email"
          label="EMAIL"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          id="reg-password"
          label="PASSWORD"
          type="password"
          autoComplete="new-password"
          placeholder="Min. 8 karakter"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Button
          type="submit"
          variant="cta"
          size="lg"
          className="w-full mt-2"
          isLoading={isLoading}
          disabled={!email}
        >
          Buat Akun Sekarang
        </Button>
      </form>

      {onSwitchToLogin && (
        <p className="mt-5 text-center text-xs font-bold text-neutral-600 uppercase tracking-wider">
          Sudah punya akun?{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="font-black text-bauhaus-blue hover:text-bauhaus-red underline cursor-pointer"
          >
            Masuk di sini
          </button>
        </p>
      )}
    </div>
  )
}

