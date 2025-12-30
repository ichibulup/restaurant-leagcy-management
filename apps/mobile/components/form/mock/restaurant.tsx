import React, { useMemo, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { Indicator } from '@/components/layout/indicator';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import { useAuthContext } from '@/hooks/use-auth-context';
import {
  useCreateReservationMutation,
  useGetAllRestaurantsQuery,
  useUpdateReservationMutation,
} from '@/state/api';
import {
  CreateReservationSchema,
  CreateTableSchema,
  UpdateReservationSchema,
  UpdateTableSchema,
} from '@/schemas/restaurant';
import type { Reservation, Table } from '@/constants/interfaces';
import { Calendar } from 'lucide-react-native';
import { getArrayData, getRecordValue } from '@/lib/utils/formatters';

export interface ReservationFormProps {
  mode?: 'create' | 'update';
  restaurantId?: string;
  initialValues?: Partial<Reservation>;
  onSuccess?: (data: Reservation) => void;
  onCancel?: () => void;
  submitText?: string;
  isLoading?: boolean;
}

export interface TableFormProps {
  mode?: 'create' | 'update';
  restaurantId?: string;
  initialValues?: Partial<Table>;
  onSuccess?: (data: Table) => void;
  onCancel?: () => void;
  submitText?: string;
  isLoading?: boolean;
}

const timeSlots = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30',
  '20:00', '20:30', '21:00', '21:30',
];

