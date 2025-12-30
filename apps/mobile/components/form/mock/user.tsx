import React from 'react';
import { View, ScrollView } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Switch } from '@/components/ui/switch';
import { CreateAddressSchema } from '@/schemas/user';
import { Address } from '@/constants/interfaces';

const formSchema = CreateAddressSchema.omit({
  userId: true,
  lat: true,
  lng: true,
});

export type AddressFormValues = z.infer<typeof formSchema>;

interface AddressFormProps {
  initialValues?: Partial<Address>;
  onSubmit: (data: AddressFormValues) => void;
  submitLabel?: string;
}

export function AddressForm({ initialValues, onSubmit, submitLabel = 'Lưu địa chỉ' }: AddressFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      tag: initialValues?.tag || 'nha-rieng',
      recipientName: initialValues?.recipientName || '',
      recipientPhone: initialValues?.recipientPhone || '',
      streetAddress: initialValues?.streetAddress || '',
      ward: initialValues?.ward || '',
      district: initialValues?.district || '',
      city: initialValues?.city || '',
      country: initialValues?.country || 'Việt Nam',
      note: initialValues?.note || '',
      isDefault: initialValues?.isDefault || false,
    },
  });

  return (
    <View className="flex-1">
      <ScrollView className="flex-1 p-4" contentContainerClassName="gap-4">
        <View className="gap-1.5">
          <Label htmlFor="tag" nativeID="tagLabel">Nhãn (ví dụ: nha-rieng, cong-ty)</Label>
          <Controller
            control={control}
            name="tag"
            render={({ field: { onChange, value } }) => (
              <Input
                id="tag"
                aria-labelledby="tagLabel"
                value={value || ''}
                onChangeText={onChange}
                placeholder="nha-rieng"
              />
            )}
          />
          {errors.tag && <Text className="text-destructive text-sm">{errors.tag.message}</Text>}
        </View>

        <View className="flex-row gap-4">
          <View className="flex-1 gap-1.5">
            <Label htmlFor="recipientName" nativeID="recipientNameLabel">Tên người nhận</Label>
            <Controller
              control={control}
              name="recipientName"
              render={({ field: { onChange, value } }) => (
                <Input
                  id="recipientName"
                  aria-labelledby="recipientNameLabel"
                  value={value}
                  onChangeText={onChange}
                  placeholder="Nguyễn Văn A"
                />
              )}
            />
            {errors.recipientName && <Text className="text-destructive text-sm">{errors.recipientName.message}</Text>}
          </View>
          <View className="flex-1 gap-1.5">
            <Label htmlFor="recipientPhone" nativeID="recipientPhoneLabel">Số điện thoại</Label>
            <Controller
              control={control}
              name="recipientPhone"
              render={({ field: { onChange, value } }) => (
                <Input
                  id="recipientPhone"
                  aria-labelledby="recipientPhoneLabel"
                  value={value}
                  onChangeText={onChange}
                  placeholder="0901234567"
                  keyboardType="phone-pad"
                />
              )}
            />
            {errors.recipientPhone && <Text className="text-destructive text-sm">{errors.recipientPhone.message}</Text>}
          </View>
        </View>

        <View className="gap-1.5">
          <Label htmlFor="streetAddress" nativeID="streetAddressLabel">Địa chỉ chi tiết</Label>
          <Controller
            control={control}
            name="streetAddress"
            render={({ field: { onChange, value } }) => (
              <Input
                id="streetAddress"
                aria-labelledby="streetAddressLabel"
                value={value}
                onChangeText={onChange}
                placeholder="Số 1, Đường ABC"
              />
            )}
          />
          {errors.streetAddress && <Text className="text-destructive text-sm">{errors.streetAddress.message}</Text>}
        </View>

        <View className="flex-row gap-4">
          <View className="flex-1 gap-1.5">
            <Label htmlFor="ward" nativeID="wardLabel">Phường/Xã</Label>
            <Controller
              control={control}
              name="ward"
              render={({ field: { onChange, value } }) => (
                <Input
                  id="ward"
                  aria-labelledby="wardLabel"
                  value={value || ''}
                  onChangeText={onChange}
                  placeholder="Phường X"
                />
              )}
            />
            {errors.ward && <Text className="text-destructive text-sm">{errors.ward.message}</Text>}
          </View>
          <View className="flex-1 gap-1.5">
            <Label htmlFor="district" nativeID="districtLabel">Quận/Huyện</Label>
            <Controller
              control={control}
              name="district"
              render={({ field: { onChange, value } }) => (
                <Input
                  id="district"
                  aria-labelledby="districtLabel"
                  value={value}
                  onChangeText={onChange}
                  placeholder="Quận Y"
                />
              )}
            />
            {errors.district && <Text className="text-destructive text-sm">{errors.district.message}</Text>}
          </View>
        </View>

        <View className="flex-row gap-4">
          <View className="flex-1 gap-1.5">
            <Label htmlFor="city" nativeID="cityLabel">Tỉnh/Thành phố</Label>
            <Controller
              control={control}
              name="city"
              render={({ field: { onChange, value } }) => (
                <Input
                  id="city"
                  aria-labelledby="cityLabel"
                  value={value}
                  onChangeText={onChange}
                  placeholder="Hà Nội"
                />
              )}
            />
            {errors.city && <Text className="text-destructive text-sm">{errors.city.message}</Text>}
          </View>
          <View className="flex-1 gap-1.5">
            <Label htmlFor="country" nativeID="countryLabel">Quốc gia</Label>
            <Controller
              control={control}
              name="country"
              render={({ field: { onChange, value } }) => (
                <Input
                  id="country"
                  aria-labelledby="countryLabel"
                  value={value}
                  onChangeText={onChange}
                  placeholder="Việt Nam"
                />
              )}
            />
            {errors.country && <Text className="text-destructive text-sm">{errors.country.message}</Text>}
          </View>
        </View>

        <View className="gap-1.5">
          <Label htmlFor="note" nativeID="noteLabel">Ghi chú</Label>
          <Controller
            control={control}
            name="note"
            render={({ field: { onChange, value } }) => (
              <Input
                id="note"
                aria-labelledby="noteLabel"
                value={value || ''}
                onChangeText={onChange}
                placeholder="Ghi chú thêm (tùy chọn)"
              />
            )}
          />
          {errors.note && <Text className="text-destructive text-sm">{errors.note.message}</Text>}
        </View>

        <View className="flex-row items-center justify-between py-2">
          <Label htmlFor="isDefault" nativeID="isDefaultLabel">Đặt làm địa chỉ mặc định</Label>
          <Controller
            control={control}
            name="isDefault"
            render={({ field: { onChange, value } }) => (
              <Switch
                nativeID="isDefault"
                aria-labelledby="isDefaultLabel"
                checked={value ?? false}
                onCheckedChange={onChange}
              />
            )}
          />
        </View>
      </ScrollView>
      
      <View className="p-4 pb-8 border-t border-border bg-background">
        <Button onPress={handleSubmit(onSubmit)} className="w-full" disabled={isSubmitting}>
          <Text>{isSubmitting ? 'Đang lưu...' : submitLabel}</Text>
        </Button>
      </View>
    </View>
  );
}
