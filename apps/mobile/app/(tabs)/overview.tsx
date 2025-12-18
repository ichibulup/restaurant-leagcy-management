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
import { ChatItem } from '@/components/element/conversation';
import { SearchBar } from '@/components/element/search-bar';
import { HeaderDrawer } from '@/components/layout/header';

export default function MessageScreen() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <>
      <HeaderDrawer
        title="Giới thiệu"
        position="right"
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
          </ScrollView>
        </View>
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
