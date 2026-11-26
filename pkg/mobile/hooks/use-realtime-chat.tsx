import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { ConversationWithRelations } from '@/components/element/conversation';
import { Message, MessageType, UserRole } from '@/lib/interfaces';
import { parseCapturedAt } from '@/lib/utils/formatters';
import {
  useCreateMessageMutation,
  useGetConversationByIdQuery,
  useGetConversationsQuery,
  useLazyGetMessagesQuery,
} from '@/state/api';

interface UseConversationListProps {
  userId?: string | null;
  role?: UserRole | null;
}

interface UseRealtimeChatProps {
  conversationId?: string | null;
  userId?: string | null;
}

const MESSAGE_PAGE_SIZE = 24;

const normalizeMessage = (message: Message): Message => {
  return {
    ...message,
    createdAt: parseCapturedAt(message.createdAt),
    attachments: Array.isArray(message.attachments) ? message.attachments : [],
    isRead: Boolean(message.isRead),
  };
};

const normalizeParticipant = (participant?: any) => {
  if (!participant) return null;
  const fullName =
    participant.fullName ?? null;
  return {
    ...participant,
    fullName,
  };
};

const normalizeConversation = (
  conversation: ConversationWithRelations
): ConversationWithRelations => {
  const messages = Array.isArray(conversation.messages)
    ? conversation.messages.map(normalizeMessage)
    : [];
  messages.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

  const lastMessageAt = conversation.lastMessageAt
    ? parseCapturedAt(conversation.lastMessageAt)
    : messages.length > 0
      ? messages[messages.length - 1].createdAt
      : null;

  return {
    ...conversation,
    customer: normalizeParticipant(conversation.customer) ?? conversation.customer,
    staff: normalizeParticipant(conversation.staff) ?? conversation.staff,
    createdAt: parseCapturedAt(conversation.createdAt),
    updatedAt: parseCapturedAt(conversation.updatedAt),
    lastMessageAt,
    messages,
  };
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (!error) return null;
  const err = error as { data?: any; error?: string };
  return err?.data?.message ?? err?.data?.error ?? err?.error ?? fallback;
};

