import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, FlatList } from 'react-native';
import { router, Stack } from 'expo-router';
// import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, MessageCircle, Clock, SquarePen, Users, User, AlertCircle, ChefHat, Menu } from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Icon } from '@/components/ui/icon';
import { ChatItem, ConversationWithRelations } from '@/components/element/conversation';
import { ConversationType, ConversationStatus, MessageType, UserRole } from '@/constants/interfaces';
import { SearchBar } from '@/components/element/search-bar';
import { HeaderDrawer } from '@/components/layout/header';

export default function DeliverMessageScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const currentUserId = 'user-1';

  // Mock data - giống với dữ liệu từ chat.tsx
  const chatRooms: ConversationWithRelations[] = [
    {
      id: '1',
      type: 'support' as ConversationType,
      customerId: 'user-1',
      staffId: 'staff-1',
      restaurantId: null,
      title: null,
      status: 'active' as ConversationStatus,
      lastMessageAt: new Date(Date.now() - 1000 * 60 * 2),
      createdAt: new Date(),
      updatedAt: new Date(),
      staff: {
        id: 'staff-1',
        fullName: 'Tư vấn viên Minh',
        avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
        isOnline: true,
        role: UserRole.staff,
        username: null,
        email: 'staff1@example.com',
        emailNormalized: 'staff1@example.com',
        firstName: null,
        lastName: null,
        phoneCode: null,
        phoneNumber: null,
        emailVerifiedAt: null,
        phoneVerifiedAt: null,
        status: 'active' as any,
        activityStatus: 'available' as any,
        lastActivityAt: null,
        lastSeenAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        dateOfBirth: null,
        gender: null,
        loyaltyPoints: 0,
        totalOrders: 0,
        totalSpent: '0',
        lastSignInAt: null,
        hasImage: false,
        passwordEnabled: false,
        twoFactorEnabled: false,
        totpEnabled: false,
        backupCodeEnabled: false,
        banned: false,
        locked: false,
        lockoutExpiresInSeconds: null,
        deleteSelfEnabled: false,
        createOrganizationEnabled: false,
        createOrganizationsLimit: null,
        legalAcceptedAt: null,
        publicMetadata: null,
        privateMetadata: null,
        unsafeMetadata: null,
        emailAddresses: null,
        phoneNumbers: null,
        web3Wallets: null,
        externalAccounts: null,
        enterpriseAccounts: null,
        passkeys: null,
        providers: []
      },
      messages: [
        { id: 'm1', conversationId: '1', senderId: 'staff-1', content: 'Chúng tôi sẽ hỗ trợ bạn ngay!', messageType: 'text' as MessageType, attachments: [], isRead: false, createdAt: new Date(Date.now() - 1000 * 60 * 2) },
        { id: 'm2', conversationId: '1', senderId: 'staff-1', content: 'Msg 2', messageType: 'text' as MessageType, attachments: [], isRead: false, createdAt: new Date() },
        { id: 'm3', conversationId: '1', senderId: 'staff-1', content: 'Msg 3', messageType: 'text' as MessageType, attachments: [], isRead: false, createdAt: new Date() }
      ]
    },
    {
      id: '2',
      type: 'inquiry' as ConversationType,
      customerId: 'user-1',
      staffId: 'staff-2',
      restaurantId: null,
      title: null,
      status: 'active' as ConversationStatus,
      lastMessageAt: new Date(Date.now() - 1000 * 60 * 15),
      createdAt: new Date(),
      updatedAt: new Date(),
      staff: {
        id: 'staff-2',
        fullName: 'Quản lý An',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
        isOnline: false,
        role: UserRole.manager,
        username: null,
        email: 'staff2@example.com',
        emailNormalized: 'staff2@example.com',
        firstName: null,
        lastName: null,
        phoneCode: null,
        phoneNumber: null,
        emailVerifiedAt: null,
        phoneVerifiedAt: null,
        status: 'active' as any,
        activityStatus: 'available' as any,
        lastActivityAt: null,
        lastSeenAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        dateOfBirth: null,
        gender: null,
        loyaltyPoints: 0,
        totalOrders: 0,
        totalSpent: '0',
        lastSignInAt: null,
        hasImage: false,
        passwordEnabled: false,
        twoFactorEnabled: false,
        totpEnabled: false,
        backupCodeEnabled: false,
        banned: false,
        locked: false,
        lockoutExpiresInSeconds: null,
        deleteSelfEnabled: false,
        createOrganizationEnabled: false,
        createOrganizationsLimit: null,
        legalAcceptedAt: null,
        publicMetadata: null,
        privateMetadata: null,
        unsafeMetadata: null,
        emailAddresses: null,
        phoneNumbers: null,
        web3Wallets: null,
        externalAccounts: null,
        enterpriseAccounts: null,
        passkeys: null,
        providers: []
      },
      messages: [
        { id: 'm4', conversationId: '2', senderId: 'staff-2', content: 'Đơn hàng của bạn đang được chuẩn bị', messageType: 'text' as MessageType, attachments: [], isRead: false, createdAt: new Date(Date.now() - 1000 * 60 * 15) }
      ]
    },
    {
      id: '3',
      type: 'inquiry' as ConversationType,
      customerId: 'user-1',
      staffId: 'staff-3',
      restaurantId: null,
      title: null,
      status: 'active' as ConversationStatus,
      lastMessageAt: new Date(Date.now() - 1000 * 60 * 30),
      createdAt: new Date(),
      updatedAt: new Date(),
      staff: {
        id: 'staff-3',
        fullName: 'Đầu bếp Hải',
        avatarUrl: 'https://images.unsplash.com/photo-1566492031773-4f4e44671d66?w=150&h=150&fit=crop&crop=face',
        isOnline: true,
        role: UserRole.staff,
        username: null,
        email: 'staff3@example.com',
        emailNormalized: 'staff3@example.com',
        firstName: null,
        lastName: null,
        phoneCode: null,
        phoneNumber: null,
        emailVerifiedAt: null,
        phoneVerifiedAt: null,
        status: 'active' as any,
        activityStatus: 'available' as any,
        lastActivityAt: null,
        lastSeenAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        dateOfBirth: null,
        gender: null,
        loyaltyPoints: 0,
        totalOrders: 0,
        totalSpent: '0',
        lastSignInAt: null,
        hasImage: false,
        passwordEnabled: false,
        twoFactorEnabled: false,
        totpEnabled: false,
        backupCodeEnabled: false,
        banned: false,
        locked: false,
        lockoutExpiresInSeconds: null,
        deleteSelfEnabled: false,
        createOrganizationEnabled: false,
        createOrganizationsLimit: null,
        legalAcceptedAt: null,
        publicMetadata: null,
        privateMetadata: null,
        unsafeMetadata: null,
        emailAddresses: null,
        phoneNumbers: null,
        web3Wallets: null,
        externalAccounts: null,
        enterpriseAccounts: null,
        passkeys: null,
        providers: []
      },
      messages: [
        { id: 'm5', conversationId: '3', senderId: 'staff-3', content: 'Món ăn của bạn đã sẵn sàng!', messageType: 'text' as MessageType, attachments: [], isRead: true, createdAt: new Date(Date.now() - 1000 * 60 * 30) }
      ]
    },
    {
      id: '4',
      type: 'support' as ConversationType,
      customerId: 'user-1',
      staffId: 'staff-4',
      restaurantId: null,
      title: null,
      status: 'active' as ConversationStatus,
      lastMessageAt: new Date(Date.now() - 1000 * 60 * 60),
      createdAt: new Date(),
      updatedAt: new Date(),
      staff: {
        id: 'staff-4',
        fullName: 'Hỗ trợ khách hàng',
        avatarUrl: 'https://images.unsplash.com/photo-1494790108755-2616b612b1e0?w=150&h=150&fit=crop&crop=face',
        isOnline: true,
        role: UserRole.staff,
        username: null,
        email: 'staff4@example.com',
        emailNormalized: 'staff4@example.com',
        firstName: null,
        lastName: null,
        phoneCode: null,
        phoneNumber: null,
        emailVerifiedAt: null,
        phoneVerifiedAt: null,
        status: 'active' as any,
        activityStatus: 'available' as any,
        lastActivityAt: null,
        lastSeenAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        dateOfBirth: null,
        gender: null,
        loyaltyPoints: 0,
        totalOrders: 0,
        totalSpent: '0',
        lastSignInAt: null,
        hasImage: false,
        passwordEnabled: false,
        twoFactorEnabled: false,
        totpEnabled: false,
        backupCodeEnabled: false,
        banned: false,
        locked: false,
        lockoutExpiresInSeconds: null,
        deleteSelfEnabled: false,
        createOrganizationEnabled: false,
        createOrganizationsLimit: null,
        legalAcceptedAt: null,
        publicMetadata: null,
        privateMetadata: null,
        unsafeMetadata: null,
        emailAddresses: null,
        phoneNumbers: null,
        web3Wallets: null,
        externalAccounts: null,
        enterpriseAccounts: null,
        passkeys: null,
        providers: []
      },
      messages: [
        { id: 'm6', conversationId: '4', senderId: 'staff-4', content: 'Cảm ơn bạn đã phản hồi!', messageType: 'text' as MessageType, attachments: [], isRead: true, createdAt: new Date(Date.now() - 1000 * 60 * 60) }
      ]
    },
  ];

  const filteredChats = chatRooms.filter(chat => {
    const name = chat.staff?.fullName || chat.restaurant?.name || 'Unknown';
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Quick Contacts Filter
  const supportStaff = chatRooms.filter(chat => chat.type === 'support');
  const managerStaff = chatRooms.filter(chat => chat.staff?.role === UserRole.manager);
  const chefStaff = chatRooms.filter(chat => chat.staff?.fullName?.toLowerCase().includes('đầu bếp'));

  return (
    <>
      {/*<Stack.Screen*/}
      {/*  options={{*/}
      {/*    headerShown: true,*/}
      {/*    header: () => (*/}
      {/*      <View className="bg-background pt-16 pb-4 px-4 border-b border-border">*/}
      {/*        <View className="flex-row items-center justify-between gap-3">*/}
      {/*          <Button*/}
      {/*            // onPress={toggleDrawer}*/}
      {/*            size="icon"*/}
      {/*            variant="ghost"*/}
      {/*            className="rounded-full p-4"*/}
      {/*          >*/}
      {/*            <Icon*/}
      {/*              as={Menu}*/}
      {/*              className="size-6"*/}
      {/*            />*/}
      {/*          </Button>*/}
      {/*          <View className="flex-1 justify-center items-center">*/}
      {/*            <Text className="text-lg font-semibold text-foreground">Tin nhắn</Text>*/}
      {/*          </View>*/}
      {/*          <Button*/}
      {/*            // onPress={toggleDrawer}*/}
      {/*            size="icon"*/}
      {/*            variant="ghost"*/}
      {/*            className="rounded-full p-4"*/}
      {/*          >*/}
      {/*            <Icon*/}
      {/*              as={SquarePen}*/}
      {/*              className="size-6"*/}
      {/*            />*/}
      {/*          </Button>*/}
      {/*        </View>*/}
      {/*      </View>*/}
      {/*    ),*/}
      {/*  }}*/}
      {/*/>*/}
      <HeaderDrawer
        title="Tin nhắn"
        position="right"
        icon={SquarePen}
        action={() => {}}
      />
      {/*<SafeAreaView className="flex-1 bg-background">*/}
      <ScrollView className="flex-1">
        {/* Large Title iOS Style */}
        {/*<View className="px-4 mb-4">*/}
        {/*  <Card>*/}
        {/*    <CardContent className="px-4 py-6">*/}
        {/*      <Text className="text-3xl font-bold text-foreground mb-2">Trò chuyện</Text>*/}
        {/*      <Text className="text-muted-foreground">Liên lạc với nhà hàng và nhận hỗ trợ</Text>*/}
        {/*    </CardContent>*/}
        {/*  </Card>*/}
        {/*</View>*/}

        <View className="px-4 py-4">
          <SearchBar placeholder="Tìm liên lạc"/>
        </View>

        {/* Quick Access Cards */}
        <View className="mb-4">
          {/*<FlatList*/}
          {/*  data={promotions}*/}
          {/*  horizontal*/}
          {/*  showsHorizontalScrollIndicator={false}*/}
          {/*  renderItem={({ item }) => (*/}
          {/*    <TouchableOpacity className="mr-3">*/}
          {/*      <View className={`${item.color} rounded-2xl p-6 w-72 shadow-lg`}>*/}
          {/*        <Text className="text-white font-bold text-xl mb-2">{item.title}</Text>*/}
          {/*        <Text className="text-white/90 text-sm leading-5">{item.subtitle}</Text>*/}
          {/*      </View>*/}
          {/*    </TouchableOpacity>*/}
          {/*  )}*/}
          {/*/>*/}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {/* Hỗ trợ khách hàng */}
            <TouchableOpacity
              // onPress={() => router.push('/(account)/chat?type=support')}
              className="mr-2"
            >
              <Card className="w-24 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
                <CardContent className="px-4 py-3 items-center">
                  <Users className="w-6 h-6 text-blue-600 mb-2" />
                  <Text className="text-xs font-medium text-blue-800 dark:text-blue-200 text-center">
                    Hỗ trợ
                  </Text>
                  <Badge variant="secondary" className="mt-1 bg-blue-100 dark:bg-blue-900">
                    <Text className="text-[10px] text-blue-800 dark:text-blue-200">24/7</Text>
                  </Badge>
                </CardContent>
              </Card>
            </TouchableOpacity>

            {/* Quản lý */}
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

            {/* Đầu bếp */}
            <TouchableOpacity
              // onPress={() => router.push('/(account)/chat?type=chef')}
              className="mr-2"
            >
              <Card className="w-24 bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-800">
                <CardContent className="px-4 py-3 items-center">
                  <ChefHat className="w-6 h-6 text-orange-600 mb-2" />
                  <Text className="text-xs font-medium text-orange-800 dark:text-orange-200 text-center">
                    Đầu bếp
                  </Text>
                  <Badge variant="secondary" className="mt-1 bg-orange-100 dark:bg-orange-900">
                    <Text className="text-[10px] text-orange-800 dark:text-orange-200">PRO</Text>
                  </Badge>
                </CardContent>
              </Card>
            </TouchableOpacity>

            {/* Quick Contact với các staff đang online */}
            {supportStaff.filter(s => s.staff?.isOnline).map((chat) => (
              <TouchableOpacity
                key={chat.id}
                // onPress={() => router.push(`/(account)/chat?id=${chat.id}`)}
                className="mr-2"
              >
                <Card className="w-20 bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800">
                  <CardContent className="px-2 py-3 items-center">
                    <View className="relative mb-2">
                      <View className="w-8 h-8 rounded-full overflow-hidden">
                        <Image
                          source={{ uri: chat.staff?.avatarUrl || '' }}
                          className="w-full h-full"
                          resizeMode="cover"
                        />
                      </View>
                      <View className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-card" />
                    </View>
                    <Text className="text-[10px] font-medium text-green-800 dark:text-green-200 text-center" numberOfLines={2}>
                      {chat.staff?.fullName?.split(' ')[0]}
                    </Text>
                  </CardContent>
                </Card>
              </TouchableOpacity>
            ))}

            {managerStaff.filter(s => s.staff?.isOnline).map((chat) => (
              <TouchableOpacity
                key={chat.id}
                onPress={() => router.push(`/(protected)/chat/id=${chat.id}`)}
                className="mr-2"
              >
                <Card className="w-20 bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800">
                  <CardContent className="px-2 py-3 items-center">
                    <View className="relative mb-2">
                      <View className="w-8 h-8 rounded-full overflow-hidden">
                        <Image
                          source={{ uri: chat.staff?.avatarUrl || '' }}
                          className="w-full h-full"
                          resizeMode="cover"
                        />
                      </View>
                      <View className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-card" />
                    </View>
                    <Text className="text-[10px] font-medium text-purple-800 dark:text-purple-200 text-center" numberOfLines={2}>
                      {chat.staff?.fullName?.split(' ')[0]}
                    </Text>
                  </CardContent>
                </Card>
              </TouchableOpacity>
            ))}

            {chefStaff.filter(s => s.staff?.isOnline).map((chat) => (
              <TouchableOpacity
                key={chat.id}
                onPress={() => router.push(`/(protected)/chat/id=${chat.id}`)}
                className="mr-2"
              >
                <Card className="w-20 bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-800">
                  <CardContent className="px-2 py-3 items-center">
                    <View className="relative mb-2">
                      <View className="w-8 h-8 rounded-full overflow-hidden">
                        <Image
                          source={{ uri: chat.staff?.avatarUrl || '' }}
                          className="w-full h-full"
                          resizeMode="cover"
                        />
                      </View>
                      <View className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-card" />
                    </View>
                    <Text className="text-[10px] font-medium text-orange-800 dark:text-orange-200 text-center" numberOfLines={2}>
                      {chat.staff?.fullName?.split(' ')[0]}
                    </Text>
                  </CardContent>
                </Card>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Chat List */}
        <View className="">
          {filteredChats.length > 0 ? (
            <View>
              {filteredChats.map((chat) => (
                <ChatItem
                  key={chat.id}
                  conversation={chat}
                  currentUserId={currentUserId}
                  onPress={() => router.push(`/(protected)/chat/${chat.id}`)}
                  // onPress={() => {
                  //   let name = 'User';
                  //   let avatar = '';
                    
                  //   if (chat.staff) {
                  //     name = chat.staff.fullName || 'Staff';
                  //     avatar = chat.staff.avatarUrl || '';
                  //   } else if (chat.customer) {
                  //     name = chat.customer.fullName || 'Customer';
                  //     avatar = chat.customer.avatarUrl || '';
                  //   } else if (chat.restaurant) {
                  //     name = chat.restaurant.name || 'Restaurant';
                  //     avatar = chat.restaurant.logoUrl || '';
                  //   }

                  //   router.push({
                  //     pathname: '/(protected)/chat/[id]',
                  //     params: { 
                  //       id: chat.id,
                  //       name,
                  //       avatar
                  //     }
                  //   });
                  // }}
                />
              ))}
            </View>
          ) : (
            <Card>
              <CardContent className="p-8 items-center">
                <MessageCircle className="w-16 h-16 text-gray-400 mb-4" />
                <CardTitle className="text-lg mb-2">Không tìm thấy cuộc trò chuyện</CardTitle>
                <Text className="text-muted-foreground text-center mb-4">
                  Thử tìm kiếm với từ khóa khác hoặc bắt đầu cuộc trò chuyện mới
                </Text>
                <Button
                  onPress={() => setSearchQuery('')}
                  variant="outline"
                >
                  <Text>Xóa tìm kiếm</Text>
                </Button>
              </CardContent>
            </Card>
          )}
        </View>

        {/* Footer spacing */}
        <View className="h-8" />
      </ScrollView>

      {/* FAB positioned absolutely */}
      <TouchableOpacity
        // onPress={() => router.push('/(account)/chat?type=support')}
        className="absolute bottom-6 right-6 w-14 h-14 bg-blue-500 rounded-full items-center justify-center shadow-lg"
        style={{ elevation: 8 }}
      >
        <SquarePen className="w-6 h-6 text-white" />
      </TouchableOpacity>
      {/*</SafeAreaView>*/}
    </>
  );
};
