import { z } from 'zod'
import type { User } from '@supabase/supabase-js'
import { supabase, getSupabaseErrorMessage } from '../supabase'
import type { Database, Json } from '@/types/database'
import type {
  AuthUser,
  Profile,
  RoleRequest,
  RoleRequestStatus,
  RoleRequestWithApplicant,
  UpdateProfilePayload,
  UserCategory,
} from '@/types/user'

type ProfileRow = Database['public']['Tables']['profiles']['Row']
type RoleRequestRow = Database['public']['Tables']['role_requests']['Row']

export const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid.'),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter.'),
})

export const registerSchema = z.object({
  email: z.string().trim().email('Format email tidak valid.'),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter.'),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9_]{3,24}$/,
      'Username harus 3–24 karakter (huruf kecil, angka, atau garis bawah).'
    ),
  fullName: z.string().trim().max(80, 'Nama lengkap maksimal 80 karakter.').optional(),
})

export const passwordResetSchema = z.object({
  password: z.string().min(8, 'Kata sandi minimal 8 karakter.'),
})

export const roleRequestSchema = z
  .object({
    requestedCategory: z.enum(['lc', 'lg']),
    businessName: z.string().trim().max(120, 'Nama usaha maksimal 120 karakter.').optional(),
    organization: z.string().trim().max(120, 'Nama instansi maksimal 120 karakter.').optional(),
    details: z.record(z.string(), z.unknown()).optional(),
  })
  .superRefine((val, ctx) => {
    if (val.requestedCategory === 'lc' && (!val.businessName || val.businessName.length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['businessName'],
        message: 'Nama usaha atau komunitas wajib diisi (minimal 2 karakter).',
      })
    }
    if (val.requestedCategory === 'lg' && (!val.organization || val.organization.length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['organization'],
        message: 'Nama instansi atau dinas wajib diisi (minimal 2 karakter).',
      })
    }
  })

export type RegisterInput = z.infer<typeof registerSchema>
export type RoleRequestInput = z.infer<typeof roleRequestSchema>

export interface RegisterResult {
  user: AuthUser | null
  profile: Profile | null
  needsEmailConfirmation: boolean
}

export function mapAuthErrorMessage(error: unknown): string {
  if (error instanceof z.ZodError) {
    return error.issues[0]?.message ?? 'Data yang dimasukkan tidak valid.'
  }

  const raw = getSupabaseErrorMessage(error)
  const lower = raw.toLowerCase()

  if (lower.includes('invalid login credentials') || lower.includes('invalid_credentials')) {
    return 'Email atau kata sandi salah.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Email belum dikonfirmasi. Silakan cek kotak masuk atau folder spam Anda.'
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Email ini sudah terdaftar. Silakan masuk dengan akun Anda.'
  }
  if (lower.includes('rate limit') || lower.includes('too many requests') || lower.includes('429')) {
    return 'Terlalu banyak percobaan. Silakan tunggu beberapa saat sebelum mencoba lagi.'
  }
  if (lower.includes('password should be at least')) {
    return 'Kata sandi minimal 8 karakter.'
  }
  if (lower.includes('same password') || lower.includes('different from the old password')) {
    return 'Kata sandi baru harus berbeda dari kata sandi sebelumnya.'
  }

  return raw
}

export function toAuthUser(user: User): AuthUser {
  const metadata = user.user_metadata ?? {}
  return {
    id: user.id,
    email: user.email ?? null,
    user_metadata: {
      avatar_url: typeof metadata.avatar_url === 'string' ? metadata.avatar_url : undefined,
      full_name: typeof metadata.full_name === 'string' ? metadata.full_name : undefined,
      name: typeof metadata.name === 'string' ? metadata.name : undefined,
    },
  }
}

