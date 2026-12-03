import { useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { mapAuthErrorMessage, registerSchema } from '@/lib/api/auth'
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
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null)
  const { register } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const validation = registerSchema.safeParse({ email, password, username })
    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? 'Periksa kembali data pendaftaran Anda.')
      return
    }

    setIsLoading(true)
    try {
      const result = await register(
        validation.data.email,
        validation.data.password,
        validation.data.username,
        validation.data.fullName
      )

      if (result.needsEmailConfirmation) {
        setConfirmationEmail(validation.data.email)
      } else {
        onSuccess?.()
      }
    } catch (err: unknown) {
      setError(mapAuthErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  if (confirmationEmail) {
    return (
      <div className="w-full space-y-4">
        <div
          role="status"
          className="p-4 bg-primary-50 border-2 border-primary-700 text-neutral-900 space-y-2"
        >
          <h2 className="text-sm font-black uppercase tracking-wider text-primary-800">
            Cek Kotak Masuk Email Anda
          </h2>
          <p className="text-xs leading-relaxed text-neutral-700">
            Kami telah mengirimkan tautan konfirmasi ke <strong>{confirmationEmail}</strong>.
            Silakan buka email tersebut untuk mengaktifkan akun Anda sebelum masuk.
          </p>
        </div>

        {onSwitchToLogin && (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full uppercase tracking-widest"
            onClick={onSwitchToLogin}
          >
            Kembali ke Halaman Masuk
          </Button>
        )}
      </div>
    )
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
          label="KATA SANDI"
          type="password"
          autoComplete="new-password"
          placeholder="Min. 8 karakter"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Button
          type="submit"
          variant="accent"
          size="lg"
          className="w-full mt-2"
          isLoading={isLoading}
          disabled={!email.trim() || !username.trim() || !password}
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
