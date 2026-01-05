import React from 'react';
import { View, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft, Plus, MapPin, Pencil } from 'lucide-react-native';
import { Address } from '@/constants/interfaces';
import { useGetAddressesQuery } from '@/state/api';
import { Blank, Indicator } from '@/components/layout/indicator';
import { useUser } from '@/hooks/use-user';
import { getAddressTagLabel } from '@/lib/utils/renderers';
import { HeaderBack } from '@/components/layout/header';
import { Badge } from '@/components/ui/badge';

export default function AddressSetting() {
  const router = useRouter();
  const { user } = useUser();
  const { data: addresses, isLoading, error } = useGetAddressesQuery({
    userId: user?.id
  });

  const renderItem = ({ item }: { item: Address }) => (
    <TouchableOpacity
      className="flex-row items-start gap-3 border-b border-border bg-background p-4"
      onPress={() => router.push(`/(settings)/address-setting/edit/${item.id}`)}>
      <View className="mt-1">
        <Icon as={MapPin} className="size-5 text-muted-foreground" />
      </View>
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-2">
          <Text className="text-base font-semibold">
            {getAddressTagLabel(item.tag, 'Địa chỉ')}
          </Text>
          {item.isDefault && (
            <Badge variant="secondary">
              <Text>Mặc định</Text>
            </Badge>
          )}
        </View>
        <Text className="text-foreground">
          {item.recipientName} | {item.recipientPhone}
        </Text>
        <Text className="text-sm text-muted-foreground">
          {item.streetAddress}, {item.ward ? `${item.ward}, ` : ''}
          {item.district}, {item.city}, {item.country}
        </Text>
      </View>
      <Button
        variant="ghost"
        size="icon"
        onPress={() => router.push(`/(settings)/address-setting/edit/${item.id}`)}>
        <Icon as={Pencil} className="size-4 text-muted-foreground" />
      </Button>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View className="flex-1 bg-background">
        <Indicator />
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
    <>
      <HeaderBack
        title="Sổ địa chỉ"
        icon={Plus}
        action={() => router.push('/(settings)/address-setting/create')}
      />

      <FlatList
        data={addresses}
        renderItem={renderItem}
        keyExtractor={(item) => item.id || Math.random().toString()}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <Blank
            icon={MapPin}
            title="Chưa có địa chỉ"
            description="Bạn chưa lưu địa chỉ nào."
            className="py-12"
          />
        }
      />
    </>
  );
}
