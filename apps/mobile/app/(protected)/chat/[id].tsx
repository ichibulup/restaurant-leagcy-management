import React, { useCallback, useMemo, useRef, useState } from 'react';
import { View, FlatList, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { AlertCircle, ArrowLeft, Info, MessageCircle, Paperclip, Phone, SendHorizonal } from 'lucide-react-native';
import { useChatScroll } from '@/hooks/use-chat-scroll';
import { useRealtimeChat } from '@/hooks/use-realtime-chat';
import { Blank, Indicator } from '@/components/layout/indicator';
import { useUser } from '@/hooks/use-user';
import { AvatarChat } from '@/components/element/avatar';
import { MessageChat } from '@/components/element/message';
import { Message } from '@/lib/interfaces';

type MessageGroup = {
  id: string;
  senderId: string;
  items: Message[];
};

export default function ChatRoom() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { user } = useUser();
  const [inputText, setInputText] = useState('');
  const isUserScrollingRef = useRef(false);

  const conversationId = useMemo(() => {
    if (!id) return '';
    return Array.isArray(id) ? id[0] : id;
  }, [id]);

  const {
    conversation,
    messages,
    isLoading,
    error,
    hasMore,
    isFetchingMore,
    isSending,
    sendMessage,
    loadMore,
    refresh,
  } = useRealtimeChat({
    conversationId,
    userId: user?.id ?? null,
  });

  const {
    flatListRef,
    handleContentSizeChange,
    handleLayout,
    suppressNextScroll,
  } = useChatScroll();

  const currentUserId = user?.id ?? '';

  const messageGroups = useMemo(() => {
    const groups: MessageGroup[] = [];
    let currentGroup: MessageGroup | null = null;

    messages.forEach((message) => {
      if (!currentGroup || currentGroup.senderId !== message.senderId) {
        currentGroup = {
          id: message.id,
          senderId: message.senderId,
          items: [message],
        };
        groups.push(currentGroup);
      } else {
        currentGroup.items.push(message);
      }
    });

    return groups;
  }, [messages]);

  const otherParty = useMemo(() => {
    if (!conversation) {
      return { name: 'Cuộc trò chuyện', avatar: '', isOnline: false };
    }

    const isCustomer = conversation.customerId === currentUserId;

    if (isCustomer) {
      if (conversation.staff) {
        return {
          name: conversation.staff.fullName || 'Nhân viên',
          avatar: conversation.staff.avatarUrl || '',
          isOnline: Boolean(conversation.staff.isOnline),
        };
      }
      if (conversation.restaurant) {
        return {
          name: conversation.restaurant.name || 'Nhà hàng',
          avatar: conversation.restaurant.logoUrl || '',
          isOnline: true,
        };
      }
    } else {
      if (conversation.customer) {
        return {
          name: conversation.customer.fullName || 'Khách hàng',
          avatar: conversation.customer.avatarUrl || '',
          isOnline: Boolean(conversation.customer.isOnline),
        };
      }
      if (conversation.staff) {
        return {
          name: conversation.staff.fullName || 'Nhân viên',
          avatar: conversation.staff.avatarUrl || '',
          isOnline: Boolean(conversation.staff.isOnline),
        };
      }
    }

    return { name: 'Cuộc trò chuyện', avatar: '', isOnline: false };
  }, [conversation, currentUserId]);

  const handleSend = useCallback(async () => {
    const content = inputText.trim();
    if (!content) return;
    const success = await sendMessage(content);
    if (success) {
      setInputText('');
    }
  }, [inputText, sendMessage]);

  const handleLoadMore = useCallback(() => {
    if (!hasMore || isFetchingMore) return;
    suppressNextScroll();
    void loadMore();
  }, [hasMore, isFetchingMore, loadMore, suppressNextScroll]);

  const handleScroll = useCallback(
    (event: { nativeEvent: { contentOffset: { y: number } } }) => {
      if (!hasMore || isFetchingMore) return;
      if (!isUserScrollingRef.current) return;
      if (event.nativeEvent.contentOffset.y <= 24) {
        handleLoadMore();
      }
    },
    [handleLoadMore, hasMore, isFetchingMore]
  );

  const handleScrollBeginDrag = useCallback(() => {
    isUserScrollingRef.current = true;
  }, []);

  const handleScrollEndDrag = useCallback(() => {
    isUserScrollingRef.current = false;
  }, []);

  const canSend = inputText.trim().length > 0 && Boolean(conversationId) && !isSending;

  const renderMessage = ({ item }: { item: MessageGroup }) => {
    return <MessageChat group={item} currentUserId={currentUserId} otherParty={otherParty} />;
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <View className="pt-16 pb-4 px-4 border-b border-border">
        <View className="flex-row items-center justify-between gap-3">
          <Button
            onPress={() => router.back()}
            size="icon"
            variant="ghost"
            className="bg-transparent active:bg-transparent hover:bg-transparent rounded-full p-4"
          >
            <Icon as={ArrowLeft} size={24} />
          </Button>
          <TouchableOpacity className="flex-1 flex-row gap-2 justify-start items-center">
            <AvatarChat
              displayName={otherParty.name}
              avatarUrl={otherParty.avatar}
              showInfo={false}
              avatarClassName="h-10 w-10 border-0"
            />
            <View className="flex-1">
              <Text className="" numberOfLines={1}>
                {otherParty.name}
              </Text>
              <Text className="text-xs text-muted-foreground">
                {otherParty.isOnline ? 'Đang hoạt động' : 'Không hoạt động'}
              </Text>
            </View>
          </TouchableOpacity>
          <View className="flex-row gap-2">
            <Button
              variant="ghost"
              size="icon"
              onPress={() => router.push('/(settings)/general-setting')}
              className="w-10 h-10 rounded-full items-center justify-center"
            >
              <Icon as={Phone} className="size-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onPress={() => router.push('/(settings)/general-setting')}
              className="w-10 h-10 rounded-full items-center justify-center"
            >
              <Icon as={Info} className="size-6" />
            </Button>
          </View>
        </View>
      </View>

      <View className="flex-1 bg-background">
        {!conversationId ? (
          <Blank
            icon={MessageCircle}
            title="Không tìm thấy cuộc trò chuyện"
            description="Vui lòng quay lại và chọn lại cuộc trò chuyện."
            className="py-6"
          />
        ) : isLoading && messages.length === 0 ? (
          <Indicator text="Đang tải tin nhắn..." />
        ) : error ? (
          <View className="py-6">
            <Blank
              icon={AlertCircle}
              title="Không thể tải tin nhắn"
              description="Vui lòng thử lại sau."
              className="py-6"
            />
            <Button onPress={refresh} variant="outline" className="self-center">
              <Text>Thử lại</Text>
            </Button>
          </View>
        ) : messages.length === 0 ? (
          <Blank
            icon={MessageCircle}
            title="Chưa có tin nhắn"
            description="Hãy bắt đầu cuộc trò chuyện để gửi tin nhắn đầu tiên."
            className="py-6"
          />
        ) : (
          <FlatList
            ref={flatListRef}
            data={messageGroups}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            contentContainerStyle={{ paddingVertical: 16 }}
            onContentSizeChange={handleContentSizeChange}
            onLayout={handleLayout}
            onScroll={handleScroll}
            onScrollBeginDrag={handleScrollBeginDrag}
            onScrollEndDrag={handleScrollEndDrag}
            scrollEventThrottle={16}
            ListHeaderComponent={
              isFetchingMore ? (
                <Indicator text="Đang tải thêm tin nhắn..." inline className="py-2" />
              ) : null
            }
          />
        )}
      </View>

      <SafeAreaView edges={['bottom']} className="flex-row bg-background p-4 pb-0 gap-4 border-t border-border">
        <View className="items-center justify-between gap-4">
          <Button size="icon" variant="ghost">
            <Icon as={Paperclip} size={24} />
          </Button>
        </View>
        <View className="flex-1 items-center gap-4 rounded-md border-border">
          <Input
            value={inputText}
            placeholder="Nhập tin nhắn..."
            onChangeText={setInputText}
            className="flex-1 h-9 border-muted-foreground"
            onSubmitEditing={handleSend}
            editable={Boolean(conversationId)}
          />
        </View>
        <View className="items-center justify-between gap-3">
          <Button size="icon" disabled={!canSend} onPress={handleSend}>
            <Icon as={SendHorizonal} size={24} className="text-background" />
          </Button>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
