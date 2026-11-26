import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { ConversationWithRelations } from '@/components/element/conversation';
import { Message, UserRole } from '@/lib/interfaces';
import { parseCapturedAt } from '@/lib/utils/formatters';

type UseConversationListParams = {
  userId?: string | null;
  role?: UserRole | null;
};

const normalizeMessage = (message: Message): Message => {
  const createdAt = parseCapturedAt(message.createdAt);
  return {
    ...message,
    createdAt,
    attachments: Array.isArray(message.attachments) ? message.attachments : [],
    isRead: Boolean(message.isRead),
  };
};

const normalizeConversation = (conversation: ConversationWithRelations): ConversationWithRelations => {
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
    createdAt: parseCapturedAt(conversation.createdAt),
    updatedAt: parseCapturedAt(conversation.updatedAt),
    lastMessageAt,
    messages,
  };
};

const buildConversationQuery = (userId: string, role: UserRole) => {
  let query = supabase
    .from('Conversation')
    .select(
      '*, customer:customerId(*), staff:staffId(*), restaurant:restaurantId(*), messages:Message(*)'
    )
    .order('updatedAt', { ascending: false });

  if (role === UserRole.customer) {
    query = query.eq('customerId', userId);
  } else {
    query = query.eq('staffId', userId);
  }

  return query;
};

export function useConversationList({ userId, role }: UseConversationListParams) {
  const [conversations, setConversations] = useState<ConversationWithRelations[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const conversationIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    conversationIdsRef.current = new Set(conversations.map((conversation) => conversation.id));
  }, [conversations]);

  const fetchConversationById = useCallback(
    async (conversationId: string) => {
      if (!userId || !role) return null;

      const { data, error } = await supabase
        .from('Conversation')
        .select(
          '*, customer:customerId(*), staff:staffId(*), restaurant:restaurantId(*), messages:Message(*)'
        )
        .eq('id', conversationId)
        .single();

      if (error || !data) return null;

      if (role === UserRole.customer && data.customerId !== userId) return null;
      if (role !== UserRole.customer && data.staffId !== userId) return null;

      return normalizeConversation(data as ConversationWithRelations);
    },
    [role, userId]
  );

  const fetchConversations = useCallback(async () => {
    if (!userId || !role) {
      setConversations([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    const { data, error } = await buildConversationQuery(userId, role);
    if (error) {
      setError(error.message);
      setIsLoading(false);
      return;
    }

    const list = Array.isArray(data)
      ? data.map((item) => normalizeConversation(item as ConversationWithRelations))
      : [];
    setConversations(list);
    setIsLoading(false);
  }, [role, userId]);

  const handleIncomingMessage = useCallback(
    (payload: Message) => {
      if (!payload?.conversationId) return;

      const message = normalizeMessage(payload);
      if (!conversationIdsRef.current.has(message.conversationId)) {
        void (async () => {
          const conversation = await fetchConversationById(message.conversationId);
          if (conversation) {
            setConversations((prev) => [
              conversation,
              ...prev.filter((item) => item.id !== conversation.id),
            ]);
          }
        })();
        return;
      }

      setConversations((prev) => {
        const index = prev.findIndex((conversation) => conversation.id === message.conversationId);
        if (index === -1) return prev;

        const current = prev[index];
        const currentMessages = Array.isArray(current.messages) ? [...current.messages] : [];
        if (!currentMessages.some((item) => item.id === message.id)) {
          currentMessages.push(message);
        }
        currentMessages.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

        const updated = {
          ...current,
          messages: currentMessages,
          lastMessageAt: message.createdAt,
        };

        const rest = prev.filter((_, idx) => idx !== index);
        return [updated, ...rest];
      });
    },
    [fetchConversationById]
  );

  useEffect(() => {
    if (!userId || !role) {
      setConversations([]);
      return;
    }
    void fetchConversations();
  }, [fetchConversations, role, userId]);

  useEffect(() => {
    if (!userId) return;

    const channel = supabase.channel(`realtime:messages:${userId}`);

    channel
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'Message' },
        (payload) => {
          handleIncomingMessage(payload.new as Message);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [handleIncomingMessage, userId]);

  return {
    conversations,
    isLoading,
    error,
    refresh: fetchConversations,
  };
}
