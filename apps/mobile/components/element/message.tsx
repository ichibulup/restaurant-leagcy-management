import React, { useMemo, useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { AlertCircle, ChefHat, MessageCircle, SquarePen, User, Users } from 'lucide-react-native';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AvatarChat } from '@/components/element/avatar';
import { ChatItem, ConversationWithRelations } from '@/components/element/conversation';
import { MessageBadge } from '@/components/element/flat-scroll';
import { SearchBar } from '@/components/element/search-bar';
import { HeaderDrawer } from '@/components/layout/header';
import { Blank, Indicator } from '@/components/layout/indicator';
import { useConversationList } from '@/hooks/use-realtime-chat';
import { useUser } from '@/hooks/use-user';
import { Message, ConversationType, UserRole } from '@/lib/interfaces';
import { cn } from '@/lib/utils';

type MessageAppVariant = 'main' | 'deliver';

type QuickAccessColor = 'blue' | 'purple' | 'orange';

type QuickContactColor = 'green' | 'purple' | 'orange';

interface QuickAccessItem {
  key: string;
  title: string;
  description: string;
  icon: typeof Users;
  color: QuickAccessColor;
}

const QUICK_ACCESS_ITEMS: Array<QuickAccessItem> = [
  { key: 'support', title: 'Hỗ trợ', description: '24/7', icon: Users, color: 'blue' },
  { key: 'manager', title: 'Quản lý', description: 'VIP', icon: User, color: 'purple' },
  { key: 'chef', title: 'Đầu bếp', description: 'PRO', icon: ChefHat, color: 'orange' },
];

const QUICK_ACCESS_STYLES: Record<
  QuickAccessColor,
  { card: string; text: string; icon: string; badge: string }
> = {
  blue: {
    card: 'w-24 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800',
    text: 'text-blue-800 dark:text-blue-200',
    icon: 'text-blue-600',
    badge: 'bg-blue-100 dark:bg-blue-900',
  },
  purple: {
    card: 'w-24 bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800',
    text: 'text-purple-800 dark:text-purple-200',
    icon: 'text-purple-600',
    badge: 'bg-purple-100 dark:bg-purple-900',
  },
  orange: {
    card: 'w-24 bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-800',
    text: 'text-orange-800 dark:text-orange-200',
    icon: 'text-orange-600',
    badge: 'bg-orange-100 dark:bg-orange-900',
  },
};

const QUICK_CONTACT_STYLES: Record<QuickContactColor, { card: string; text: string }> = {
  green: {
    card: 'w-20 bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800',
    text: 'text-green-800 dark:text-green-200',
  },
  purple: {
    card: 'w-20 bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800',
    text: 'text-purple-800 dark:text-purple-200',
  },
  orange: {
    card: 'w-20 bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-800',
    text: 'text-orange-800 dark:text-orange-200',
  },
};

interface MessageAppProps {
  variant?: MessageAppVariant;
}

const getChatDisplayName = (chat: ConversationWithRelations, currentUserId: string) => {
  const isCustomer = chat.customerId === currentUserId;
  if (isCustomer) {
    return chat.staff?.fullName || chat.restaurant?.name || 'Unknown';
  }
  return chat.customer?.fullName || chat.staff?.fullName || chat.restaurant?.name || 'Unknown';
};

