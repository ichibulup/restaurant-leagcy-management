import React, { useState } from 'react';
import { ScrollView, View, TouchableOpacity } from 'react-native';
import { Link, Stack, useRouter } from 'expo-router';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { Text } from '@/components/ui/text';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/element/tabs';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { NotifyItem } from '@/components/element/notify';
import { Blank } from '@/components/layout/indicator';
import {
  ArrowLeft,
  SquarePen,
  Settings,
  Check,
  Bell,
  Menu,
  X,
  CheckCheck,
  ShoppingCart,
} from 'lucide-react-native';
import { useNotification } from '@/hooks/use-notification';
import { NotificationStatus } from '@/constants/interfaces';
import { formatDateTime } from '@/lib/utils/formatters';
import { HeaderDrawer } from '@/components/layout/header';

export default function Notifications() {
  const router = useRouter();
  const navigation = useNavigation();

  const [tab, setTab] = useState('1');
  const { notifications, markAsRead, markAllAsRead, deleteNotification } = useNotification();
  const unreadCount = notifications.filter(
    (notification) => notification.status === NotificationStatus.unread
  ).length;

  return (
    <>
      <HeaderDrawer title="Thông báo" position="right" icon={CheckCheck} action={markAllAsRead} />
      {/*<Button*/}
      {/*  variant="ghost"*/}
      {/*  size="icon"*/}
      {/*  disabled={unreadCount === 0}*/}
      {/*  onPress={markAllAsRead}*/}
      {/*  className="h-10 w-10 items-center justify-center rounded-full">*/}
      {/*  <Icon as={CheckCheck} className="size-6" />*/}
      {/*</Button>*/}
      <Tabs value={tab} onValueChange={setTab} className="flex-1 gap-0">
        <View className="border-b border-border bg-background p-4">
          <TabsList className="flex-row gap-2">
            <TabsTrigger value="1" className="h-full flex-1 items-center justify-center">
              <Text numberOfLines={1} className="text-center text-sm font-medium">
                Đặt hàng
              </Text>
            </TabsTrigger>
            <TabsTrigger value="2" className="h-full flex-1 items-center justify-center">
              <Text numberOfLines={1} className="text-center text-sm font-medium">
                Đặt bàn
              </Text>
            </TabsTrigger>
            <TabsTrigger value="3" className="flex-1 items-center justify-center">
              <Text numberOfLines={1} className="text-center text-sm font-medium">
                Tạp hoá
              </Text>
            </TabsTrigger>
          </TabsList>
        </View>
        <TabsContent value="1" className="flex-1">
          {notifications.length > 0 ? (
            <ScrollView className="flex-1 bg-background">
              {/*<View className="px-5 pt-2 pb-4">*/}
              {/*  <Text className="text-base text-muted-foreground mt-1">*/}
              {/*    {unreadCount > 0 ? `${unreadCount} thông báo chưa đọc` : 'Tất cả đã được đọc'}*/}
              {/*  </Text>*/}
              {/*</View>*/}

              {/* Actions */}
              {/*{unreadCount > 0 && (*/}
              {/*  <View className="px-4 mb-6">*/}
              {/*    <TouchableOpacity */}
              {/*      onPress={markAllAsRead}*/}
              {/*      className="w-full border border-border py-3 px-4 rounded-lg flex-row items-center justify-center"*/}
              {/*    >*/}
              {/*      <Check size={16} className="mr-2" />*/}
              {/*      <Text className="font-medium">Đánh dấu tất cả đã đọc</Text>*/}
              {/*    </TouchableOpacity>*/}
              {/*  </View>*/}
              {/*)}*/}

              {/* Notifications List */}
              <View className="">
                {notifications.map((notification) => (
                  <NotifyItem
                    key={notification.id}
                    title={notification.title}
                    description={notification.message}
                    recent={formatDateTime({ date: notification.createdAt })}
                    action={() => {}}
                    status={notification.status === NotificationStatus.read}
                  />
                ))}
              </View>
            </ScrollView>
          ) : (
            <Blank
              icon={Bell}
              title="Không có thông báo"
              description="Tất cả thông báo sẽ xuất hiện ở đây."
              className="py-10"
            />
          )}
        </TabsContent>
        <TabsContent value="2" className="flex-1">
          <Blank
            icon={Bell}
            title="Không có thông báo"
            description="Tất cả thông báo sẽ xuất hiện ở đây."
            className="py-10"
          />
        </TabsContent>
      </Tabs>
    </>
  );
}
