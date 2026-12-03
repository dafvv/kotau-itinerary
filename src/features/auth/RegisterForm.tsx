import { useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { mapAuthErrorMessage, registerSchema } from '@/lib/api/auth'
import { Input, Button } from '@/components/ui'
import { MailCheck } from 'lucide-react'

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
      setError(
        validation.error.issues[0]?.message ??
          'Periksa kembali data pendaftaran Anda.'
      )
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
          className="p-4 rounded-xl bg-primary-50 border border-primary-200 text-stone-800 space-y-2"
        >
          <div className="flex items-center gap-2 text-primary-800 font-semibold text-sm">
            <MailCheck size={18} strokeWidth={1.75} />
            <h2>Cek kotak masuk email Anda</h2>
          </div>
          <p className="text-xs leading-relaxed text-stone-600">
            Kami telah mengirimkan tautan konfirmasi ke{' '}
            <strong className="text-stone-900">{confirmationEmail}</strong>. Silakan buka email
            tersebut untuk mengaktifkan akun sebelum masuk.
          </p>
        </div>

        {onSwitchToLogin && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            onClick={onSwitchToLogin}
          >
            Kembali ke halaman masuk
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
          className="p-3.5 mb-4 rounded-xl bg-error-bg border border-error/20 text-error text-xs font-medium"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="reg-username"
          label="Username"
          type="text"
          autoComplete="username"
          placeholder="cth: nadia_traveler"
          hint="3–24 karakter: huruf kecil, angka, atau garis bawah."
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <Input
          id="reg-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          id="reg-password"
          label="Kata sandi"
          type="password"
          autoComplete="new-password"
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
          disabled={!email.trim() || !username.trim() || !password}
        >
          Buat Akun
        </Button>
      </form>

      {onSwitchToLogin && (
        <p className="mt-5 text-center text-xs text-stone-500">
          Sudah punya akun?{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="font-semibold text-primary-600 hover:text-primary-700 hover:underline cursor-pointer"
          >
            Masuk di sini
          </button>
        </p>
      )}
    </div>
  )
}
