import React, { useState } from 'react';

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
import { BellOff, LucideIcon, Pin, User } from 'lucide-react-native';

const GITHUB_AVATAR_URI = 'https://avatars.githubusercontent.com/u/95116413?v=4';

interface ChatItemProps {
  title?: string;
  icon?: LucideIcon;
  type?: string;
  color?: string;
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
            <User className="w-6 h-6 text-purple-600 mb-2" />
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
  title,
  icon,
  color,
  onPress,
}: ChatItemProps) {
  const [type, setType] = useState(3);

  return (
    <>
      <TouchableOpacity className="flex-row items-center justify-between h-20 px-4 bg-background">
        <View className="flex-row flex-1 items-center gap-4">
          <View className="">
            <Avatar
              alt="Ichibulup de Gortheia's Avatar"
              className='w-16 h-16 border-2 border-background rounded-full'
            >
              <AvatarImage source={{ uri: GITHUB_AVATAR_URI }} />
              <AvatarFallback>
                <Text>RS</Text>
              </AvatarFallback>
            </Avatar>
            <View className="bg-green-600 aspect-square w-4 h-4 absolute bottom-0 right-0 border-2 border-background rounded-full"/>
          </View>
          <View className="flex-1">
            <View className="flex-row justify-between items-center">
              <Text className="text-lg font-normal">Japtor</Text>
              <Text className="text-xs text-muted-foreground text-right">
                2:30 PM
              </Text>
            </View>
            <Text className="text-sm text-muted-foreground">
              Last message preview...
            </Text>
          </View>
        </View>
        <View className="flex-row justify-center items-center h-9 w-9 rounded-full bg-transparent">
          {type === 0 ? (
            <Icon as={BellOff} size={16} />
          ) : type === 1 ? (
            <Icon as={Pin} size={16} />
          ) : type === 2 ? (
            <Avatar
              alt="Ichibulup de Gortheia's Avatar"
              className='w-4 h-4 rounded-full'
            >
              <AvatarImage source={{ uri: GITHUB_AVATAR_URI }} />
              <AvatarFallback>
                <Text>RS</Text>
              </AvatarFallback>
            </Avatar>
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
