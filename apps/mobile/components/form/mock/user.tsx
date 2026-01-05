import React, { useEffect } from 'react';
import { View, ScrollView } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CreateAddressSchema } from '@/schemas/user';
import { Address } from '@/constants/interfaces';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { cn } from '@/lib/utils';
import { getAddressTagOptions, getAddressTagValue } from '@/lib/utils/renderers';
import { useUser } from '@/hooks/use-user';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import { AvatarEdit } from '@/components/element/avatar';
import { Indicator } from '@/components/layout/indicator';
import { useAuthContext } from '@/hooks/use-auth-context';
import { useSyncMutation, useUpdateUserMutation } from '@/state/api';
import { supabase } from '@/lib/supabase';

const formSchema = CreateAddressSchema.omit({
  userId: true,
  latitude: true,
  longitude: true,
});

export type AddressFormValues = z.infer<typeof formSchema>;

interface AddressFormProps {
  initialValues?: Partial<Address>;
  onSubmit: (data: AddressFormValues) => void;
  submitLabel?: string;
}

const mobileUpdateProfileSchema = z.object({
  email: z.union([z.string().trim().email(), z.literal('')]).optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  username: z.string().optional(),
  avatarUrl: z.union([z.string().url(), z.literal('')]).optional(),
  phoneCode: z.string().optional(),
  phoneNumber: z.string().optional(),
  gender: z.string().optional(),
  dateOfBirth: z.string().optional(),
});
export type UserProfileFormValues = z.infer<typeof mobileUpdateProfileSchema>;

interface UserProfileFormProps {
  onSuccess?: () => void;
}

const genderOptions = [
  { label: 'Nam', value: 'male' },
  { label: 'Nữ', value: 'female' },
  { label: 'Khác', value: 'other' },
];

const toOptionalString = (value?: string | null) => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
};

const toOptionalDateString = (value?: string | null) => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString();
};

