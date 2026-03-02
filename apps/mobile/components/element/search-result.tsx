import React from 'react';
import { View } from 'react-native';
import { Building2, MapPin, Package } from 'lucide-react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Blank } from '@/components/layout/indicator';
import { formatCurrency, toStringValue } from '@/lib/utils/formatters';
import { InventoryItem, OrganizationShortly, Restaurant } from '@/lib/interfaces';

export interface SearchRestaurantDataColumn extends Restaurant {
	organization: OrganizationShortly
}

export interface SearchIngredientDataColumn extends InventoryItem {
	organization: OrganizationShortly
}

interface SearchRestaurantListProps {
  data: SearchRestaurantDataColumn[];
}

interface SearchIngredientListProps {
  data: SearchIngredientDataColumn[];
}

const getRestaurantStatusLabel = (status?: string) => {
  if (!status) return 'Không rõ';
  const normalized = status.toLowerCase();
  if (normalized === 'active') return 'Đang hoạt động';
  if (normalized === 'inactive') return 'Tạm ngưng';
  return status;
};

const getRestaurantStatusVariant = (status?: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  if (!status) return 'secondary';
  const normalized = status.toLowerCase();
  if (normalized === 'active') return 'default';
  if (normalized === 'inactive') return 'secondary';
  return 'outline';
};

export function SearchRestaurantList({ data }: SearchRestaurantListProps) {
  if (!data.length) {
    return (
      <Blank
        icon={Building2}
        title="Không có nhà hàng"
        description="Thử tìm kiếm với từ khoá khác."
        className="py-10"
      />
    );
  }

  return (
    <View className="gap-4">
      {data.map((restaurant, index) => {
        const id = toStringValue(restaurant.id) || `restaurant-${index}`;
        const name = restaurant.name || 'Nhà hàng';
        const status = restaurant.status;
        const description = restaurant.description || 'Chưa có mô tả';
        const organizationName = restaurant.organization?.name || 'Tổ chức chưa xác định';

        return (
          <Card key={id}>
            <CardHeader>
              <View className="flex-row items-start justify-between">
                <View className="mr-3 flex-1">
                  <CardTitle className="text-base">{name}</CardTitle>
                  <CardDescription className="mt-1">{organizationName}</CardDescription>
                </View>
                <Badge variant={getRestaurantStatusVariant(status)}>
                  <Text className="text-xs">{getRestaurantStatusLabel(status)}</Text>
                </Badge>
              </View>
            </CardHeader>
            <CardContent className="gap-2">
              <View className="flex-row items-center">
                <Icon as={MapPin} size={14} className="mr-2 text-muted-foreground" />
                <Text className="flex-1 text-sm text-muted-foreground">
                  {restaurant.address || 'Chưa có địa chỉ'}
                </Text>
              </View>
              <Text className="text-sm text-foreground">{description}</Text>
              {restaurant.code ? (
                <Text className="text-xs text-muted-foreground">Mã: {restaurant.code}</Text>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </View>
  );
}

export function SearchIngredientList({ data }: SearchIngredientListProps) {
  if (!data.length) {
    return (
      <Blank
        icon={Package}
        title="Không có nguyên liệu"
        description="Thử tìm kiếm với từ khoá khác."
        className="py-10"
      />
    );
  }

  return (
    <View className="gap-4">
      {data.map((ingredient, index) => {
        const id = toStringValue(ingredient.id) || `ingredient-${index}`;
        const name = ingredient.name || 'Nguyên liệu';
        const unit = ingredient.unit || '-';
        const description = ingredient.description || 'Chưa có mô tả';
        const organizationName = ingredient.organization?.name || 'Tổ chức chưa xác định';
        const unitCost = formatCurrency({ value: ingredient.unitCost ?? 0, currency: 'VND' });

        return (
          <Card key={id}>
            <CardHeader>
              <View className="flex-row items-start justify-between">
                <View className="mr-3 flex-1">
                  <CardTitle className="text-base">{name}</CardTitle>
                  <CardDescription className="mt-1">{organizationName}</CardDescription>
                </View>
                <Badge variant={ingredient.isActive === false ? 'secondary' : 'default'}>
                  <Text className="text-xs">{ingredient.isActive === false ? 'Tạm ngưng' : 'Đang dùng'}</Text>
                </Badge>
              </View>
            </CardHeader>
            <CardContent className="gap-2">
              <Text className="text-sm text-foreground">{description}</Text>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted-foreground">Đơn vị: {unit}</Text>
                <Text className="text-sm font-semibold text-primary">{unitCost}</Text>
              </View>
              {ingredient.sku ? (
                <Text className="text-xs text-muted-foreground">SKU: {ingredient.sku}</Text>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </View>
  );
}