export function MessageApp({ variant = 'main' }: MessageAppProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useUser();
  const { conversations, isLoading, error, refresh } = useConversationList({
    userId: user?.id,
    role: user?.role ?? null,
  });
  const currentUserId = user?.id ?? '';
  const chatRooms = conversations;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredChats = useMemo(() => {
    if (!normalizedQuery) return chatRooms;
    return chatRooms.filter((chat) =>
      getChatDisplayName(chat, currentUserId).toLowerCase().includes(normalizedQuery)
    );
  }, [chatRooms, currentUserId, normalizedQuery]);

  const supportStaff = useMemo(
    () => chatRooms.filter((chat) => chat.type === ConversationType.support),
    [chatRooms]
  );
  const managerStaff = useMemo(
    () => chatRooms.filter((chat) => chat.staff?.role === UserRole.manager),
    [chatRooms]
  );
  const chefStaff = useMemo(
    () => chatRooms.filter((chat) => chat.staff?.fullName?.toLowerCase()?.includes('đầu bếp')),
    [chatRooms]
  );

  const renderQuickAccess = () => {
    if (variant === 'main') {
      return QUICK_ACCESS_ITEMS.map((item) => (
        <MessageBadge
          key={item.key}
          title={item.title}
          description={item.description}
          icon={item.icon}
          color={item.color}
        />
      ));
    }

    return QUICK_ACCESS_ITEMS.map((item) => {
      const styles = QUICK_ACCESS_STYLES[item.color];
      const Icon = item.icon;
      return (
        <TouchableOpacity key={item.key} className="mr-2">
          <Card className={styles.card}>
            <CardContent className="items-center px-4 py-3">
              <Icon className={`mb-2 h-6 w-6 ${styles.icon}`} />
              <Text className={`text-center text-xs font-medium ${styles.text}`}>
                {item.title}
              </Text>
              <Badge variant="secondary" className={`mt-1 ${styles.badge}`}>
                <Text className={`text-[10px] ${styles.text}`}>{item.description}</Text>
              </Badge>
            </CardContent>
          </Card>
        </TouchableOpacity>
      );
    });
  };

  const renderQuickContact = (
    chat: ConversationWithRelations,
    color: QuickContactColor,
    allowPress: boolean
  ) => {
    const styles = QUICK_CONTACT_STYLES[color];
    const name = chat.staff?.fullName?.split(' ')[0] || 'User';
    return (
      <TouchableOpacity
        key={chat.id}
        onPress={allowPress ? () => router.push(`/(protected)/chat/${chat.id}`) : undefined}
        disabled={!allowPress}
        className="mr-2">
        <Card className={styles.card}>
          <CardContent className="items-center px-2 py-3">
            <View className="relative mb-2">
              <View className="h-8 w-8 overflow-hidden rounded-full">
                <Image
                  source={{ uri: chat.staff?.avatarUrl || '' }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              </View>
              <View className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-green-500 dark:border-card" />
            </View>
            <Text
              className={`text-center text-[10px] font-medium ${styles.text}`}
              numberOfLines={2}>
              {name}
            </Text>
          </CardContent>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <>
      <HeaderDrawer title="Tin nhắn" icon={SquarePen} action={() => {}} />
      <ScrollView className="flex-1">
        <View className="px-4 py-4">
          <SearchBar
            placeholder="Tìm liên lạc"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View className="mb-4">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {renderQuickAccess()}

            {supportStaff
              .filter((s) => s.staff?.isOnline)
              .map((chat) => renderQuickContact(chat, 'green', false))}

            {managerStaff
              .filter((s) => s.staff?.isOnline)
              .map((chat) => renderQuickContact(chat, 'purple', true))}

            {chefStaff
              .filter((s) => s.staff?.isOnline)
              .map((chat) => renderQuickContact(chat, 'orange', true))}
          </ScrollView>
        </View>

        <View className="">
          {isLoading && chatRooms.length === 0 ? (
            <Indicator text="Đang tải cuộc trò chuyện..." />
          ) : error ? (
            <View className="py-6">
              <Blank
                icon={AlertCircle}
                title="Không thể tải cuộc trò chuyện"
                description="Vui lòng thử lại sau."
                className="py-6"
              />
              <Button onPress={refresh} variant="outline" className="self-center">
                <Text>Thử lại</Text>
              </Button>
            </View>
          ) : filteredChats.length > 0 ? (
            <View>
              {filteredChats.map((chat) => (
                <ChatItem
                  key={chat.id}
                  conversation={chat}
                  currentUserId={currentUserId}
                  onPress={() => router.push(`/(protected)/chat/${chat.id}`)}
                />
              ))}
            </View>
          ) : (
            <View className="py-6">
              <Blank
                icon={MessageCircle}
                title="Không tìm thấy cuộc trò chuyện"
                description="Thử tìm kiếm với từ khóa khác hoặc bắt đầu cuộc trò chuyện mới."
                className="py-6"
              />
              <Button onPress={() => setSearchQuery('')} variant="outline" className="self-center">
                <Text>Xóa tìm kiếm</Text>
              </Button>
            </View>
          )}
        </View>

        <View className="h-8" />
      </ScrollView>

      <TouchableOpacity
        className="absolute bottom-6 right-6 h-14 w-14 items-center justify-center rounded-full bg-blue-500 shadow-lg"
        style={{ elevation: 8 }}>
        <SquarePen className="h-6 w-6 text-white" />
      </TouchableOpacity>
    </>
  );
}

type MessageChatProps = {
  group: {
    id: string;
    senderId: string;
    items: Message[];
  };
  currentUserId: string;
  otherParty: {
    name: string;
    avatar: string;
  };
};

export function MessageChat({ group, currentUserId, otherParty }: MessageChatProps) {
  const isMe = group.senderId === currentUserId;

  return (
    <View
      className={cn('flex-row mb-4 px-4 gap-2 items-start', isMe ? 'justify-end' : 'justify-start')}
    >
      {!isMe && (
        <AvatarChat
          displayName={otherParty.name}
          avatarUrl={otherParty.avatar}
          showInfo={false}
        />
      )}

      <View className={cn(isMe ? 'items-end' : 'items-start')}>
        {/*{!isMe && (*/}
        {/*  <Text className="mb-1 text-xs font-semibold text-foreground">{otherParty.name}</Text>*/}
        {/*)}*/}
        {group.items.map((message, index) => {
          const trimmedContent = message.content.trim();
          const contentLength = Array.from(trimmedContent).length;

          return (
            <View
              key={message.id}
              className={cn(
                'max-w-[75%] min-w-12 rounded-md p-2 mb-0.5',
                // useSquareBubble && 'aspect-square min-w-[40px] min-h-[40px]',
                isMe ? 'bg-primary rounded-tr-[2px]' : 'bg-secondary rounded-tl-[2px]'
              )}
            >
              <Text className={cn('text-sm', isMe ? 'text-primary-foreground' : 'text-foreground')}>
                {message.content}
              </Text>
              {/*<Text*/}
              {/*  className={cn(*/}
              {/*    'text-[10px] mt-1 self-end',*/}
              {/*    isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'*/}
              {/*  )}*/}
              {/*>*/}
              {/*  {message.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}*/}
              {/*</Text>*/}
            </View>
          );
        })}
      </View>
    </View>
  );
}
