import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Label } from '@/components/ui/label';
import { ChevronRight, LucideIcon, Users } from 'lucide-react-native';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export const ActionTile = ({
  icon,
  label,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  onPress?: () => void;
}) => (
  <TouchableOpacity
    onPress={onPress}
    className="aspect-square w-1/4 items-center justify-start rounded-md bg-destructive p-2 active:opacity-90">
    <View className="h-9 w-9 items-center justify-center rounded-full bg-secondary">
      <Icon as={icon} className="size-6 text-primary" />
    </View>
    <Text className="text-center text-xs" numberOfLines={2}>
      {label}
    </Text>
  </TouchableOpacity>
);

export const SettingAction = ({
  icon,
  title,
  onPress,
  rightElement,
}: {
  icon?: LucideIcon;
  title: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
}) => (
  <>
    <TouchableOpacity
      className="w-full flex-row items-center justify-between py-2"
      onPress={onPress}
      disabled={!onPress}>
      <View className="flex-row items-center gap-2">
        {icon && (
          <View
            className={cn(
              'h-9 w-9 items-center justify-center rounded-full',
              true ? 'border border-border bg-background' : 'bg-secondary'
            )}>
            <Icon as={icon} size={24} />
          </View>
        )}
        <Text>{title}</Text>
      </View>
      {rightElement ? (
        rightElement
      ) : (
        <Icon as={ChevronRight} size={24} className="text-muted-foreground" />
      )}
    </TouchableOpacity>
  </>
);

export const SettingSwitch = ({
  icon,
  label,
  checked,
  onCheckedChange,
}: {
  icon: React.ReactNode;
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) => (
  <>
    <View
      className="w-full flex-row items-center justify-between py-2"
      // variant="ghost"
    >
      <Label
        nativeID="japtor"
        htmlFor="japtor"
        // onPress={onPress}
      >
        {label}
      </Label>
      <Switch
        id="japtor"
        nativeID="japtor"
        checked={checked}
        onCheckedChange={onCheckedChange}
        // className="border-foreground"
      />
    </View>
  </>
);

export const MessageBadge = ({
  title,
  description,
  icon,
  color = "purple",
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  color?: string;
}) => {
  return (
    <>
      <TouchableOpacity
        // onPress={() => router.push('/(account)/chat?type=support')}
        className="mr-2">
        <Card
          className={cn(`bg-${color}-50 dark:bg-${color}-950 border-${color}-200 dark:border-${color}-800 p-2 rounded-full aspect-square`)}>
          <CardContent className="items-center p-2 gap-2">
            <Icon as={icon} className="h-6 w-6 text-foreground" />
            {/*<Text*/}
            {/*  className={cn(`text-${color}-800 dark:text-${color}-200 text-center text-xs font-medium`)}>*/}
            {/*  {title}*/}
            {/*</Text>*/}
            <Badge className={cn(`bg-${color}-100 dark:bg-${color}-900`)}>
              <Text className={cn(`text-${color}-800 dark:text-${color}-200 text-[10px]`)}>
                {description}
              </Text>
            </Badge>
          </CardContent>
        </Card>
      </TouchableOpacity>
    </>
  );
}
