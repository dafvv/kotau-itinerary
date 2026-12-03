import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { mapAuthErrorMessage, passwordResetSchema, updatePassword } from '@/lib/api/auth'
import { Input, Button } from '@/components/ui'

type CallbackStatus = 'processing' | 'recovery' | 'success' | 'error'

function getSafeRedirect(raw: string | null, fallback = '/trips'): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) {
    return fallback
  }
  return raw
}

export function AuthCallbackPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const urlError = searchParams.get('error_description') || searchParams.get('error')
  const redirectTarget = getSafeRedirect(searchParams.get('redirect'), '/trips')
  const [status, setStatus] = useState<CallbackStatus>(urlError ? 'error' : 'processing')
  const [errorMessage, setErrorMessage] = useState<string | null>(
    urlError ? mapAuthErrorMessage(new Error(urlError)) : null
  )
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const exchangeAttemptedRef = useRef(false)

  useEffect(() => {
    if (urlError || exchangeAttemptedRef.current) return
    exchangeAttemptedRef.current = true

    let isActive = true
    const typeParam = searchParams.get('type')
    const codeParam = searchParams.get('code')

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isActive) return
      if (event === 'PASSWORD_RECOVERY') {
        setStatus('recovery')
        return
      }
      if (event === 'SIGNED_IN' && session) {
        if (typeParam === 'recovery') {
          setStatus('recovery')
        } else {
          setStatus('success')
          navigate(redirectTarget, { replace: true })
        }
      }
    })

    const completeAuth = async () => {
      try {
        const {
          data: { session: existingSession },
        } = await supabase.auth.getSession()

        if (existingSession) {
          if (!isActive) return
          if (typeParam === 'recovery') {
            setStatus('recovery')
          } else {
            setStatus('success')
            navigate(redirectTarget, { replace: true })
          }
          return
        }

        if (codeParam) {
          const { data, error } = await supabase.auth.exchangeCodeForSession(codeParam)
          if (error) throw error
          if (!isActive) return

          if (typeParam === 'recovery') {
            setStatus('recovery')
            return
          }
          if (data.session) {
            setStatus('success')
            navigate(redirectTarget, { replace: true })
            return
          }
        }

        // Wait briefly for hash/URL session detection before failing
        await new Promise((resolve) => setTimeout(resolve, 800))
        if (!isActive) return

        const {
          data: { session: delayedSession },
        } = await supabase.auth.getSession()

        if (delayedSession) {
          if (typeParam === 'recovery') {
            setStatus('recovery')
          } else {
            setStatus('success')
            navigate(redirectTarget, { replace: true })
          }
          return
        }

        setStatus('error')
        setErrorMessage('Tautan konfirmasi tidak valid atau telah kedaluwarsa.')
      } catch (err: unknown) {
        if (!isActive) return
        setStatus('error')
        setErrorMessage(mapAuthErrorMessage(err))
      }
    }

    void completeAuth()

    return () => {
      isActive = false
      subscription.unsubscribe()
    }
  }, [navigate, redirectTarget, searchParams, urlError])

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError(null)

    const parsed = passwordResetSchema.safeParse({ password: newPassword })
    if (!parsed.success) {
      setPasswordError(parsed.error.issues[0]?.message ?? 'Kata sandi minimal 8 karakter.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Konfirmasi kata sandi tidak cocok.')
      return
    }

    setIsUpdatingPassword(true)
    try {
      await updatePassword(parsed.data.password)
      navigate('/auth', { replace: true })
    } catch (err: unknown) {
      setPasswordError(mapAuthErrorMessage(err))
    } finally {
      setIsUpdatingPassword(false)
    }
  }

  if (status === 'recovery') {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-surface-card border border-stone-200 rounded-2xl shadow-sm p-6 sm:p-7 space-y-4">
          <div>
            <h1 className="font-display text-2xl font-semibold text-stone-900">
              Atur kata sandi baru
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Masukkan kata sandi baru minimal 8 karakter untuk akun KotaU Anda.
            </p>
          </div>

          {passwordError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-error-bg border border-error/20 text-error text-xs font-medium"
            >
              {passwordError}
            </div>
          )}

          <form onSubmit={handlePasswordReset} noValidate className="space-y-4">
            <Input
              id="recovery-password"
              label="Kata sandi baru"
              type="password"
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Input
              id="recovery-confirm-password"
              label="Konfirmasi kata sandi"
              type="password"
              autoComplete="new-password"
              placeholder="Ulangi kata sandi baru"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={isUpdatingPassword}
            >
              Simpan Kata Sandi Baru
            </Button>
          </form>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-surface-card border border-stone-200 rounded-2xl shadow-sm p-6 sm:p-7 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-error-bg text-error flex items-center justify-center mx-auto">
            <AlertCircle size={22} strokeWidth={1.75} />
          </div>
          <h1 className="text-lg font-semibold text-stone-900">
            Verifikasi autentikasi gagal
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed">
            {errorMessage ?? 'Tautan tidak valid atau sudah kedaluwarsa.'}
          </p>
          <Link
            to="/auth"
            className="inline-flex items-center justify-center px-5 h-10 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm shadow-xs transition-colors"
          >
            Kembali ke halaman masuk
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2
          className="h-7 w-7 animate-spin text-primary-600"
          role="status"
          aria-label="Memproses autentikasi..."
        />
        <p className="text-sm font-medium text-stone-600">
          Memproses verifikasi akun...
        </p>
      </div>
    </div>
  )
}
