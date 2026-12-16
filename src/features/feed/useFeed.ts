import { useCallback, useEffect, useMemo, useRef } from 'react'
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query'
import {
  deletePost,
  fetchFeedPage,
  type FeedFilter,
  type FeedPage,
  type FeedPost,
} from '@/lib/api/feed'
import { toggleLike } from '@/lib/api/social'
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel'
import { useToast } from '@/components/ui'
import type { FeedCursor } from '@/types/feed'

export function useFeed(filter: FeedFilter) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const debounceTimerRef = useRef<number | null>(null)

  const queryKey = useMemo(
    () => ['feed', filter.followingOnly ? 'following' : 'latest', filter.city ?? ''] as const,
    [filter.followingOnly, filter.city]
  )

  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) =>
      fetchFeedPage(pageParam as FeedCursor | undefined, filter, 20),
    initialPageParam: undefined as FeedCursor | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  })

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current)
      }
    }
  }, [])

  const scheduleFeedInvalidate = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current)
    }
    debounceTimerRef.current = window.setTimeout(() => {
      void queryClient.invalidateQueries({ queryKey: ['feed'] })
    }, 400)
  }, [queryClient])

  const subscriptions = useMemo(
    () => [
      {
        table: 'post_likes' as const,
        event: '*' as const,
        callback: () => scheduleFeedInvalidate(),
      },
      {
        table: 'post_comments' as const,
        event: '*' as const,
        callback: () => scheduleFeedInvalidate(),
      },
    ],
    [scheduleFeedInvalidate]
  )

  useRealtimeChannel({
    channelName: 'feed-live',
    enabled: true,
    subscriptions,
  })

  const likeMutation = useMutation({
    mutationFn: (postId: string) => toggleLike(postId),
    onMutate: async (postId: string) => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<InfiniteData<FeedPage>>(queryKey)

      queryClient.setQueryData<InfiniteData<FeedPage>>(queryKey, (old) => {
        if (!old) return old
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            items: page.items.map((post) => {
              if (post.id !== postId) return post
              const nextLiked = !post.is_liked
              return {
                ...post,
                is_liked: nextLiked,
                like_count: Math.max(0, post.like_count + (nextLiked ? 1 : -1)),
              }
            }),
          })),
        }
      })

      return { previous }
    },
    onError: (err: unknown, _postId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous)
      }
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui suka.')
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (postId: string) => deletePost(postId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['feed'] })
      toast.success('Postingan dihapus.')
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus postingan.')
    },
  })

  const posts: FeedPost[] = useMemo(
    () => query.data?.pages.flatMap((page) => page.items) ?? [],
    [query.data]
  )

  return {
    posts,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    fetchNextPage: query.fetchNextPage,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    toggleLike: (postId: string) => likeMutation.mutate(postId),
    deletePost: (postId: string) => deleteMutation.mutate(postId),
  }
}
