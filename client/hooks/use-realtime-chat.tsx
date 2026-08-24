'use client'

import { createClient } from '@/lib/supabase/client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  useCreateMessageMutation,
  useGetConversationByIdQuery,
  useGetConversationsQuery,
} from '@/state/api'
import { MessageType, UserRole } from '@/lib/interfaces'

interface UseRealtimeChatProps {
  roomName: string
  username: string
}

export interface ChatMessage {
  id: string
  content: string
  user: {
    name: string
  }
  createdAt: string
}

const EVENT_MESSAGE_TYPE = 'message'
const supabaseClient = createClient()

export function useRealtimeChat({ roomName, username }: UseRealtimeChatProps) {
  const supabase = createClient()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [channel, setChannel] = useState<ReturnType<typeof supabase.channel> | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    const newChannel = supabase.channel(roomName)

    newChannel
      .on('broadcast', { event: EVENT_MESSAGE_TYPE }, (payload) => {
        setMessages((current) => [...current, payload.payload as ChatMessage])
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          setIsConnected(true)
        } else {
          setIsConnected(false)
        }
      })

    setChannel(newChannel)

    return () => {
      supabase.removeChannel(newChannel)
    }
  }, [roomName, username, supabase])

  const sendMessage = useCallback(
    async (content: string) => {
      if (!channel || !isConnected) return

      const message: ChatMessage = {
        id: crypto.randomUUID(),
        content,
        user: {
          name: username,
        },
        createdAt: new Date().toISOString(),
      }

      // Update local state immediately for the sender
      setMessages((current) => [...current, message])

      await channel.send({
        type: 'broadcast',
        event: EVENT_MESSAGE_TYPE,
        payload: message,
      })
    },
    [channel, isConnected, username]
  )

  return { messages, sendMessage, isConnected }
}

interface UserRecord {
  id?: string | null
  firstName?: string | null
  lastName?: string | null
  fullName?: string | null
  email?: string | null
  avatarUrl?: string | null
  isOnline?: boolean
}

interface MessageRecord {
  id: string
  conversationId: string
  senderId: string
  content: string
  messageType?: MessageType | string
  attachments?: unknown
  isRead?: boolean
  createdAt: Date | string
  sender?: UserRecord | null
}

interface ConversationRecord {
  id: string
  type?: string
  customerId?: string | null
  restaurantId?: string | null
  staffId?: string | null
  title?: string | null
  status?: string
  lastMessageAt?: Date | string | null
  createdAt?: Date | string
  updatedAt?: Date | string
  customer?: UserRecord | null
  staff?: UserRecord | null
  restaurant?: {
    id?: string | null
    name?: string | null
    logoUrl?: string | null
  } | null
  messages?: MessageRecord[]
}

const toDate = (value: unknown) => {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value as string)
  return Number.isNaN(date.getTime()) ? null : date
}

const normalizeUser = (user?: UserRecord | null) => {
  if (!user) return null
  const fullName =
    user.fullName ||
    [user.firstName, user.lastName].filter(Boolean).join(' ').trim() ||
    user.email ||
    'Người dùng'
  return { ...user, fullName }
}

const normalizeMessage = (message: MessageRecord) => {
  return {
    ...message,
    attachments: Array.isArray(message.attachments) ? message.attachments : [],
    isRead: Boolean(message.isRead),
    createdAt: toDate(message.createdAt) ?? new Date(),
    sender: normalizeUser(message.sender ?? null),
  }
}

const normalizeConversation = (conversation: ConversationRecord) => {
  const messages = Array.isArray(conversation.messages)
    ? conversation.messages.map(normalizeMessage)
    : []
  messages.sort(
    (a, b) =>
      (a.createdAt as Date).getTime() - (b.createdAt as Date).getTime()
  )
  const lastMessageAt =
    toDate(conversation.lastMessageAt) ??
    (messages.length > 0 ? (messages[messages.length - 1].createdAt as Date) : null)

  return {
    ...conversation,
    customer: normalizeUser(conversation.customer ?? null),
    staff: normalizeUser(conversation.staff ?? null),
    createdAt: toDate(conversation.createdAt) ?? new Date(),
    updatedAt: toDate(conversation.updatedAt) ?? new Date(),
    lastMessageAt,
    messages,
  }
}

const getErrorMessage = (error: unknown, fallback: string) => {
  if (!error) return null
  const err = error as { data?: any; error?: string }
  return err?.data?.message ?? err?.data?.error ?? err?.error ?? fallback
}

interface UseConversationListParams {
  userId?: string | null
  role?: UserRole | null
}

interface UseConversationChatParams {
  conversationId?: string | null
  userId?: string | null
}

