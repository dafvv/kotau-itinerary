import { supabase } from '../supabase'
import type { POIMarker } from '@/types/poi'

const LOCAL_STORAGE_KEY = 'kotau_saved_poi_ids'

function getLocalSavedIds(): string[] {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function setLocalSavedIds(ids: string[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // ignore
  }
}

export async function fetchSavedPOIs(): Promise<POIMarker[]> {
  const localIds = getLocalSavedIds()
  const poiMap = new Map<string, POIMarker>()

  try {
    const { data: userData } = await supabase.auth.getUser()
    if (userData?.user?.id) {
      const { data, error } = await supabase
        .from('saved_listings')
        .select('poi_id, pois(id, name, category, location, rating, cover_image_url, address, city)')
        .eq('user_id', userData.user.id)
        .not('poi_id', 'is', null)

      if (!error && data) {
        data.forEach((item: any) => {
          if (item.pois) {
            poiMap.set(item.pois.id, item.pois as POIMarker)
          }
        })
      }
    }
  } catch (err) {
    console.warn('[KotaU Saved API] Supabase fetch error:', err)
  }

  // Also fetch any locally-stored IDs not yet in the map from Supabase
  const missingIds = localIds.filter(id => !poiMap.has(id))
  if (missingIds.length > 0) {
    try {
      const { data: poiData } = await supabase
        .from('pois')
        .select('id, name, category, location, rating, cover_image_url, address, city')
        .in('id', missingIds)

      if (poiData) {
        poiData.forEach((poi: any) => poiMap.set(poi.id, poi as POIMarker))
      }
    } catch (err) {
      console.warn('[KotaU Saved API] Error fetching missing local POIs:', err)
    }
  }

  return Array.from(poiMap.values())
}

export async function checkIsPOISaved(poiId: string): Promise<boolean> {
  const localIds = getLocalSavedIds()
  if (localIds.includes(poiId)) return true

  try {
    const { data: userData } = await supabase.auth.getUser()
    if (userData?.user?.id) {
      const { data } = await supabase
        .from('saved_listings')
        .select('id')
        .eq('user_id', userData.user.id)
        .eq('poi_id', poiId)
        .maybeSingle()

      if (data) return true
    }
  } catch {
    // ignore
  }

  return false
}

export async function toggleSavePOI(poiId: string): Promise<boolean> {
  const isSavedCurrently = await checkIsPOISaved(poiId)
  const localIds = getLocalSavedIds()

  if (isSavedCurrently) {
    // Unsave
    setLocalSavedIds(localIds.filter(id => id !== poiId))

    try {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        await supabase
          .from('saved_listings')
          .delete()
          .eq('user_id', userData.user.id)
          .eq('poi_id', poiId)
      }
    } catch (err) {
      console.warn('[KotaU Saved API] Error deleting saved POI:', err)
    }

    return false
  } else {
    // Save
    if (!localIds.includes(poiId)) {
      setLocalSavedIds([...localIds, poiId])
    }

    try {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user?.id) {
        await supabase
          .from('saved_listings')
          .insert({
            user_id: userData.user.id,
            poi_id: poiId,
            saved_at: new Date().toISOString()
          })
      }
    } catch (err) {
      console.warn('[KotaU Saved API] Error inserting saved POI:', err)
    }

    return true
  }
}