const formatTimeFromDate = (value?: Date | string | null) => {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

export function ReservationForm({
  mode = 'create',
  restaurantId: propRestaurantId,
  initialValues,
  onSuccess,
  onCancel,
  submitText,
  isLoading = false,
}: ReservationFormProps) {
  const { user } = useAuthContext();

  const { data: restaurantsData, isLoading: isLoadingRestaurants } = useGetAllRestaurantsQuery();
  const restaurants = useMemo(
    () => getArrayData<Record<string, unknown>>(restaurantsData),
    [restaurantsData]
  );

  const [createReservation, { isLoading: isCreatingReservation }] = useCreateReservationMutation();
  const [updateReservation, { isLoading: isUpdatingReservation }] = useUpdateReservationMutation();
  const alertDialog = useAlertDialog();

  const [selectedTime, setSelectedTime] = useState(
    formatTimeFromDate(initialValues?.reservationDate)
  );
  const [showDatePicker, setShowDatePicker] = useState(false);

  type CreateReservationFormValues = z.infer<typeof CreateReservationSchema>;
  type UpdateReservationFormValues = z.infer<typeof UpdateReservationSchema>;
  type ReservationFormValues = CreateReservationFormValues | UpdateReservationFormValues;

  const schema = mode === 'create' ? CreateReservationSchema : UpdateReservationSchema;
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ReservationFormValues>({
    resolver: zodResolver(schema as z.ZodTypeAny),
    defaultValues: (mode === 'create'
      ? {
          restaurantId: propRestaurantId || initialValues?.restaurantId || '',
          tableId: initialValues?.tableId ?? undefined,
          customerId: initialValues?.customerId ?? undefined,
          customerName:
            initialValues?.customerName ||
            user?.user_metadata?.full_name ||
            user?.user_metadata?.name ||
            (user?.user_metadata?.first_name && user?.user_metadata?.last_name
              ? `${user.user_metadata.first_name} ${user.user_metadata.last_name}`
              : '') ||
            '',
          customerPhone: initialValues?.customerPhone || '',
          customerEmail: initialValues?.customerEmail || undefined,
          partySize: initialValues?.partySize || 2,
          reservationDate: initialValues?.reservationDate
            ? new Date(initialValues.reservationDate)
            : undefined,
          durationHours: initialValues?.durationHours
            ? Number(initialValues.durationHours as unknown)
            : 2,
          specialRequests: initialValues?.specialRequests || '',
          notes: initialValues?.notes || '',
        }
      : {
          tableId: initialValues?.tableId ?? undefined,
          customerId: initialValues?.customerId ?? undefined,
          customerName: initialValues?.customerName || '',
          customerPhone: initialValues?.customerPhone || '',
          customerEmail: initialValues?.customerEmail || undefined,
          partySize: initialValues?.partySize || 2,
          reservationDate: initialValues?.reservationDate
            ? new Date(initialValues.reservationDate)
            : undefined,
          durationHours: initialValues?.durationHours
            ? Number(initialValues.durationHours as unknown)
            : 2,
          specialRequests: initialValues?.specialRequests || '',
          notes: initialValues?.notes || '',
        }) as ReservationFormValues,
    mode: 'onBlur',
  });

  const reservationDate = watch('reservationDate');
  const isSubmitting = isLoading || isCreatingReservation || isUpdatingReservation;
  const restaurantError =
    mode === 'create'
      ? (errors as Partial<Record<string, { message?: string }>>).restaurantId?.message
      : undefined;

  const handleDateChange = (_event: unknown, date?: Date) => {
    setShowDatePicker(false);
    if (date) {
      setValue('reservationDate', date as ReservationFormValues['reservationDate'], {
        shouldValidate: true,
      });
    }
  };

  const onSubmit = async (data: ReservationFormValues) => {
    try {
      const isCreateMode = mode === 'create';
      const createData = data as CreateReservationFormValues;

      if (isCreateMode && !propRestaurantId && !createData.restaurantId) {
        alertDialog.showAlert({
          title: 'Thiếu thông tin',
          description: 'Vui lòng chọn nhà hàng',
        });
        return;
      }

      if (!reservationDate) {
        alertDialog.showAlert({
          title: 'Thiếu thông tin',
          description: 'Vui lòng chọn ngày đặt bàn',
        });
        return;
      }

      if (!selectedTime) {
        alertDialog.showAlert({
          title: 'Thiếu thông tin',
          description: 'Vui lòng chọn giờ đặt bàn',
        });
        return;
      }

      const [hours, minutes] = selectedTime.split(':');
      const reservationDateTime = new Date(reservationDate);
      reservationDateTime.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);

      if (isCreateMode) {
        const reservationPayload = {
          restaurantId: propRestaurantId || createData.restaurantId,
          customerId: createData.customerId || undefined,
          customerName: createData.customerName,
          customerPhone: createData.customerPhone,
          customerEmail: createData.customerEmail || undefined,
          partySize: Number(createData.partySize),
          reservationDate: reservationDateTime.toISOString(),
          durationHours: Number(createData.durationHours),
          specialRequests: createData.specialRequests || undefined,
          notes: createData.notes || undefined,
        };

        const result = await createReservation(reservationPayload).unwrap();
        const reservation = (result as { data?: Reservation }).data ?? (result as Reservation);
        onSuccess?.(reservation);
      } else {
        if (!initialValues?.id) {
          alertDialog.showAlert({
            title: 'Lỗi',
            description: 'Thiếu ID đặt bàn để cập nhật',
          });
          return;
        }

        const updatePayload = {
          ...data,
          reservationDate: reservationDateTime.toISOString(),
        };

        const result = await updateReservation({ id: initialValues.id, ...updatePayload }).unwrap();
        const reservation = (result as { data?: Reservation }).data ?? (result as Reservation);
        onSuccess?.(reservation);
      }
    } catch (error: any) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: error?.data?.message || 'Có lỗi xảy ra khi đặt bàn',
      });
    }
  };

  const dateLabel = reservationDate
    ? new Date(reservationDate).toLocaleDateString('vi-VN', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Chọn ngày';

  return (
    <View className="gap-4">
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <Card>
        <CardHeader>
          <CardTitle>Thông tin đặt bàn</CardTitle>
          <CardDescription>Vui lòng điền đầy đủ thông tin để đặt bàn</CardDescription>
        </CardHeader>
        <CardContent className="gap-4">
          <View className="gap-1.5">
            <Label>Họ và tên *</Label>
            <Controller
              control={control}
              name="customerName"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="Nhập họ và tên"
                  value={value || ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
            {errors.customerName?.message && (
              <Text className="text-destructive text-sm">{errors.customerName.message}</Text>
            )}
          </View>

          <View className="gap-1.5">
            <Label>Số điện thoại *</Label>
            <Controller
              control={control}
              name="customerPhone"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="Nhập số điện thoại"
                  keyboardType="phone-pad"
                  value={value || ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
            {errors.customerPhone?.message && (
              <Text className="text-destructive text-sm">{errors.customerPhone.message}</Text>
            )}
          </View>

          <View className="gap-1.5">
            <Label>Email</Label>
            <Controller
              control={control}
              name="customerEmail"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="Nhập email (tùy chọn)"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={value || ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
            {errors.customerEmail?.message && (
              <Text className="text-destructive text-sm">{errors.customerEmail.message}</Text>
            )}
          </View>

          {mode === 'create' && (
            <View className="gap-1.5">
              <Label>Nhà hàng *</Label>
              <Controller
                control={control}
                name="restaurantId"
                render={({ field: { onChange, value } }) => (
                  <Select value={value} onValueChange={onChange} disabled={isLoadingRestaurants}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn nhà hàng" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {isLoadingRestaurants ? (
                          <SelectItem value="loading" label="Đang tải..." disabled />
                        ) : restaurants.length === 0 ? (
                          <SelectItem value="empty" label="Không có nhà hàng" disabled />
                        ) : (
                          restaurants.map((restaurant) => {
                            const restaurantId = getRecordValue(restaurant, 'id', 'restaurantId');
                            const restaurantName = getRecordValue(restaurant, 'name');
                            if (!restaurantId || !restaurantName) return null;
                            return (
                              <SelectItem
                                key={String(restaurantId)}
                                value={String(restaurantId)}
                                label={String(restaurantName)}
                              />
                            );
                          })
                        )}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
              {restaurantError && (
                <Text className="text-destructive text-sm">{restaurantError}</Text>
              )}
            </View>
          )}

          <View className="gap-1.5">
            <Label>Số người *</Label>
            <Controller
              control={control}
              name="partySize"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="2"
                  keyboardType="number-pad"
                  value={value ? String(value) : ''}
                  onChangeText={(text) => {
                    const parsed = parseInt(text, 10);
                    onChange(Number.isNaN(parsed) ? 0 : parsed);
                  }}
                  onBlur={onBlur}
                />
              )}
            />
            {errors.partySize?.message && (
              <Text className="text-destructive text-sm">{errors.partySize.message}</Text>
            )}
          </View>

          <View className="gap-1.5">
            <Label>Ngày đặt bàn *</Label>
            <Pressable onPress={() => setShowDatePicker(true)}>
              <View className="flex-row items-center border border-input rounded-md px-3 py-2">
                <Calendar size={16} className="text-muted-foreground mr-2" />
                <Text className={reservationDate ? '' : 'text-muted-foreground'}>{dateLabel}</Text>
              </View>
            </Pressable>
            {showDatePicker && (
              <DateTimePicker
                value={reservationDate ? new Date(reservationDate) : new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                minimumDate={new Date()}
              />
            )}
            {errors.reservationDate?.message && (
              <Text className="text-destructive text-sm">{errors.reservationDate.message}</Text>
            )}
          </View>

          <View className="gap-1.5">
            <Label>Giờ đặt bàn *</Label>
            <Select value={selectedTime} onValueChange={setSelectedTime}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn giờ" />
              </SelectTrigger>
              <SelectContent className="max-h-60">
                <SelectGroup>
                  {timeSlots.map((time) => (
                    <SelectItem key={time} value={time} label={time} />
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </View>

          <View className="gap-1.5">
            <Label>Thời gian (giờ)</Label>
            <Controller
              control={control}
              name="durationHours"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="2"
                  keyboardType="decimal-pad"
                  value={value ? String(value) : ''}
                  onChangeText={(text) => {
                    const parsed = parseFloat(text);
                    onChange(Number.isNaN(parsed) ? 0 : parsed);
                  }}
                  onBlur={onBlur}
                />
              )}
            />
            {errors.durationHours?.message && (
              <Text className="text-destructive text-sm">{errors.durationHours.message}</Text>
            )}
          </View>

          <View className="gap-1.5">
            <Label>Yêu cầu đặc biệt</Label>
            <Controller
              control={control}
              name="specialRequests"
              render={({ field: { onChange, onBlur, value } }) => (
                <Textarea
                  placeholder="VD: Cần ghế em bé, bàn gần cửa sổ..."
                  value={value || ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
            {errors.specialRequests?.message && (
              <Text className="text-destructive text-sm">{errors.specialRequests.message}</Text>
            )}
          </View>

          <View className="gap-1.5">
            <Label>Ghi chú</Label>
            <Controller
              control={control}
              name="notes"
              render={({ field: { onChange, onBlur, value } }) => (
                <Textarea
                  placeholder="Ghi chú thêm..."
                  value={value || ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
            {errors.notes?.message && (
              <Text className="text-destructive text-sm">{errors.notes.message}</Text>
            )}
          </View>

          <View className="flex-row gap-3">
            {onCancel && (
              <Button
                variant="outline"
                className="flex-1"
                onPress={onCancel}
                disabled={isSubmitting}
              >
                <Text>Hủy</Text>
              </Button>
            )}
            <Button
              className="flex-1"
              onPress={handleSubmit(onSubmit)}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Indicator size="small" color="white" inline />
              ) : (
                <Text>{submitText || 'Xác nhận đặt bàn'}</Text>
              )}
            </Button>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}

export function TableForm({
  mode = 'create',
  restaurantId,
  initialValues,
  onSuccess,
  onCancel,
  submitText,
  isLoading = false,
}: TableFormProps) {
  const schema = mode === 'create' ? CreateTableSchema : UpdateTableSchema;
  type TableFormValues = z.infer<typeof CreateTableSchema> | z.infer<typeof UpdateTableSchema>;
  const alertDialog = useAlertDialog();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<TableFormValues>({
    resolver: zodResolver(schema as z.ZodTypeAny),
    defaultValues: {
      restaurantId: restaurantId || initialValues?.restaurantId || '',
      tableNumber: initialValues?.tableNumber || '',
      capacity: initialValues?.capacity || 4,
      location: initialValues?.location || '',
      status: initialValues?.status || 'available',
      qrCode: initialValues?.qrCode || '',
    } as TableFormValues,
    mode: 'onBlur',
  });

  const onSubmit = async (data: TableFormValues) => {
    try {
      onSuccess?.(data as Table);
    } catch (error) {
      alertDialog.showAlert({
        title: 'Lỗi',
        description: 'Không thể lưu thông tin bàn',
      });
    }
  };

  return (
    <View className="gap-4">
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <Card>
        <CardHeader>
          <CardTitle>Thông tin bàn</CardTitle>
        </CardHeader>
        <CardContent className="gap-4">
          <View className="gap-1.5">
            <Label>Số bàn *</Label>
            <Controller
              control={control}
              name="tableNumber"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="VD: A01, B05"
                  value={value || ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
            {errors.tableNumber?.message && (
              <Text className="text-destructive text-sm">{errors.tableNumber.message}</Text>
            )}
          </View>

          <View className="gap-1.5">
            <Label>Sức chứa *</Label>
            <Controller
              control={control}
              name="capacity"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="4"
                  keyboardType="number-pad"
                  value={value ? String(value) : ''}
                  onChangeText={(text) => {
                    const parsed = parseInt(text, 10);
                    onChange(Number.isNaN(parsed) ? 0 : parsed);
                  }}
                  onBlur={onBlur}
                />
              )}
            />
            {errors.capacity?.message && (
              <Text className="text-destructive text-sm">{errors.capacity.message}</Text>
            )}
          </View>

          <View className="gap-1.5">
            <Label>Vị trí</Label>
            <Controller
              control={control}
              name="location"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="VD: Tầng 1, gần cửa sổ"
                  value={value || ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
            {errors.location?.message && (
              <Text className="text-destructive text-sm">{errors.location.message}</Text>
            )}
          </View>

          <View className="gap-1.5">
            <Label>Trạng thái</Label>
            <Controller
              control={control}
              name="status"
              render={({ field: { onChange, value } }) => (
                <Select value={value as string} onValueChange={onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn trạng thái" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="available" label="Có sẵn" />
                      <SelectItem value="occupied" label="Đang sử dụng" />
                      <SelectItem value="reserved" label="Đã đặt" />
                      <SelectItem value="maintenance" label="Bảo trì" />
                      <SelectItem value="outOfOrder" label="Hỏng" />
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.status?.message && (
              <Text className="text-destructive text-sm">{errors.status.message}</Text>
            )}
          </View>

          <View className="gap-1.5">
            <Label>Mã QR</Label>
            <Controller
              control={control}
              name="qrCode"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="Mã QR để quét đặt bàn"
                  value={value || ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                />
              )}
            />
            {errors.qrCode?.message && (
              <Text className="text-destructive text-sm">{errors.qrCode.message}</Text>
            )}
          </View>

          <View className="flex-row gap-3">
            {onCancel && (
              <Button
                variant="outline"
                className="flex-1"
                onPress={onCancel}
                disabled={isLoading}
              >
                <Text>Hủy</Text>
              </Button>
            )}
            <Button
              className="flex-1"
              onPress={handleSubmit(onSubmit)}
              disabled={isLoading}
            >
              <Text>{submitText || (mode === 'create' ? 'Tạo bàn' : 'Cập nhật bàn')}</Text>
            </Button>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
