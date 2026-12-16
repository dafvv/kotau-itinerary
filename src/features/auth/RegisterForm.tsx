import { useState } from 'react'
import { Eye, EyeOff, MailCheck } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { mapAuthErrorMessage, registerSchema } from '@/lib/api/auth'
import { Input, Button } from '@/components/ui'

interface RegisterFormProps {
  onSuccess?: () => void
  onSwitchToLogin?: () => void
}

export function RegisterForm({ onSuccess, onSwitchToLogin }: RegisterFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [showPassword, setShowPassword] = useState(false)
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
          className="p-4 rounded-2xl bg-pastel-sky/75 border border-pastel-sky-border text-ink-800 space-y-2"
        >
          <div className="flex items-center gap-2 text-pastel-sky-ink font-semibold text-sm">
            <MailCheck size={18} strokeWidth={1.75} aria-hidden="true" />
            <h2>Cek kotak masuk email Anda</h2>
          </div>
          <p className="text-xs leading-relaxed text-ink-600">
            Kami telah mengirimkan tautan konfirmasi ke{' '}
            <strong className="text-ink-900">{confirmationEmail}</strong>. Silakan buka email
            tersebut untuk mengaktifkan akun sebelum masuk.
          </p>
        </div>

        {onSwitchToLogin && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            pill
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
          className="p-3.5 mb-4 rounded-2xl bg-pastel-blush border border-pastel-blush-border text-pastel-blush-ink text-xs font-medium"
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
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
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
          disabled={!email.trim() || !username.trim() || !password}
        >
          Buat Akun
        </Button>
      </form>

      {onSwitchToLogin && (
        <p className="mt-5 text-center text-xs text-ink-500">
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
