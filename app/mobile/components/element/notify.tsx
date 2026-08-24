import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Card, CardContent } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { BellOff, LucideIcon, Pin, X } from 'lucide-react-native';
import { cn } from '@/lib/utils';

interface NotifyItemProps {
  title: string;
  description: string;
  recent: string;
  action: () => void;
  status: boolean;
  icon?: LucideIcon;
  type?: string;
}
const GITHUB_AVATAR_URI = 'https://avatars.githubusercontent.com/u/95116413?v=4';

export function NotifyItem({
  title,
  description,
  recent,
  action,
  status,
  icon,
  type
}: NotifyItemProps) {
  return (
    <>
      <TouchableOpacity className="flex-row items-center justify-between h-20 px-4 bg-background">
        <View className="flex-row flex-1 items-center gap-4">
          <View className="w-16 h-16 border-2 border-background rounded-full bg-pink-200 items-center justify-center">
            {/*{icon ? <Icon as={icon} size={28} /> : null}*/}
            <Icon as={Pin} size={24} />
          </View>
          <View className="flex-1">
            <View className="flex-row justify-between items-center">
              <Text className="text-lg font-normal">
                {title}
              </Text>
              <Text className="text-xs text-muted-foreground text-right">
                {recent}
              </Text>
            </View>
            <Text
              numberOfLines={1} // line-clamp-1
              className="text-sm text-muted-foreground truncate"
            >
              {description}sdacdsaascdascsadcsdcdsaaatyntybntynunyytntynhgngn
            </Text>
            {/*<Text className="text-xs text-muted-foreground">/!* text-right *!/*/}
            {/*  {recent}*/}
            {/*</Text>*/}
          </View>
        </View>
        <View className="flex-row justify-center items-center h-9 w-9 rounded-full bg-transparent">
          {status ? (
            <Icon as={X} size={16} />
          ) : (
            <View className="bg-muted-foreground aspect-square w-4 h-4 border-2 border-background rounded-full"/>
          )}
        </View>
      </TouchableOpacity>
    </>
  );
}
