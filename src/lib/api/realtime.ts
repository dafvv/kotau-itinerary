import type {
  REALTIME_SUBSCRIBE_STATES,
  RealtimeChannel,
  RealtimePostgresChangesPayload,
} from '@supabase/supabase-js'
import { supabase } from '../supabase'

export type RealtimeTable =
  | 'post_likes'
  | 'post_comments'
  | 'itinerary_items'
  | 'itinerary_days'

export type RealtimeEvent = '*' | 'INSERT' | 'UPDATE' | 'DELETE'

export interface RealtimeSubscriptionConfig {
  table: RealtimeTable
  event?: RealtimeEvent
  filter?: string
  callback: (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => void
}

export type RealtimeStatusHandler = (status: `${REALTIME_SUBSCRIBE_STATES}`, err?: Error) => void

export function createRealtimeChannel(
  channelName: string,
  subscriptions: readonly RealtimeSubscriptionConfig[],
  onStatusChange?: RealtimeStatusHandler
): RealtimeChannel {
  let channel = supabase.channel(channelName)

  for (const sub of subscriptions) {
    channel = channel.on(
      'postgres_changes',
      {
        event: sub.event ?? '*',
        schema: 'public',
        table: sub.table,
        ...(sub.filter ? { filter: sub.filter } : {}),
      },
      sub.callback
    )
  }

  channel.subscribe((status, err) => {
    onStatusChange?.(status, err)
  })

  return channel
}

export async function removeRealtimeChannel(channel: RealtimeChannel | null): Promise<void> {
  if (!channel) return
  try {
    await channel.unsubscribe()
  } finally {
    await supabase.removeChannel(channel)
  }
}
