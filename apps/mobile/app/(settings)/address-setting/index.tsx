import React from 'react';
import { View, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft, Plus, MapPin, Pencil } from 'lucide-react-native';
import { Address } from '@/constants/interfaces';
import { useGetAddressesQuery } from '@/state/api';

export default function AddressSetting() {
  const router = useRouter();
  const { data: addresses, isLoading, error } = useGetAddressesQuery();

  const renderItem = ({ item }: { item: Address }) => (
    <TouchableOpacity
      className="flex-row items-start p-4 border-b border-border bg-background gap-3"
      onPress={() => router.push(`/(settings)/address-setting/edit/${item.id}`)}
    >
      <View className="mt-1">
        <Icon as={MapPin} className="text-muted-foreground size-5" />
      </View>
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-2">
          <Text className="font-semibold text-base">{item.tag}</Text>
          {item.isDefault && (
            <View className="bg-primary/10 px-2 py-0.5 rounded-full">
              <Text className="text-primary text-xs font-medium">Mặc định</Text>
            </View>
          )}
        </View>
        <Text className="text-foreground">{item.recipientName} | {item.recipientPhone}</Text>
        <Text className="text-muted-foreground text-sm">
          {item.streetAddress}, {item.ward ? `${item.ward}, ` : ''}{item.district}, {item.city}, {item.country}
        </Text>
      </View>
      <Button
        variant="ghost"
        size="icon"
        onPress={() => router.push(`/(settings)/address-setting/edit/${item.id}`)}
      >
        <Icon as={Pencil} className="text-muted-foreground size-4" />
      </Button>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View className="flex-1 bg-background justify-center items-center">
        <ActivityIndicator size="large" className="text-primary" />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-background justify-center items-center p-4">
        <Text className="text-destructive text-center mb-4">
          Có lỗi xảy ra khi tải danh sách địa chỉ.
        </Text>
        <Button onPress={() => router.back()} variant="outline">
          <Text>Quay lại</Text>
        </Button>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <View className="pt-16 pb-4 px-4 border-b border-border bg-background">
        <View className="flex-row items-center justify-between gap-3">
          <Button
            onPress={() => router.back()}
            size="icon"
            variant="ghost"
            className="rounded-full p-4"
          >
            <Icon as={ArrowLeft} size={24} />
          </Button>
          <View className="flex-1 justify-center items-center">
            <Text className="text-xl font-semibold text-foreground">
              Sổ địa chỉ
            </Text>
          </View>
          <Button
            onPress={() => router.push('/(settings)/address-setting/create')}
            size="icon"
            variant="ghost"
            className="rounded-full p-4"
          >
            <Icon as={Plus} size={24} />
          </Button>
        </View>
      </View>

      <FlatList
        data={addresses}
        renderItem={renderItem}
        keyExtractor={(item) => item.id || Math.random().toString()}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center p-8 gap-4">
            <Icon as={MapPin} className="text-muted-foreground size-12 opacity-50" />
            <Text className="text-muted-foreground text-center">
              Bạn chưa lưu địa chỉ nào.
            </Text>
          </View>
        }
      />
    </View>
  );
}