export function useConversationList({ userId, role }: UseConversationListParams) {
  const params = useMemo(() => {
    if (!userId || !role) return undefined
    return role === UserRole.customer
      ? { customerId: userId, limit: 50 }
      : { staffId: userId, limit: 50 }
  }, [role, userId])

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useGetConversationsQuery(params, {
    skip: !params,
    refetchOnMountOrArgChange: true,
  })

  const conversations = useMemo(() => {
    const list = (data as { conversations?: unknown })?.conversations ?? data
    if (!Array.isArray(list)) return []
    return list.map((item) => normalizeConversation(item as ConversationRecord))
  }, [data])

  const errorMessage = useMemo(
    () => getErrorMessage(error, 'Không thể tải cuộc trò chuyện'),
    [error]
  )

  useEffect(() => {
    if (!userId || !params) return

    const channel = supabaseClient.channel(`realtime:messages:${userId}`)

    channel
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'Message' }, () => {
        refetch()
      })
      .subscribe()

    return () => {
      supabaseClient.removeChannel(channel)
    }
  }, [params, refetch, userId])

  const refresh = useCallback(() => {
    if (!params) return
    refetch()
  }, [params, refetch])

  return {
    conversations,
    isLoading,
    error: errorMessage,
    refresh,
  }
}

export function useConversationChat({
  conversationId,
  userId,
}: UseConversationChatParams) {
  const {
    data,
    isLoading: isLoadingConversation,
    error,
    refetch,
  } = useGetConversationByIdQuery(conversationId ?? '', {
    skip: !conversationId,
    refetchOnMountOrArgChange: true,
  })
  const [createMessage, { isLoading: isSending }] = useCreateMessageMutation()
  const [conversation, setConversation] = useState<ReturnType<typeof normalizeConversation> | null>(
    null
  )
  const [messages, setMessages] = useState<ReturnType<typeof normalizeMessage>[]>([])
  const channelRef = useRef<ReturnType<typeof supabaseClient.channel> | null>(null)

  const errorMessage = useMemo(
    () => getErrorMessage(error, 'Không thể tải cuộc trò chuyện'),
    [error]
  )

  const upsertMessage = useCallback((incoming: MessageRecord) => {
    const message = normalizeMessage(incoming)
    setMessages((prev) => {
      if (prev.some((item) => item.id === message.id)) return prev
      const next = [...prev, message]
      next.sort(
        (a, b) =>
          (a.createdAt as Date).getTime() - (b.createdAt as Date).getTime()
      )
      return next
    })
    setConversation((prev) =>
      prev
        ? {
            ...prev,
            lastMessageAt: message.createdAt as Date,
          }
        : prev
    )
  }, [])

  useEffect(() => {
    if (!conversationId) {
      setConversation(null)
      setMessages([])
      return
    }

    if (!data) return

    const normalized = normalizeConversation(data as ConversationRecord)
    setConversation(normalized)
    setMessages(normalized.messages ?? [])
  }, [conversationId, data])

  useEffect(() => {
    if (!conversationId) return

    const channel = supabaseClient.channel(`realtime:conversation:${conversationId}`)
    channelRef.current = channel

    channel
      .on('broadcast', { event: EVENT_MESSAGE_TYPE }, (payload) => {
        const incoming = payload?.payload as MessageRecord | undefined
        if (!incoming) return
        upsertMessage(incoming)
      })
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'Message',
          filter: `conversationId=eq.${conversationId}`,
        },
        (payload) => {
          upsertMessage(payload.new as MessageRecord)
        }
      )
      .subscribe()

    return () => {
      supabaseClient.removeChannel(channel)
      if (channelRef.current === channel) {
        channelRef.current = null
      }
    }
  }, [conversationId, upsertMessage])

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim()
      if (!conversationId || !userId || !trimmed) return false
      if (isSending) return false

      try {
        const payload = {
          conversationId,
          senderId: userId,
          content: trimmed,
          messageType: MessageType.text,
          attachments: [],
          isRead: false,
        }
        const result = await createMessage(payload).unwrap()
        const rawMessage = result as MessageRecord
        const message = normalizeMessage(rawMessage)
        upsertMessage(message)
        if (channelRef.current) {
          channelRef.current.send({
            type: 'broadcast',
            event: EVENT_MESSAGE_TYPE,
            payload: rawMessage,
          })
        }
        return true
      } catch (err) {
        console.error('Failed to send message:', err)
        return false
      }
    },
    [conversationId, createMessage, isSending, upsertMessage, userId]
  )

  const refresh = useCallback(() => {
    if (!conversationId) return
    refetch()
  }, [conversationId, refetch])

  return {
    conversation,
    messages,
    isLoading: isLoadingConversation,
    error: errorMessage,
    isSending,
    sendMessage,
    refresh,
  }
}
