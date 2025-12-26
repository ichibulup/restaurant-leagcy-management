import React, { useState } from "react";
import { ScrollView, View, TouchableOpacity } from "react-native";
import { Link, Stack, useRouter } from "expo-router";
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { Text } from "@/components/ui/text";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Icon } from "@/components/ui/icon";
import { NotifyItem } from '@/components/element/notify';
import {
  ArrowLeft,
  SquarePen,
  Settings,
  Check,
  Bell,
  Menu,
  X,
  CheckCheck
} from 'lucide-react-native';
import { useNotification } from '@/hooks/use-notification';
import { NotificationStatus } from '@/constants/interfaces';
import { formatDateTime } from '@/lib/utils/formatters';

export default function Notifications() {
  const router = useRouter();
  const navigation = useNavigation();

  const [tab, setTab] = useState('1');
  const { notifications, markAsRead, markAllAsRead, deleteNotification } = useNotification();
  const unreadCount = notifications.filter(
    (notification) => notification.status === NotificationStatus.unread
  ).length;


  const toggleDrawer = () => {
    navigation.dispatch(DrawerActions.toggleDrawer());
  }

  return (
    <>
      <Tabs
        value={tab}
        onValueChange={setTab}
        className="flex-1 gap-0"
      >
        {/*<Stack.Screen*/}
        {/*  options={{*/}
        {/*    headerShown: true,*/}
        {/*    header: () => (*/}
        {/*      <View className="bg-background pt-16 pb-4 px-4 border-b border-border">*/}
        {/*        <View className="flex-row items-center justify-between gap-3">*/}
        {/*          <TouchableOpacity*/}
        {/*            onPress={() => router.back()}*/}
        {/*            className="w-10 h-10 rounded-full items-center justify-center"*/}
        {/*          >*/}
        {/*            <Icon as={ArrowLeft} className="size-6" />*/}
        {/*          </TouchableOpacity>*/}
        {/*          <View className="flex-1 justify-center items-center">*/}
        {/*            <Text className="text-xl font-semibold text-foreground">*/}
        {/*              Thông báo*/}
        {/*            </Text>*/}
        {/*          </View>*/}
        {/*          <Button*/}
        {/*            variant="ghost"*/}
        {/*            size="icon"*/}
        {/*            disabled={unreadCount === 0}*/}
        {/*            onPress={markAllAsRead}*/}
        {/*            className="w-10 h-10 rounded-full items-center justify-center"*/}
        {/*          >*/}
        {/*            <Icon as={CheckCheck} className="size-6" />*/}
        {/*          </Button>*/}
        {/*        </View>*/}
        {/*      </View>*/}
        {/*    ),*/}
        {/*  }}*/}
        {/*/>*/}
        <View className="bg-background pt-16 pb-4 px-4 border-b border-border">
          <View className="flex-row items-center justify-between gap-3">
            <Button
              onPress={toggleDrawer}
              size="icon"
              variant="ghost"
              className="rounded-full p-4"
            >
              <Icon
                as={Menu}
                size={24}
                // className="size-6"
              />
            </Button>
            {/*<TouchableOpacity*/}
            {/*  onPress={() => router.back()}*/}
            {/*  className="w-10 h-10 rounded-full items-center justify-center"*/}
            {/*>*/}
            {/*  <Icon as={ArrowLeft} className="size-6" />*/}
            {/*</TouchableOpacity>*/}
            {/*<View className="flex-1 justify-center items-center">*/}
            {/*  <Text className="text-xl font-semibold text-foreground">*/}
            {/*    Thông báo*/}
            {/*  </Text>*/}
            {/*</View>*/}
            <View className="flex-1 justify-center items-center">
              <TabsList
                className="flex-row flex-1 h-9 overflow-hidden" // border border-border gap-1 rounded-full
              >
                <TabsTrigger
                  value="1"
                  className="flex-1 h-full items-center justify-center"
                >
                  <Text numberOfLines={1} className="text-sm font-medium text-center">
                    1
                  </Text>
                </TabsTrigger>
                <TabsTrigger
                  value="2"
                  className="flex-1 h-full items-center justify-center"
                >
                  <Text numberOfLines={1} className="text-sm font-medium text-center">
                    2
                  </Text>
                </TabsTrigger>
                <TabsTrigger
                  value="3"
                  className="flex-1 h-full items-center justify-center"
                >
                  <Text numberOfLines={1} className="text-sm font-medium text-center">
                    3
                  </Text>
                </TabsTrigger>
              </TabsList>
              {/*<TabsList className="w-full h-9 border border-border">*/}
              {/*  <TabsTrigger value="1">*/}
              {/*    <Text>1</Text>*/}
              {/*  </TabsTrigger>*/}
              {/*  <TabsTrigger value="2">*/}
              {/*    <Text>2</Text>*/}
              {/*  </TabsTrigger>*/}
              {/*</TabsList>*/}
            </View>
            <Button
              variant="ghost"
              size="icon"
              disabled={unreadCount === 0}
              onPress={markAllAsRead}
              className="w-10 h-10 rounded-full items-center justify-center"
            >
              <Icon as={CheckCheck} className="size-6" />
            </Button>
          </View>
        </View>
        <TabsContent
          value="1"
          className="flex-1"
        >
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
            <View className="w-full h-full flex flex-1 justify-center items-center gap-4">
              {/*<Card className="border-0 shadow-sm bg-card/50 backdrop-blur-sm">*/}
              {/*  <CardContent className="p-8 items-center">*/}
              {/*    <Text className="text-4xl mb-3">🔔</Text>*/}
              {/*    <Text className="text-lg font-semibold text-foreground mb-2">*/}
              {/*      Không có thông báo*/}
              {/*    </Text>*/}
              {/*    <Text className="text-sm text-muted-foreground text-center">*/}
              {/*      Tất cả thông báo sẽ xuất hiện ở đây*/}
              {/*    </Text>*/}
              {/*  </CardContent>*/}
              {/*</Card>*/}

              <Icon as={Bell} className="size-12 text-primary" />
              {/*<Text className="text-4xl mb-3">🔔</Text>*/}
              <View className="flex justify-center items-center gap-2">
                <Text className="text-lg font-semibold text-foreground">
                  Không có thông báo
                </Text>
                <Text className="text-sm text-muted-foreground text-center">
                  Tất cả thông báo sẽ xuất hiện ở đây
                </Text>
              </View>
            </View>
          )}
        </TabsContent>
        <TabsContent
          value="2"
          className="flex-1"
        >
          <View className="w-full h-full flex flex-1 justify-center items-center gap-4">
            <Icon as={Bell} className="size-12 text-primary" />
            {/*<Text className="text-4xl mb-3">🔔</Text>*/}
            <View className="flex justify-center items-center gap-2">
              <Text className="text-lg font-semibold text-foreground">
                Không có thông báo
              </Text>
              <Text className="text-sm text-muted-foreground text-center">
                Tất cả thông báo sẽ xuất hiện ở đây
              </Text>
            </View>
          </View>
        </TabsContent>
      </Tabs>
    </>
  );
}
