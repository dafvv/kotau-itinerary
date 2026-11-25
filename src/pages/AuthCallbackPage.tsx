import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { mapAuthErrorMessage, passwordResetSchema, updatePassword } from '@/lib/api/auth'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

type CallbackStatus = 'processing' | 'recovery' | 'success' | 'error'

export function AuthCallbackPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const urlError = searchParams.get('error_description') || searchParams.get('error')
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
          navigate('/dashboard', { replace: true })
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
            navigate('/dashboard', { replace: true })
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
            navigate('/dashboard', { replace: true })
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
            navigate('/dashboard', { replace: true })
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
  }, [navigate, searchParams, urlError])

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
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border-2 border-neutral-900 shadow-hard p-6 space-y-4">
          <h1 className="font-display text-xl font-black uppercase tracking-tight text-neutral-900">
            Atur Kata Sandi Baru
          </h1>
          <p className="text-xs text-neutral-600">
            Masukkan kata sandi baru minimal 8 karakter untuk akun KotaU Anda.
          </p>

          {passwordError && (
            <div
              role="alert"
              className="p-3 bg-bauhaus-red/10 border-2 border-bauhaus-red text-bauhaus-red text-xs font-bold"
            >
              {passwordError}
            </div>
          )}

          <form onSubmit={handlePasswordReset} noValidate className="space-y-4">
            <Input
              id="recovery-password"
              label="KATA SANDI BARU"
              type="password"
              autoComplete="new-password"
              placeholder="Min. 8 karakter"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Input
              id="recovery-confirm-password"
              label="KONFIRMASI KATA SANDI"
              type="password"
              autoComplete="new-password"
              placeholder="Ulangi kata sandi baru"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <Button
              type="submit"
              variant="secondary"
              size="lg"
              className="w-full uppercase tracking-widest"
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
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border-2 border-neutral-900 shadow-hard p-6 text-center space-y-4">
          <h1 className="font-display text-xl font-black uppercase tracking-tight text-neutral-900">
            Verifikasi Autentikasi Gagal
          </h1>
          <p className="text-xs text-neutral-700 leading-relaxed">
            {errorMessage ?? 'Tautan tidak valid atau sudah kedaluwarsa.'}
          </p>
          <Link
            to="/auth"
            className="inline-flex items-center justify-center px-6 h-[40px] bg-primary-700 hover:bg-primary-600 text-neutral-0 font-bold text-xs uppercase tracking-wider border border-neutral-900 shadow-hard-sm transition-colors"
          >
            Kembali ke Halaman Masuk
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="text-center">
        <div
          className="mx-auto mb-4 h-8 w-8 animate-spin border-4 border-neutral-900 border-t-bauhaus-yellow shadow-hard-sm"
          role="status"
          aria-label="Memproses autentikasi..."
        />
        <p className="text-xs font-black text-neutral-900 uppercase tracking-wider">
          Memproses autentikasi...
        </p>
      </div>
    </div>
  )
}
