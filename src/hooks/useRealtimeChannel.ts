import { useEffect, useMemo, useRef } from 'react'
import {
  createRealtimeChannel,
  removeRealtimeChannel,
  type RealtimeStatusHandler,
  type RealtimeSubscriptionConfig,
} from '@/lib/api/realtime'

interface UseRealtimeChannelOptions {
  channelName: string
  enabled?: boolean
  subscriptions: readonly RealtimeSubscriptionConfig[]
  onStatusChange?: RealtimeStatusHandler
}

/**
 * Subscribes to a Supabase Realtime channel and guarantees explicit
 * `.unsubscribe()` + `removeChannel()` cleanup on unmount or dependency change.
 */
export function useRealtimeChannel({
  channelName,
  enabled = true,
  subscriptions,
  onStatusChange,
}: UseRealtimeChannelOptions): void {
  const subscriptionsRef = useRef(subscriptions)
  const onStatusChangeRef = useRef(onStatusChange)

  useEffect(() => {
    subscriptionsRef.current = subscriptions
    onStatusChangeRef.current = onStatusChange
  })

  const subscriptionKey = useMemo(
    () =>
      subscriptions
        .map((sub) => `${sub.table}:${sub.event ?? '*'}:${sub.filter ?? ''}`)
        .join('|'),
    [subscriptions]
  )

  useEffect(() => {
    if (!enabled || !channelName || subscriptionsRef.current.length === 0) return

    const boundSubscriptions: RealtimeSubscriptionConfig[] = subscriptionsRef.current.map(
      (sub, index) => ({
        table: sub.table,
        event: sub.event,
        filter: sub.filter,
        callback: (payload) => {
          subscriptionsRef.current[index]?.callback(payload)
        },
      })
    )

    const channel = createRealtimeChannel(
      channelName,
      boundSubscriptions,
      (status, err) => {
        onStatusChangeRef.current?.(status, err)
      }
    )

    return () => {
      void removeRealtimeChannel(channel)
    }
  }, [channelName, enabled, subscriptionKey])
}
