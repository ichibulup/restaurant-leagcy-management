import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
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
  type Option,
} from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { Indicator } from '@/components/layout/indicator';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  useCreateReservationMutation,
  useGetAllRestaurantsQuery,
  useGetMyReservationsQuery,
  useUpdateReservationMutation,
} from '@/state/api';
import {
  CreateReservationSchema,
  CreateTableSchema,
  UpdateReservationSchema,
  UpdateTableSchema,
} from '@/schemas/restaurant';
import  { OrderType, Reservation, Table } from '@/constants/interfaces';
import { getArrayData, getRecordValue } from '@/lib/utils/formatters';
import { useUser } from '@/hooks/use-user';
import { SafeAreaView } from 'react-native-safe-area-context';

export interface ReservationFormProps {
  mode?: 'create' | 'update';
  restaurantId?: string;
  initialValues?: Partial<Reservation>;
  onSuccess?: (data: Reservation) => void;
  onCancel?: () => void;
  submitText?: string;
  isLoading?: boolean;
  minHoursAhead?: number;
  maxDaysAhead?: number;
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

const TABLE_STATUS_OPTIONS: Option[] = [
  { value: 'available', label: 'Có sẵn' },
  { value: 'occupied', label: 'Đang sử dụng' },
  { value: 'reserved', label: 'Đã đặt' },
  { value: 'maintenance', label: 'Bảo trì' },
  { value: 'outOfOrder', label: 'Hỏng' },
];

const formatTimeFromDate = (value?: Date | string | null) => {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

const clampDateTime = (value: Date, min: Date, max: Date) => {
  if (value < min) return min;
  if (value > max) return max;
  return value;
};

export function ReservationForm({
  mode = 'create',
  restaurantId: propRestaurantId,
  initialValues,
  onSuccess,
  onCancel,
  submitText,
  isLoading = false,
  minHoursAhead = 0,
  maxDaysAhead = 0,
}: ReservationFormProps) {
  const { user } = useUser();
  const { data: restaurantsData, isLoading: isLoadingRestaurants } = useGetAllRestaurantsQuery({});
  const restaurants = useMemo(
    () => getArrayData<Record<string, unknown>>(restaurantsData),
    [restaurantsData]
  );
  const restaurantOptions = useMemo<Option[]>(
    () =>
      restaurants.reduce<Option[]>((acc, restaurant) => {
        const restaurantId = getRecordValue(restaurant, 'id', 'restaurantId');
        const restaurantName = getRecordValue(restaurant, 'name');
        if (!restaurantId || !restaurantName) return acc;
        acc.push({ value: String(restaurantId), label: String(restaurantName) });
        return acc;
      }, []),
    [restaurants]
  );

  const [createReservation, { isLoading: isCreatingReservation }] = useCreateReservationMutation();
  const [updateReservation, { isLoading: isUpdatingReservation }] = useUpdateReservationMutation();
  const alertDialog = useAlertDialog();

  const [selectedTime, setSelectedTime] = useState(
    formatTimeFromDate(initialValues?.reservationDate)
  );
  const [dateDialogOpen, setDateDialogOpen] = useState(false);
  const [timeDialogOpen, setTimeDialogOpen] = useState(false);
  const [pendingDate, setPendingDate] = useState<Date | null>(null);
  const [pendingTime, setPendingTime] = useState<Date | null>(null);
  const now = new Date();
  const minDateTime =
    minHoursAhead > 0 ? new Date(now.getTime() + minHoursAhead * 60 * 60 * 1000) : null;
  const maxDateTime =
    maxDaysAhead > 0 ? new Date(now.getTime() + maxDaysAhead * 24 * 60 * 60 * 1000) : null;
  const resolvedRestaurantId = propRestaurantId || initialValues?.restaurantId;
  const resolvedTableId = initialValues?.tableId || "ff06b1f3-52f0-4635-90b1-c082529919e4";
  const defaultCustomerName = initialValues?.customerName || user?.fullName || '';
  const defaultCustomerPhone = initialValues?.customerPhone || user?.phoneNumber || '';
  const defaultCustomerEmail = initialValues?.customerEmail || user?.email || undefined;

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
    resolver: zodResolver(schema as any),
    defaultValues: (mode === 'create'
      ? {
          restaurantId: resolvedRestaurantId,
          tableId: resolvedTableId,
          customerId: initialValues?.customerId ?? user?.id,
          customerName: defaultCustomerName,
          customerPhone: defaultCustomerPhone,
          customerEmail: defaultCustomerEmail,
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
          customerId: initialValues?.customerId ?? user?.id,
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
  const watchedRestaurantId = watch('restaurantId');
  const selectedRestaurantId =
    typeof watchedRestaurantId === 'string' ? watchedRestaurantId : undefined;
  const isSubmitting = isLoading || isCreatingReservation || isUpdatingReservation;
  const restaurantError =
    mode === 'create'
      ? (errors as Partial<Record<string, { message?: string }>>).restaurantId?.message
      : undefined;

  const handleDateChange = (_event: DateTimePickerEvent, date?: Date) => {
    if (date) {
      setPendingDate(date);
    }
  };

  const confirmDate = () => {
    if (pendingDate) {
      setValue('reservationDate', pendingDate as ReservationFormValues['reservationDate'], {
        shouldValidate: true,
      });
    }
    setDateDialogOpen(false);
    setPendingDate(null);
  };

  const cancelDate = () => {
    setDateDialogOpen(false);
    setPendingDate(null);
  };

  const handleTimeChange = (_event: DateTimePickerEvent, date?: Date) => {
    if (date) {
      setPendingTime(date);
    }
  };

  const confirmTime = () => {
    if (pendingTime) {
      setSelectedTime(formatTimeFromDate(pendingTime));
    }
    setTimeDialogOpen(false);
    setPendingTime(null);
  };

  const cancelTime = () => {
    setTimeDialogOpen(false);
    setPendingTime(null);
  };

  const onSubmit = async (data: ReservationFormValues) => {
    try {
      const isCreateMode = mode === 'create';
      const createData = data as CreateReservationFormValues;

      const createRestaurantId =
        typeof createData.restaurantId === 'string' ? createData.restaurantId : undefined;

      const effectiveRestaurantId =
        propRestaurantId || createRestaurantId || selectedRestaurantId;

      if (isCreateMode && !effectiveRestaurantId) {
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
      const submitNow = new Date();
      const submitMinDateTime =
        minHoursAhead > 0
          ? new Date(submitNow.getTime() + minHoursAhead * 60 * 60 * 1000)
          : null;
      const submitMaxDateTime =
        maxDaysAhead > 0
          ? new Date(submitNow.getTime() + maxDaysAhead * 24 * 60 * 60 * 1000)
          : null;

      if (submitMinDateTime && reservationDateTime < submitMinDateTime) {
        alertDialog.showAlert({
          title: 'Thời gian không hợp lệ',
          description: `Vui lòng chọn thời gian trước ít nhất ${minHoursAhead} tiếng.`,
        });
        return;
      }

      if (submitMaxDateTime && reservationDateTime > submitMaxDateTime) {
        alertDialog.showAlert({
          title: 'Thời gian không hợp lệ',
          description: `Bạn chỉ có thể đặt trước tối đa ${maxDaysAhead} ngày.`,
        });
        return;
      }

      if (isCreateMode) {
        const reservationPayload = {
          restaurantId: effectiveRestaurantId,
          tableId: createData.tableId || 'ff06b1f3-52f0-4635-90b1-c082529919e4',
          customerId: createData.customerId || user?.id,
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
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Chọn ngày';
  const timeLabel = selectedTime || 'Chọn giờ';
  const { minTime, maxTime } = useMemo(() => {
    const dateValue = reservationDate ? new Date(reservationDate) : new Date();
    const minTimeValue = new Date(dateValue);
    minTimeValue.setHours(8, 0, 0, 0);
    const maxTimeValue = new Date(dateValue);
    maxTimeValue.setHours(21, 0, 0, 0);
    return { minTime: minTimeValue, maxTime: maxTimeValue };
  }, [reservationDate]);
  const timePickerValue = useMemo(() => {
    const baseDate = reservationDate ? new Date(reservationDate) : new Date();
    if (selectedTime) {
      const [hours, minutes] = selectedTime.split(':');
      baseDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
      return baseDate;
    }
    const now = new Date();
    baseDate.setHours(now.getHours(), now.getMinutes(), 0, 0);
    return clampDateTime(baseDate, minTime, maxTime);
  }, [reservationDate, selectedTime, minTime, maxTime]);

  return (
    <>
      <ScrollView className="gap-4">
        <AlertDialogModal
          isOpen={alertDialog.isOpen}
          setIsOpen={alertDialog.setIsOpen}
          alert={alertDialog.alert}
        />
        <AlertDialog
          open={dateDialogOpen}
          onOpenChange={(open) => {
            setDateDialogOpen(open);
            if (!open) setPendingDate(null);
          }}>
          <AlertDialogContent className="min-w-full">
            <AlertDialogHeader>
              <AlertDialogTitle>Chọn ngày đặt bàn</AlertDialogTitle>
            </AlertDialogHeader>
            <View className="items-center">
              <DateTimePicker
                value={pendingDate ?? (reservationDate ? new Date(reservationDate) : new Date())}
                mode="date"
                display="spinner"
                locale="vi-VN"
                onChange={handleDateChange}
                minimumDate={minDateTime ?? new Date()}
                maximumDate={maxDateTime ?? undefined}
              />
            </View>
            <AlertDialogFooter className="flex-row gap-2">
              <AlertDialogCancel className="flex-1" onPress={cancelDate}>
                <Text>Hủy</Text>
              </AlertDialogCancel>
              <AlertDialogAction className="flex-1" onPress={confirmDate}>
                <Text>Đồng ý</Text>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog
          open={timeDialogOpen}
          onOpenChange={(open) => {
            setTimeDialogOpen(open);
            if (!open) setPendingTime(null);
          }}>
          <AlertDialogContent className="min-w-full">
            <AlertDialogHeader>
              <AlertDialogTitle>Chọn giờ đặt bàn</AlertDialogTitle>
            </AlertDialogHeader>
            <View className="items-center">
              <DateTimePicker
                value={pendingTime ?? timePickerValue}
                mode="time"
                display="spinner"
                locale="vi-VN"
                onChange={handleTimeChange}
                minimumDate={minTime}
                maximumDate={maxTime}
              />
            </View>
            <AlertDialogFooter className="flex-row gap-2">
              <AlertDialogCancel className="flex-1 justify-center" onPress={cancelTime}>
                <Text>Hủy</Text>
              </AlertDialogCancel>
              <AlertDialogAction className="flex-1" onPress={confirmTime}>
                <Text>Đồng ý</Text>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <View className="gap-4 p-4">
          {/*<CardHeader>*/}
          {/*  <CardTitle>Thông tin đặt bàn</CardTitle>*/}
          {/*  <CardDescription>Vui lòng điền đầy đủ thông tin để đặt bàn</CardDescription>*/}
          {/*</CardHeader>*/}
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
              <Text className="text-sm text-destructive">{errors.customerName.message}</Text>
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
              <Text className="text-sm text-destructive">{errors.customerPhone.message}</Text>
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
              <Text className="text-sm text-destructive">{errors.customerEmail.message}</Text>
            )}
          </View>

          {mode === 'create' && (
            <View className="gap-1.5">
              <Label>Nhà hàng *</Label>
              <Controller
                control={control}
                name="restaurantId"
                render={({ field: { onChange, value } }) => (
                  <Select
                    value={
                      value
                        ? restaurantOptions.find((option) => option.value === String(value))
                        : undefined
                    }
                    onValueChange={(option) => onChange(option?.value)}
                    disabled={isLoadingRestaurants}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn nhà hàng" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {isLoadingRestaurants ? (
                          <SelectItem value="loading" label="Đang tải..." disabled />
                        ) : restaurantOptions.length === 0 ? (
                          <SelectItem value="empty" label="Không có nhà hàng" disabled />
                        ) : (
                          restaurantOptions.map((option) => (
                            <SelectItem
                              key={option.value}
                              value={option.value}
                              label={option.label}
                            />
                          ))
                        )}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
              {restaurantError && (
                <Text className="text-sm text-destructive">{restaurantError}</Text>
              )}
            </View>
          )}

          <View className="gap-1.5">
            <Label>Ngày đặt bàn *</Label>
            <Pressable
              onPress={() => {
                setPendingDate(reservationDate ? new Date(reservationDate) : new Date());
                setDateDialogOpen(true);
              }}>
              <View className="flex-row items-center rounded-md border border-input px-3 py-2">
                {/*<Calendar size={16} className="mr-2 text-muted-foreground" />*/}
                <Text className={reservationDate ? '' : 'text-muted-foreground'}>{dateLabel}</Text>
              </View>
            </Pressable>
            {errors.reservationDate?.message && (
              <Text className="text-sm text-destructive">{errors.reservationDate.message}</Text>
            )}
          </View>

          <View className="gap-1.5">
            <Label>Giờ đặt bàn *</Label>
            <Pressable
              onPress={() => {
                if (selectedTime) {
                  setPendingTime(timePickerValue);
                } else {
                  const baseDate = reservationDate ? new Date(reservationDate) : new Date();
                  const now = new Date();
                  baseDate.setHours(now.getHours(), now.getMinutes(), 0, 0);
                  setPendingTime(clampDateTime(baseDate, minTime, maxTime));
                }
                setTimeDialogOpen(true);
              }}>
              <View className="flex-row items-center rounded-md border border-input px-3 py-2">
                {/*<Clock size={16} className="mr-2 text-muted-foreground" />*/}
                <Text className={selectedTime ? '' : 'text-muted-foreground'}>{timeLabel}</Text>
              </View>
            </Pressable>
          </View>

          <View className="flex-row gap-4">
            <View className="flex-1 gap-1.5">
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
                <Text className="text-sm text-destructive">{errors.durationHours.message}</Text>
              )}
            </View>
            <View className="flex-1 gap-1.5">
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
                      onChange(Number.isNaN(parsed) ? 0 : parsed > 24 ? 24 : parsed);
                    }}
                    onBlur={onBlur}
                  />
                )}
              />
              {errors.partySize?.message && (
                <Text className="text-sm text-destructive">{errors.partySize.message}</Text>
              )}
            </View>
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
              <Text className="text-sm text-destructive">{errors.specialRequests.message}</Text>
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
              <Text className="text-sm text-destructive">{errors.notes.message}</Text>
            )}
          </View>
        </View>
      </ScrollView>
      <SafeAreaView edges={['bottom']} className="border-t border-border bg-background p-4 pb-0">
        <View className="flex-row items-center justify-between gap-4">
          {onCancel && (
            <Button variant="outline" className="flex-1" onPress={onCancel} disabled={isSubmitting}>
              <Text>Hủy</Text>
            </Button>
          )}
          <Button className="flex-1" onPress={handleSubmit(onSubmit)} disabled={isSubmitting}>
            {isSubmitting ? (
              <Indicator size="small" color="white" inline />
            ) : (
              <Text>{submitText || 'Xác nhận đặt bàn'}</Text>
            )}
          </Button>
        </View>
      </SafeAreaView>
    </>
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
    resolver: zodResolver(schema as any),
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
                <Select
                  value={
                    value
                      ? TABLE_STATUS_OPTIONS.find((option) => option.value === String(value))
                      : undefined
                  }
                  onValueChange={(option) => onChange(option?.value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn trạng thái" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {TABLE_STATUS_OPTIONS.map((option) => (
                        <SelectItem
                          key={option.value}
                          value={option.value}
                          label={option.label}
                        />
                      ))}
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
