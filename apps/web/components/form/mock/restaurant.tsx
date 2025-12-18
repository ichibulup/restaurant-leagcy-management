import {
  useCheckAvailabilityMutation,
  useCreateReservationMutation,
  useGetAllTablesQuery,
  useGetAllRestaurantsQuery,
} from "@/state/api";
import React, { useState } from "react";
import {
  CreateReservationSchema,
  CreateTableSchema,
  UpdateReservationSchema,
  UpdateTableSchema,
} from "@/schemas/restaurant";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, MapPin, Users, Clock } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Reservation, Table } from "@/constants/interfaces";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";

export interface ReservationFormProps {
  mode?: "create" | "update"
  restaurantId?: string
  initialValues?: Partial<Reservation>
  onSuccess?: (data: Reservation) => void
  onCancel?: () => void
  submitText?: string
  isLoading?: boolean
}

export interface TableFormProps {
  mode?: "create" | "update"
  restaurantId?: string
  initialValues?: Partial<Table>
  onSuccess?: (data: Table) => void
  onCancel?: () => void
  submitText?: string
  isLoading?: boolean
}

export function ReservationForm({
  mode = "create",
  restaurantId: propRestaurantId,
  initialValues,
  onSuccess,
  onCancel,
  submitText,
  isLoading = false
}: ReservationFormProps) {
  const user = {
    id: "user-123",
    firstName: "Nguyen",
    lastName: "An",
    fullName: "Nguyen An",
    primaryEmailAddress: {
      emailAddress: "nguyen.an@example.com"
    }
  }
  
  // RTK Query hooks
  const { data: restaurantsData = [], isLoading: isLoadingRestaurants } = useGetAllRestaurantsQuery();
  const { data: tablesData = [], isLoading: isLoadingTables } = useGetAllTablesQuery();
  const [createReservation, { isLoading: isCreatingReservation }] = useCreateReservationMutation();

  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>(propRestaurantId || "");
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    initialValues?.reservationDate ? new Date(initialValues.reservationDate) : undefined
  );
  const [selectedTime, setSelectedTime] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");

  // const availableTables = tablesData?.data || [];

  // Check availability when date, time, and table are selected
  const [checkAvailability] = useCheckAvailabilityMutation();
  const [availabilityResult, setAvailabilityResult] = useState<any>(null);

  // Function to check availability
  const checkTableAvailability = async () => {
    if (selectedDate && selectedTime && selectedTable) {
      try {
        const result = await checkAvailability({
          tableId: selectedTable,
          reservationDate: selectedDate.toISOString(),
          durationHours: form.watch("durationHours") || 2,
          partySize: parseInt(guestCount) || 2
        }).unwrap();
        setAvailabilityResult(result);
      } catch (error) {
        console.error("Error checking availability:", error);
        setAvailabilityResult(null);
      }
    }
  };

  const isTableAvailable = availabilityResult?.available ?? true;

  const timeSlots = [
    "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
    "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30",
    "20:00", "20:30", "21:00", "21:30"
  ];

  // Filter tables by selected restaurant
  const availableTables = selectedRestaurantId
    ? tablesData.filter((table: any) => table.restaurantId === selectedRestaurantId)
    : [];

  const schema = mode === "create" ? CreateReservationSchema : UpdateReservationSchema;
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      restaurantId: propRestaurantId || initialValues?.restaurantId || "",
      tableId: initialValues?.tableId || "",
      customerId: "f21c67ee-2c02-4283-8190-2292a8becf9f",
      customerName:
        initialValues?.customerName ||
        user?.fullName ||
        (user?.firstName && user?.lastName
          ? `${user.firstName} ${user.lastName}`
          : "") ||
        "",
      customerPhone: initialValues?.customerPhone || "",
      customerEmail:
        initialValues?.customerEmail ||
        user?.primaryEmailAddress?.emailAddress ||
        "",
      partySize: initialValues?.partySize || 2,
      reservationDate: initialValues?.reservationDate
        ? new Date(initialValues.reservationDate)
        : undefined,
      durationHours: initialValues?.durationHours
        ? Number(initialValues.durationHours as any)
        : 2,
      specialRequests: initialValues?.specialRequests || "",
      notes: initialValues?.notes || "",
    },
    mode: "onBlur",
  });

  const watchedRestaurantId = form.watch("restaurantId");

  // Update selectedRestaurantId when form value changes
  React.useEffect(() => {
    if (watchedRestaurantId) {
      setSelectedRestaurantId(watchedRestaurantId);
    }
  }, [watchedRestaurantId]);

  const onSubmit = async (data: z.infer<typeof schema>) => {
    try {
      // Validate required fields
      if (!data.reservationDate) {
        toast.error("Vui lòng chọn ngày đặt bàn");
        return;
      }

      if (!selectedTime) {
        toast.error("Vui lòng chọn giờ đặt bàn");
        return;
      }

      if (!data.tableId) {
        toast.error("Vui lòng chọn bàn");
        return;
      }

      // Combine date and time into a single Date object
      const [hours, minutes] = selectedTime.split(":");
      const reservationDateTime = new Date(data.reservationDate);
      reservationDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      // Prepare data for submission
      const reservationData = {
        restaurantId: selectedRestaurantId, // data.restaurantId || 
        tableId: data.tableId,
        customerId: data.customerId,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail || null,
        partySize: Number(data.partySize),
        reservationDate: reservationDateTime.toISOString(),
        durationHours: Number(data.durationHours),
        specialRequests: data.specialRequests || null,
        notes: data.notes || null,
      };

      console.log("Submitting reservation:", reservationData);

      // Use RTK Query mutation
      const result = await createReservation(reservationData).unwrap();
      
      toast.success("Đặt bàn thành công!");

      if (onSuccess) {
        onSuccess(result);
      }
    } catch (error: any) {
      console.error("Error submitting reservation:", error);
      toast.error(error?.data?.message || "Có lỗi xảy ra khi đặt bàn");
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/*<div className="flex justify-end gap-4 mb-6">*/}
        {/*  <Button*/}
        {/*    type="button"*/}
        {/*    variant="outline"*/}
        {/*    onClick={onCancel}*/}
        {/*    disabled={isLoading}*/}
        {/*  >*/}
        {/*    Hủy*/}
        {/*  </Button>*/}
        {/*  <Button*/}
        {/*    type="submit"*/}
        {/*    disabled={isLoading || isCreatingReservation || (selectedTable && !isTableAvailable)}*/}
        {/*    className="min-w-[120px]"*/}
        {/*  >*/}
        {/*    {isLoading || isCreatingReservation ? (*/}
        {/*      <>*/}
        {/*        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>*/}
        {/*        Đang xử lý...*/}
        {/*      </>*/}
        {/*    ) : (*/}
        {/*      submitText || (mode === "create" ? "Tạo đặt bàn" : "Cập nhật đặt bàn")*/}
        {/*    )}*/}
        {/*  </Button>*/}
        {/*</div>*/}

        <Card>
          <CardHeader>
            <CardTitle>Thông tin đặt bàn</CardTitle>
            <CardDescription>
              Vui lòng điền đầy đủ thông tin để đặt bàn
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">

            {/* Thông tin khách hàng */}
            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="customerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Họ và tên *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nhập họ và tên"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="customerPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Số điện thoại *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nhập số điện thoại"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="customerEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Nhập email (tùy chọn)"
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Chọn bàn */}
            <div className="grid grid-cols-8 gap-4">
              <div className="col-span-4">
                {/* Chọn nhà hàng */}
                <FormField
                  control={form.control}
                  name="restaurantId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nhà hàng *</FormLabel>
                      <Select 
                        onValueChange={(value) => {
                          field.onChange(value);
                          setSelectedRestaurantId(value);
                          // Reset table selection when restaurant changes
                          form.setValue("tableId", "");
                          setSelectedTable("");
                        }} 
                        value={field.value}
                        // disabled={!!propRestaurantId}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Chọn nhà hàng" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {isLoadingRestaurants ? (
                            <SelectItem value="loading" disabled>
                              Đang tải...
                            </SelectItem>
                          ) : restaurantsData.length === 0 ? (
                            <SelectItem value="empty" disabled>
                              Không có nhà hàng
                            </SelectItem>
                          ) : (
                            restaurantsData.map((restaurant: any) => (
                              <SelectItem key={restaurant.id} value={restaurant.id}>
                                <div className="flex items-center gap-2">
                                  <MapPin className="h-4 w-4" />
                                  <span>{restaurant.name}</span>
                                </div>
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="col-span-3">
                <FormField
                  control={form.control}
                  name="tableId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chọn bàn *</FormLabel>
                      <Select 
                        onValueChange={(value) => {
                          field.onChange(value);
                          setSelectedTable(value);
                        }} 
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Chọn bàn" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent align="start">
                          {!selectedRestaurantId ? (
                            <SelectItem value="no-restaurant" disabled>
                              Vui lòng chọn nhà hàng trước
                            </SelectItem>
                          ) : isLoadingTables ? (
                            <SelectItem value="loading" disabled>
                              Đang tải...
                            </SelectItem>
                          ) : availableTables.length === 0 ? (
                            <SelectItem value="empty" disabled>
                              Không có bàn
                            </SelectItem>
                          ) : (
                            availableTables.map((table: any) => (
                              <SelectItem key={table.id} value={table.id}>
                                Bàn {table.tableNumber} - {table.capacity} người ({table.status})
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="">
                <FormField
                  control={form.control}
                  name="partySize"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Số người *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          max="20"
                          {...field}
                          onChange={(e) => {
                            field.onChange(parseInt(e.target.value));
                            setGuestCount(e.target.value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Số người và thời gian */}
            {/* Ngày và giờ */}
            <div className="grid grid-cols-8 gap-4">
              <div className="col-span-4">
                <FormField
                  control={form.control}
                  name="reservationDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ngày đặt bàn *</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {field.value ? (
                                format(field.value as any, "PPP", { locale: vi })
                              ) : (
                                <span>Chọn ngày</span>
                              )}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value as Date}
                            onSelect={(date) => {
                              field.onChange(date);
                              setSelectedDate(date);
                              console.log("Selected date:", date);
                            }}
                            locale={vi}
                            disabled={(date) =>
                              date < new Date(new Date().setHours(0, 0, 0, 0))
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-3 space-y-2">
                <Label>Giờ đặt bàn *</Label>
                <Select value={selectedTime} onValueChange={setSelectedTime}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Chọn giờ" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {timeSlots.map((time) => (
                      <SelectItem key={time} value={time}>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {time}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="">
                <FormField
                  control={form.control}
                  name="durationHours"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Thời gian (giờ)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          max="8"
                          step="0.5"
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Yêu cầu đặc biệt */}
            <FormField
              control={form.control}
              name="specialRequests"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Yêu cầu đặc biệt</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="VD: Cần ghế em bé, bàn gần cửa sổ..."
                      rows={3}
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Ghi chú */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ghi chú</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Ghi chú thêm..."
                      rows={2}
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Submit button */}
            <Button
              type="submit"
              className="w-full"
              size="default"
              disabled={isLoading || isCreatingReservation}
            >
              {isLoading || isCreatingReservation ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Đang xử lý...
                </>
              ) : (
                submitText || "Xác nhận đặt bàn"
              )}
            </Button>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}

export function TableForm({
  mode = "create",
  restaurantId,
  initialValues,
  onSuccess,
  onCancel,
  submitText,
  isLoading = false
}: TableFormProps) {
  const schema = mode === "create" ? CreateTableSchema : UpdateTableSchema;
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      restaurantId: restaurantId || initialValues?.restaurantId || "",
      tableNumber: initialValues?.tableNumber || "",
      capacity: initialValues?.capacity || 4,
      location: initialValues?.location || "",
      status: initialValues?.status || "available",
      qrCode: initialValues?.qrCode || "",
    },
    mode: "onBlur"
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    try {
      console.log("Submitting table:", data);

      // Here you would call your API mutation
      // For now, just call onSuccess with the data
      if (onSuccess) {
        onSuccess(data as Table);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex justify-end gap-4 mb-6">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="min-w-[120px]"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Đang xử lý...
              </>
            ) : (
              submitText || (mode === "create" ? "Tạo bàn" : "Cập nhật bàn")
            )}
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Thông tin bàn</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="tableNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="">Số bàn *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="VD: A01, B05, 001"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="capacity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium">Sức chứa *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="4"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 4)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Vị trí</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="VD: Tầng 1, Góc phải, Bên cửa sổ"
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Mã QR</CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="qrCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Mã QR</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Mã QR để quét đặt bàn"
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormDescription>
                        Mã QR duy nhất cho bàn này (tùy chọn)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </div>

          <div className="col-span-1 flex flex-col gap-6">
            <Card>
              <CardContent>
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base">Trạng thái</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn trạng thái" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="available">Có sẵn</SelectItem>
                          <SelectItem value="occupied">Đang sử dụng</SelectItem>
                          <SelectItem value="reserved">Đã đặt</SelectItem>
                          <SelectItem value="maintenance">Bảo trì</SelectItem>
                          <SelectItem value="out_of_order">Hỏng</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </Form>
  );
}

interface DatePickerProps {
  date?: Date;
  onDateChange?: (date: Date | undefined) => void;
  placeholder?: string;
}

function DatePicker({ date, onDateChange, placeholder = "Chọn ngày" }: DatePickerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !date && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? format(date, "dd/MM/yyyy") : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="single"
          selected={date}
          onSelect={onDateChange}
          // onSelect={(selectedDate) => {
          //   // Create date in local timezone to match input[type="date"] behavior
          //   // Convert selectedDate to YYYY-MM-DD format and parse as local date
          //   const dateValue = selectedDate ? new Date(selectedDate.toISOString().split('T')[0]) : undefined;
          //   onDateChange?.(dateValue);
          // }}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}