function mapProfileRow(row: ProfileRow): Profile {
  const category: UserCategory =
    row.category === 'lc' || row.category === 'lg' ? row.category : 'traveler'

  return {
    id: row.id,
    username: row.username,
    full_name: row.full_name,
    avatar_url: row.avatar_url,
    category,
    bio: row.bio,
    location: row.location,
    website: row.website,
    is_verified: row.is_verified,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

function mapRoleRequestRow(row: RoleRequestRow): RoleRequest {
  const requestedCategory = row.requested_category === 'lg' ? 'lg' : 'lc'
  const status: RoleRequestStatus =
    row.status === 'approved' || row.status === 'rejected' ? row.status : 'pending'
  const details =
    row.details && typeof row.details === 'object' && !Array.isArray(row.details)
      ? (row.details as Record<string, unknown>)
      : {}

  return {
    id: row.id,
    user_id: row.user_id,
    requested_category: requestedCategory,
    business_name: row.business_name,
    organization: row.organization,
    details,
    status,
    reviewed_by: row.reviewed_by,
    reviewed_at: row.reviewed_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  return data ? mapProfileRow(data as ProfileRow) : null
}

export async function loginWithEmail(email: string, password: string): Promise<Profile> {
  const parsed = loginSchema.parse({ email, password })

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.email,
    password: parsed.password,
  })

  if (error) {
    throw new Error(mapAuthErrorMessage(error))
  }
  if (!data.user) {
    throw new Error('Autentikasi gagal. Silakan coba lagi.')
  }

  const profile = await fetchProfile(data.user.id)
  if (!profile) {
    throw new Error('Profil pengguna tidak ditemukan. Silakan hubungi dukungan.')
  }

  return profile
}

export async function registerWithEmail(input: RegisterInput): Promise<RegisterResult> {
  const parsed = registerSchema.parse(input)

  const emailRedirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : undefined

  const { data, error } = await supabase.auth.signUp({
    email: parsed.email,
    password: parsed.password,
    options: {
      emailRedirectTo,
      data: {
        username: parsed.username,
        full_name: parsed.fullName || parsed.username,
      },
    },
  })

  if (error) {
    throw new Error(mapAuthErrorMessage(error))
  }
  if (!data.user) {
    throw new Error('Registrasi gagal. Silakan coba lagi.')
  }

  const needsEmailConfirmation = !data.session
  if (needsEmailConfirmation) {
    return {
      user: toAuthUser(data.user),
      profile: null,
      needsEmailConfirmation: true,
    }
  }

  let profile = await fetchProfile(data.user.id)
  if (!profile) {
    await new Promise((resolve) => setTimeout(resolve, 300))
    profile = await fetchProfile(data.user.id)
  }

  return {
    user: toAuthUser(data.user),
    profile,
    needsEmailConfirmation: false,
  }
}

export async function logoutUser(): Promise<void> {
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error(mapAuthErrorMessage(error))
}

export async function updateProfile(
  userId: string,
  payload: UpdateProfilePayload
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update({
      username: payload.username,
      full_name: payload.full_name,
      avatar_url: payload.avatar_url,
      bio: payload.bio,
      location: payload.location,
      website: payload.website,
    })
    .eq('id', userId)
    .select('*')
    .single()

  if (error) throw error
  return mapProfileRow(data as ProfileRow)
}

export async function requestPasswordReset(email: string): Promise<void> {
  const validEmail = z.string().trim().email('Format email tidak valid.').parse(email)
  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/auth/callback?type=recovery` : undefined

  const { error } = await supabase.auth.resetPasswordForEmail(validEmail, { redirectTo })
  if (error) throw new Error(mapAuthErrorMessage(error))
}

export async function updatePassword(newPassword: string): Promise<void> {
  const parsed = passwordResetSchema.parse({ password: newPassword })
  const { error } = await supabase.auth.updateUser({ password: parsed.password })
  if (error) throw new Error(mapAuthErrorMessage(error))
}

export async function requestRoleUpgrade(input: RoleRequestInput): Promise<RoleRequest> {
  const parsed = roleRequestSchema.parse(input)

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error('Anda harus masuk terlebih dahulu untuk mengajukan permohonan peran.')
  }

  const { data, error } = await supabase
    .from('role_requests')
    .insert({
      user_id: user.id,
      requested_category: parsed.requestedCategory,
      business_name: parsed.businessName ?? null,
      organization: parsed.organization ?? null,
      details: (parsed.details ?? {}) as Json,
      status: 'pending',
    })
    .select('*')
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error('Anda sudah memiliki pengajuan peran yang sedang ditinjau.')
    }
    throw error
  }

  return mapRoleRequestRow(data as RoleRequestRow)
}

export async function fetchMyRoleRequests(): Promise<RoleRequest[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from('role_requests')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map((row) => mapRoleRequestRow(row as RoleRequestRow))
}

type RoleRequestQueueRow = RoleRequestRow & {
  applicant?: {
    username: string
    full_name: string | null
    avatar_url: string | null
    location: string | null
  } | null
}

export async function fetchRoleRequestsQueue(
  status?: RoleRequestStatus | 'all'
): Promise<RoleRequestWithApplicant[]> {
  let query = supabase
    .from('role_requests')
    .select(
      '*, applicant:profiles!role_requests_user_id_fkey(username, full_name, avatar_url, location)'
    )
    .order('created_at', { ascending: false })

  if (status && status !== 'all') {
    query = query.eq('status', status)
  }

  const { data, error } = await query
  if (error) throw error

  return (data ?? []).map((row) => {
    const typed = row as unknown as RoleRequestQueueRow
    return {
      ...mapRoleRequestRow(typed),
      applicant: typed.applicant ?? null,
    }
  })
}

export async function reviewRoleRequest(
  requestId: string,
  decision: 'approved' | 'rejected',
  note?: string
): Promise<RoleRequest> {
  const { data, error } = await supabase.rpc('review_role_request', {
    p_request_id: requestId,
    p_decision: decision,
    p_note: note?.trim() || null,
  })

  if (error) throw error
  return mapRoleRequestRow(data as RoleRequestRow)
}
