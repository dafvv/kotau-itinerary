import { supabase } from '../supabase'
import type { Listing, CreateListingPayload, TransportRoute } from '@/types/listing'

export async function fetchListings(): Promise<Listing[]> {
  try {
    const { data, error } = await supabase.from('listings').select('*').eq('is_active', true)
    if (error) throw error
    return (data ?? []) as Listing[]
  } catch (err) {
    console.warn('[KotaU Listings API] Supabase fetch failed:', err)
    return []
  }
}

export async function fetchListingById(id: string): Promise<Listing | null> {
  try {
    const { data, error } = await supabase.from('listings').select('*').eq('id', id).maybeSingle()
    if (error) throw error
    return data as Listing | null
  } catch (err) {
    console.warn('[KotaU Listings API] Supabase fetchListingById failed:', err)
    return null
  }
}

export async function createListing(payload: CreateListingPayload): Promise<Listing> {
  const { data: userData } = await supabase.auth.getUser()
  if (!userData?.user) throw new Error('Anda harus login terlebih dahulu')

  const { data, error } = await supabase
    .from('listings')
    .insert({
      owner_id: userData.user.id,
      name: payload.name,
      type: payload.type,
      description: payload.description || null,
      address: payload.address,
      city: payload.city,
      location: `POINT(${payload.location.coordinates[0]} ${payload.location.coordinates[1]})`,
      cover_image_url: payload.cover_image_url || null,
      images: payload.images || [],
      price_range: payload.price_range || null,
      price_from: payload.price_from || null,
      price_unit: payload.price_unit || null,
      contact_phone: payload.contact_phone || null,
      contact_whatsapp: payload.contact_whatsapp || null,
      contact_email: payload.contact_email || null,
      contact_instagram: payload.contact_instagram || null,
      amenities: payload.amenities || [],
      is_active: true,
    })
    .select('*')
    .single()

  if (error) {
    console.error('[KotaU Listings API] Error creating listing:', error)
    throw error
  }
  return data as Listing
}

export async function fetchTransportRoutes(): Promise<TransportRoute[]> {
  try {
    const { data, error } = await supabase.from('transport_routes').select('*').eq('is_active', true)
    if (error) throw error
    if (data) return data as TransportRoute[]
  } catch (err) {
    console.warn('[KotaU Listings API] Supabase fetchTransportRoutes failed:', err)
  }
  return []
}

export async function createTransportRoute(payload: any): Promise<TransportRoute> {
  const { data: userData } = await supabase.auth.getUser()
  const submittedBy = userData?.user?.id || null

  const { data, error } = await supabase
    .from('transport_routes')
    .insert({
      submitted_by: submittedBy,
      route_name: payload.route_name || payload.name,
      transport_type: payload.transport_type || 'bus',
      city: payload.city || 'Yogyakarta',
      description: payload.description || null,
      fare_from: payload.fare_from ? Number(payload.fare_from) : null,
      frequency_minutes: payload.frequency_minutes ? Number(payload.frequency_minutes) : null,
      stops: payload.stops || [],
      is_active: true,
    })
    .select('*')
    .single()

  if (error) {
    console.error('[KotaU Listings API] Error creating transport route:', error)
    throw error
  }
  return data as TransportRoute
}
