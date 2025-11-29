import React, { useState, useEffect, useRef, useMemo } from 'react';

import { TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Avatar,
  AvatarFallback,
  AvatarImage
} from '@/components/ui/avatar';
import { BellOff, Pin, User as UserIcon } from 'lucide-react-native';
import { Conversation, User, Restaurant, Message } from '@/constants/interfaces';

const GITHUB_AVATAR_URI = 'https://avatars.githubusercontent.com/u/95116413?v=4';

// Extend the base interface to include relations used in the UI
export interface ConversationWithRelations extends Conversation {
  customer?: User | null;
  restaurant?: Restaurant | null;
  staff?: User | null;
  messages?: Message[];
}

interface ChatItemProps {
  conversation: ConversationWithRelations;
  currentUserId: string;
  onPress?: () => void;
}

export function ChatType({

}) {
  return (
    <>
      <TouchableOpacity
        // onPress={() => router.push('/(account)/chat?type=manager')}
        className="mr-2"
      >
        <Card className="w-24 bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800">
          <CardContent className="px-4 py-3 items-center">
            <UserIcon className="w-6 h-6 text-purple-600 mb-2" />
            <Text className="text-xs font-medium text-purple-800 dark:text-purple-200 text-center">
              Quản lý
            </Text>
            <Badge variant="secondary" className="mt-1 bg-purple-100 dark:bg-purple-900">
              <Text className="text-[10px] text-purple-800 dark:text-purple-200">VIP</Text>
            </Badge>
          </CardContent>
        </Card>
      </TouchableOpacity>
    </>
  )
}

export function ChatItem({
  conversation,
  currentUserId,
  onPress,
}: ChatItemProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [type, setType] = useState<number>(9);

  const isCustomer = currentUserId === conversation.customerId;
  
  let otherPartyName = 'Unknown';
  let otherPartyAvatar = '';
  let isOnline = false;

  if (isCustomer) {
    if (conversation.staff) {
      otherPartyName = conversation.staff.fullName || 'Staff';
      otherPartyAvatar = conversation.staff.avatarUrl || '';
      isOnline = conversation.staff.isOnline;
    } else if (conversation.restaurant) {
       otherPartyName = conversation.restaurant.name;
       otherPartyAvatar = conversation.restaurant.logoUrl || '';
       isOnline = true; 
    }
  } else {
    if (conversation.customer) {
      otherPartyName = conversation.customer.fullName || 'Customer';
      otherPartyAvatar = conversation.customer.avatarUrl || '';
      isOnline = conversation.customer.isOnline;
    }
  }

  const lastMsgObj = conversation.messages && conversation.messages.length > 0 
    ? conversation.messages[conversation.messages.length - 1] 
    : null;
  
  const lastMessage = lastMsgObj?.content || '';
  
  const time = conversation.lastMessageAt 
    ? new Date(conversation.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    : '';

  const unreadCount = conversation.messages 
    ? conversation.messages.filter(m => !m.isRead && m.senderId !== currentUserId).length
    : 0;

  return (
    <>
      <TouchableOpacity 
        onPress={async () => {
          if (loading) return;
          setLoading(true);
          try {
            if (onPress) {
              await onPress();
            }
          } finally {
            setLoading(false);
          }
        }}
        disabled={loading}
        className="flex-row items-center justify-between h-20 px-4 bg-background"
      >
        <View className="flex-row flex-1 items-center gap-4">
          <View className="">
            <Avatar
              alt={otherPartyName}
              className='w-16 h-16 border-2 border-background rounded-full'
            >
              <AvatarImage source={{ uri: otherPartyAvatar }} />
              <AvatarFallback>
                <Text>{otherPartyName.substring(0, 2).toUpperCase()}</Text>
              </AvatarFallback>
            </Avatar>
            {isOnline && (
              <View className="bg-green-600 aspect-square w-4 h-4 absolute bottom-0 right-0 border-2 border-background rounded-full"/>
            )}
          </View>
          <View className="flex-1">
            <View className="flex-row justify-between items-center">
              <Text className="text-lg font-normal">{otherPartyName}</Text>
              <Text className="text-xs text-muted-foreground text-right">
                {time}
              </Text>
            </View>
            <Text className="text-sm text-muted-foreground" numberOfLines={1}>
              {lastMessage}
            </Text>
          </View>
        </View>
        <View className="flex-row justify-center items-center h-9 w-9 rounded-full bg-transparent">
          {type === 0 ? (
            <Icon as={BellOff} size={16} />
          ) : type === 1 ? (
            <Icon as={Pin} size={16} />
          ) : type === 2 ? (
            <View className="bg-blue-600 aspect-square w-4 h-4 border-2 border-background rounded-full">
              <Text>3</Text>
            </View>
          ) : type === 3 ? (
            <Avatar
              alt="Ichibulup de Gortheia's Avatar"
              className='w-4 h-4 rounded-full'
            >
              <AvatarImage source={{ uri: GITHUB_AVATAR_URI }} />
              <AvatarFallback>
                <Text>RS</Text>
              </AvatarFallback>
            </Avatar>
          ) : unreadCount > 0 ? (
            <View className="bg-blue-600 aspect-square w-4 h-4 border-2 border-background rounded-full items-center justify-center">
              <Text className="text-[10px] text-white font-bold">{unreadCount > 9 ? '9+' : unreadCount}</Text>
            </View>
          ) : (
            <View className="bg-blue-600 aspect-square w-4 h-4 border-2 border-background rounded-full"/>
          )}
        </View>
      </TouchableOpacity>
    </>
  )
}

export function ChatSenderMessage() {
  return (
    <>
    </>
  )
}

export function ChatReceiverMessage() {
  return (
    <>
    </>
  )
}