export function UserProfileForm({ onSuccess }: UserProfileFormProps) {
  const { session } = useAuthContext();
  const userId = session?.user?.id ?? null;
  const alertDialog = useAlertDialog();
  const [updateUser] = useUpdateUserMutation();
  const [syncUser] = useSyncMutation();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<UserProfileFormValues>({
    resolver: zodResolver(mobileUpdateProfileSchema),
    defaultValues: {
      email: '',
      firstName: '',
      lastName: '',
      username: '',
      avatarUrl: '',
      phoneCode: '',
      phoneNumber: '',
      gender: '',
      dateOfBirth: '',
    },
  });

  const insets = useSafeAreaInsets();
  const contentInsets = {
    top: insets.top,
    bottom: insets.bottom,
    left: insets.left,
    right: 16,
  };

  useEffect(() => {
    if (!session?.user?.id) return;
    const userMeta = session.user.user_metadata ?? {};
    reset({
      email: session.user.email || '',
      firstName: userMeta.first_name || '',
      lastName: userMeta.last_name || '',
      username: userMeta.username || '',
      avatarUrl: userMeta.avatar_url || '',
      phoneCode: userMeta.phone_code || '',
      phoneNumber: userMeta.phone_number || '',
      gender: userMeta.gender || '',
      dateOfBirth: userMeta.date_of_birth || '',
    });
  }, [reset, session?.user?.id]);

  const showError = (message: string) => {
    alertDialog.showAlert({
      title: 'Lỗi',
      description: message,
    });
  };

  const onSubmit = async (data: UserProfileFormValues) => {
    if (!userId) {
      showError('Không tìm thấy phiên đăng nhập.');
      return;
    }

    try {
      const email = toOptionalString(data.email);
      const currentEmail = session?.user?.email ?? null;

      if (email && email !== currentEmail) {
        const { error } = await supabase.auth.updateUser({ email });
        if (error) {
          showError(`Không thể cập nhật email: ${error.message}`);
          return;
        }
      }

      const firstName = toOptionalString(data.firstName);
      const lastName = toOptionalString(data.lastName);
      const fullNameValue = [firstName, lastName].filter(Boolean).join(' ').trim();

      const updatePayload = {
        username: toOptionalString(data.username),
        firstName,
        lastName,
        fullName: fullNameValue ? fullNameValue : undefined,
        phoneCode: toOptionalString(data.phoneCode),
        phoneNumber: toOptionalString(data.phoneNumber),
        gender: toOptionalString(data.gender),
        dateOfBirth: toOptionalDateString(data.dateOfBirth),
        avatarUrl: toOptionalString(data.avatarUrl),
      };

      const hasUpdates = Object.values(updatePayload).some((value) => value !== undefined);
      if (hasUpdates) {
        await updateUser({ id: userId, ...updatePayload }).unwrap();
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const sessionToSync = sessionData?.session ?? session;
      if (!sessionToSync) {
        showError('Không thể đồng bộ tài khoản. Vui lòng đăng nhập lại.');
        return;
      }

      await syncUser({ session: sessionToSync }).unwrap();

      alertDialog.showAlert({
        title: 'Thành công',
        description: 'Cập nhật thông tin thành công.',
        actions: [
          {
            label: 'OK',
            onPress: () => onSuccess?.(),
          },
        ],
      });
    } catch (error: any) {
      showError(error?.data?.message || error?.message || 'Có lỗi xảy ra, vui lòng thử lại.');
    }
  };

  return (
    <View className="flex-1">
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <ScrollView>
        <AvatarEdit outline="border-background" type="upload" />
        <View className="gap-4 p-4">
          <View className="flex-row flex-wrap -mx-2">
            <View className="w-1/2 px-2 gap-1.5">
              <Label htmlFor="firstName">Tên</Label>
              <Controller
                control={control}
                name="firstName"
                render={({ field }) => (
                  <>
                    <Input
                      id="firstName"
                      {...field}
                      placeholder="Tên"
                      autoComplete="name"
                      autoCapitalize="words"
                      returnKeyType="next"
                      submitBehavior="submit"
                    />
                    {errors.firstName && (
                      <Text className="text-sm text-destructive">{errors.firstName.message}</Text>
                    )}
                  </>
                )}
              />
            </View>
            <View className="w-1/2 px-2 gap-1.5">
              <Label htmlFor="lastName">Họ</Label>
              <Controller
                control={control}
                name="lastName"
                render={({ field }) => (
                  <>
                    <Input
                      id="lastName"
                      {...field}
                      placeholder="Họ"
                      autoComplete="name-family"
                      autoCapitalize="words"
                      returnKeyType="next"
                      submitBehavior="submit"
                    />
                    {errors.lastName && (
                      <Text className="text-sm text-destructive">{errors.lastName.message}</Text>
                    )}
                  </>
                )}
              />
            </View>
          </View>
          <View className="gap-1.5">
            <Label htmlFor="fullName">Tên người dùng</Label>
            <Controller
              control={control}
              name="username"
              render={({ field }) => (
                <Input
                  id="username"
                  {...field}
                  placeholder="Tên người dùng"
                  autoComplete="name"
                  autoCapitalize="words"
                  returnKeyType="next"
                  submitBehavior="submit"
                />
              )}
            />
          </View>
          <View className="gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Controller
              control={control}
              name="email"
              render={({ field }) => (
                <Input
                  id="email"
                  {...field}
                  placeholder="Email"
                  autoComplete="email"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  returnKeyType="next"
                  submitBehavior="submit"
                />
              )}
            />
          </View>
          <View className="flex-row flex-wrap gap-4">
            <View className="gap-1.5">
              <Label htmlFor="phoneCode">Mã quốc gia</Label>
              <Controller
                control={control}
                name="phoneCode"
                render={({ field }) => (
                  <Input
                    id="phoneCode"
                    {...field}
                    placeholder="+84"
                    autoCapitalize="none"
                    returnKeyType="next"
                    submitBehavior="submit"
                  />
                )}
              />
            </View>
            <View className="flex-1 gap-1.5">
              <Label htmlFor="phoneNumber">Số điện thoại</Label>
              <Controller
                control={control}
                name="phoneNumber"
                render={({ field }) => (
                  <>
                    <Input
                      id="phoneNumber"
                      {...field}
                      placeholder="Số điện thoại"
                      keyboardType="phone-pad"
                      autoCapitalize="none"
                      returnKeyType="next"
                      submitBehavior="submit"
                    />
                    {errors.phoneNumber && (
                      <Text className="text-sm text-destructive">{errors.phoneNumber.message}</Text>
                    )}
                  </>
                )}
              />
            </View>
          </View>
          <View className="gap-1.5">
            <Label htmlFor="gender">Giới tính</Label>
            <Controller
              control={control}
              name="gender"
              render={({ field }) => (
                <Select
                  value={
                    field.value
                      ? {
                          label:
                            genderOptions.find((option) => option.value === field.value)?.label ||
                            '',
                          value: field.value,
                        }
                      : undefined
                  }
                  onValueChange={(val) => field.onChange(val?.value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Chọn giới tính" />
                  </SelectTrigger>
                  <SelectContent insets={{ ...contentInsets, left: 16, right: 16 }} className="w-full">
                    <SelectGroup>
                      <SelectLabel>Chọn</SelectLabel>
                      {genderOptions.map((option) => (
                        <SelectItem key={option.value} label={option.label} value={option.value} />
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            />
          </View>
          <View className="gap-1.5">
            <Label htmlFor="dateOfBirth">Ngày sinh</Label>
            <Controller
              control={control}
              name="dateOfBirth"
              render={({ field }) => (
                <>
                  <Input
                    id="dateOfBirth"
                    {...field}
                    placeholder="YYYY-MM-DD"
                    autoComplete="birthdate-full"
                    autoCapitalize="none"
                    returnKeyType="next"
                    submitBehavior="submit"
                  />
                  {errors.dateOfBirth && (
                    <Text className="text-sm text-destructive">{errors.dateOfBirth.message}</Text>
                  )}
                </>
              )}
            />
          </View>
        </View>
      </ScrollView>
      <SafeAreaView edges={['bottom']} className="border-t border-border bg-background p-4 pb-0">
        <View className="flex-row items-center justify-between gap-4">
          <Button className="w-full" disabled={isSubmitting} onPress={handleSubmit(onSubmit)}>
            {isSubmitting ? (
              <Indicator size="small" color="white" inline />
            ) : (
              <Text>Lưu thay đổi</Text>
            )}
          </Button>
        </View>
      </SafeAreaView>
    </View>
  );
}

export function AddressForm({ initialValues, onSubmit, submitLabel = 'Lưu địa chỉ' }: AddressFormProps) {
  const { user } = useUser();
  const addressTagOptions = getAddressTagOptions();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      tag: getAddressTagValue(initialValues?.tag) ?? 'home',
      recipientName: initialValues?.recipientName || user?.fullName || '',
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
      <ScrollView className="p-4" contentContainerClassName="gap-4">
        <View className="gap-1.5">
          <Label htmlFor="tag" nativeID="tagLabel">Nhãn địa chỉ</Label>
          <Controller
            control={control}
            name="tag"
            render={({ field: { onChange, value } }) => {
              const normalizedValue = getAddressTagValue(value);
              const selectedOption = normalizedValue
                ? addressTagOptions.find((option) => option.value === normalizedValue)
                : undefined;

              return (
                <Select value={selectedOption} onValueChange={(option) => onChange(option?.value)}>
                  <SelectTrigger
                    className={cn(
                      selectedOption?.value ? 'border-primary bg-primary/5' : 'border-border',
                      'w-full'
                    )}>
                    <SelectValue placeholder="Chọn nhãn" />
                  </SelectTrigger>
                  <SelectContent className="w-full">
                    <SelectGroup>
                      {addressTagOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value} label={option.label} />
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              );
            }}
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
          <View className="gap-1.5">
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
                  editable={false}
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

      <SafeAreaView edges={['bottom']} className="border-t border-border bg-background p-4 pb-0">
        <View className="flex-row items-center justify-between gap-4">
          <Button onPress={handleSubmit(onSubmit)} className="w-full" disabled={isSubmitting}>
            <Text>{isSubmitting ? 'Đang lưu...' : submitLabel}</Text>
          </Button>
        </View>
      </SafeAreaView>
    </View>
  );
}
