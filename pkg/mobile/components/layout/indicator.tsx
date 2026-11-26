import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react-native';

interface IndicatorProps {
  text?: string;
  color?: string;
  size?: "large" | "small" | number;
  inline?: boolean;
  className?: string;
  textClassName?: string;
}

export function Indicator({
  text,
  color,
  size = "large",
  inline = false,
  className,
  textClassName,
}: IndicatorProps) {
  return (
    <View
      className={cn(
        inline ? 'items-center justify-center' : 'flex-1 items-center justify-center',
        className
      )}
    >
      <ActivityIndicator size={size} color={color} />
      {text ? (
        <Text className={cn('mt-2 text-muted-foreground', textClassName)}>
          {text}
        </Text>
      ) : null}
    </View>
  );
}

interface BlankProps {
  title: string;
  description: string;
  icon: LucideIcon;
  className?: string;
}

export function Blank({
  title,
  description,
  icon,
  className,
}: BlankProps) {
  return (
    <View className={cn('flex h-full w-full flex-1 items-center justify-center gap-4', className)}>
      <Icon as={icon} className="size-12 text-primary" />
      <View className="flex items-center justify-center gap-2">
        <Text className="text-lg font-semibold text-foreground">{title}</Text>
        <Text className="text-center text-sm text-muted-foreground">{description}</Text>
      </View>
    </View>
  );
}
