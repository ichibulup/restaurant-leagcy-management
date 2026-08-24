import React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { LucideIcon } from 'lucide-react-native';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center p-8">
      <View className="items-center">
        <Icon size={64} className="text-muted-foreground mb-4" />
        <Text className="text-xl font-semibold text-center mb-2">{title}</Text>
        {description && (
          <Text className="text-sm text-muted-foreground text-center mb-6">
            {description}
          </Text>
        )}
        {actionLabel && onAction && (
          <Button onPress={onAction}>
            <Text>{actionLabel}</Text>
          </Button>
        )}
      </View>
    </View>
  );
}