export function useConversationList({ userId, role }: UseConversationListProps) {
  const params = useMemo(() => {
    if (!userId || !role) return undefined;
    return role === UserRole.customer
      ? { customerId: userId, limit: 50 }
      : { staffId: userId, limit: 50 };
  }, [role, userId]);

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useGetConversationsQuery(params, { skip: !params, refetchOnMountOrArgChange: true });

  const conversations = useMemo(() => {
    const list = (data as { conversations?: unknown })?.conversations ?? data;
    if (!Array.isArray(list)) return [];
    return list.map((item) => normalizeConversation(item as ConversationWithRelations));
  }, [data]);

  const errorMessage = useMemo(
    () => getErrorMessage(error, 'Không thể tải cuộc trò chuyện'),
    [error]
  );

  useEffect(() => {
    if (!userId || !params) return;

    const channel = supabase.channel(`realtime:messages:${userId}`);

    channel
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'Message' }, () => {
        refetch();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [params, refetch, userId]);

  const refresh = useCallback(() => {
    if (!params) return;
    refetch();
  }, [params, refetch]);

  return {
    conversations,
    isLoading,
    error: errorMessage,
    refresh,
  };
}

export function useRealtimeChat({ conversationId, userId }: UseRealtimeChatProps) {
  const {
    data,
    isLoading: isLoadingConversation,
    error,
    refetch,
  } = useGetConversationByIdQuery(conversationId ?? '', {
    skip: !conversationId,
    refetchOnMountOrArgChange: true,
  });
  const [createMessage, { isLoading: isSending }] = useCreateMessageMutation();
  const [fetchMessages] = useLazyGetMessagesQuery();
  const [conversation, setConversation] = useState<ConversationWithRelations | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const errorMessage = useMemo(
    () => getErrorMessage(error, 'Không thể tải cuộc trò chuyện'),
    [error]
  );

  const upsertMessage = useCallback((incoming: Message) => {
    const message = normalizeMessage(incoming);
    setMessages((prev) => {
      if (prev.some((item) => item.id === message.id)) return prev;
      const next = [...prev, message];
      next.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
      return next;
    });
    setConversation((prev) =>
      prev
        ? {
            ...prev,
            lastMessageAt: message.createdAt,
          }
        : prev
    );
  }, []);

  const loadMessages = useCallback(
    async (pageToLoad: number, replace = false) => {
      if (!conversationId) return;

      if (pageToLoad === 1) {
        setIsLoadingMessages(true);
      } else {
        setIsFetchingMore(true);
      }

      setMessagesError(null);

      try {
        const result = await fetchMessages({
          conversationId,
          page: pageToLoad,
          limit: MESSAGE_PAGE_SIZE,
          sortBy: 'createdAt',
          sortOrder: 'desc',
        }).unwrap();

        const list = Array.isArray(result?.messages) ? result.messages : [];
        const normalized = list.map((item: any) => normalizeMessage(item as Message));
        normalized.sort((a: any, b: any) => a.createdAt.getTime() - b.createdAt.getTime());

        setMessages((prev) => {
          if (replace || pageToLoad === 1) return normalized;
          const existingIds = new Set(prev.map((item: any) => item.id));
          const deduped = normalized.filter((item: any) => !existingIds.has(item.id));
          return [...deduped, ...prev];
        });

        const pagination = result?.pagination;
        if (pagination) {
          setHasMore(pagination.page < pagination.totalPages);
        } else {
          setHasMore(list.length >= MESSAGE_PAGE_SIZE);
        }
        setPage(pageToLoad);
      } catch (err) {
        console.error('Failed to load messages:', err);
        setMessagesError(getErrorMessage(err, 'Không thể tải tin nhắn'));
      } finally {
        setIsLoadingMessages(false);
        setIsFetchingMore(false);
      }
    },
    [conversationId, fetchMessages]
  );

  useEffect(() => {
    if (!conversationId) {
      setConversation(null);
      setMessages([]);
      setPage(1);
      setHasMore(false);
      setMessagesError(null);
      return;
    }

    if (!data) return;

    const normalized = normalizeConversation(data as ConversationWithRelations);
    setConversation(normalized);
  }, [conversationId, data]);

  useEffect(() => {
    if (!conversationId) return;
    setPage(1);
    setHasMore(false);
    setMessages([]);
    void loadMessages(1, true);
  }, [conversationId, loadMessages]);

  useEffect(() => {
    if (!conversationId) return;

    const channel = supabase.channel(`realtime:conversation:${conversationId}`);
    channelRef.current = channel;

    channel
      .on('broadcast', { event: 'message' }, (payload) => {
        const incoming = payload?.payload as Message | undefined;
        if (!incoming) return;
        upsertMessage(incoming);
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
          upsertMessage(payload.new as Message);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      if (channelRef.current === channel) {
        channelRef.current = null;
      }
    };
  }, [conversationId, upsertMessage]);

  const loadMore = useCallback(async () => {
    if (!conversationId || !hasMore || isFetchingMore || isLoadingMessages) return;
    const nextPage = page + 1;
    await loadMessages(nextPage);
  }, [conversationId, hasMore, isFetchingMore, isLoadingMessages, loadMessages, page]);

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!conversationId || !userId || !trimmed) return false;
      if (isSending) return false;

      try {
        const payload = {
          conversationId,
          senderId: userId,
          content: trimmed,
          messageType: MessageType.text,
          attachments: [],
          isRead: false,
        };
        const result = await createMessage(payload).unwrap();
        const rawMessage = result as Message;
        const message = normalizeMessage(rawMessage);
        upsertMessage(message);
        if (channelRef.current) {
          channelRef.current.send({
            type: 'broadcast',
            event: 'message',
            payload: rawMessage,
          });
        }
        return true;
      } catch (err) {
        console.error('Failed to send message:', err);
        return false;
      }
    },
    [conversationId, createMessage, isSending, upsertMessage, userId]
  );

  const refresh = useCallback(() => {
    if (!conversationId) return;
    refetch();
    void loadMessages(1, true);
  }, [conversationId, loadMessages, refetch]);

  return {
    conversation,
    messages,
    isLoading: isLoadingConversation || isLoadingMessages,
    isFetchingMore,
    hasMore,
    error: errorMessage ?? messagesError,
    isSending,
    sendMessage,
    loadMore,
    refresh,
  };
}
