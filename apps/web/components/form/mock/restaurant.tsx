import {
  useCheckAvailabilityMutation,
  useCreateReservationMutation,
  useGetAllTablesQuery,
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
import { CalendarIcon, MapPin, Users } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Reservation, Table } from "@/constants/interfaces";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";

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
  restaurantId,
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
  const { data: tablesData, isLoading: isLoadingTables } = useGetAllTablesQuery();
  const [createReservation, { isLoading: isCreatingReservation }] = useCreateReservationMutation();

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

  const schema = mode === "create" ? CreateReservationSchema : UpdateReservationSchema;
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      tableId: initialValues?.tableId || "",
      customerId: "f594a593-3cad-4429-b595-7731c0f75ca8", // initialValues?.customerId ||
      customerName: initialValues?.customerName || user?.fullName || (user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : "") || "",
      customerPhone: initialValues?.customerPhone || "",
      customerEmail: initialValues?.customerEmail || user?.primaryEmailAddress?.emailAddress || "",
      partySize: initialValues?.partySize || 2,
      // reservationDate: initialValues?.reservationDate ? new Date(initialValues.reservationDate) : undefined, // Remove this - will be set in onSubmit
      durationHours: initialValues?.durationHours ? Number(initialValues.durationHours as any) : 2,
      specialRequests: initialValues?.specialRequests || "",
      notes: initialValues?.notes || "",
    },
    mode: "onBlur"
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    try {
      // Check availability first if we have date, time, and table
      if (selectedDate && selectedTime && selectedTable && !isTableAvailable) {
        console.error("Table is not available for the selected time");
        return;
      }

      // Combine date and time into a single Date object
      let reservationDateTime: Date | undefined;
      if (selectedDate && selectedTime) {
        // Create date string in YYYY-MM-DD format
        const dateStr = selectedDate.toISOString().split('T')[0];
        // Combine date and time: "2025-10-02T08:00:00"
        const dateTimeStr = `${dateStr}T${selectedTime}:00`;
        reservationDateTime = new Date(dateTimeStr);
        console.log('Combined date and time:', { dateStr, selectedTime, dateTimeStr, reservationDateTime });
      }

      // Prepare data for submission
      const reservationData = {
        ...data,
        tableId: selectedTable || undefined,
        reservationDate: reservationDateTime,
        // customerId: data.customerId || undefined,
      };

      console.log("Submitting reservation:", reservationData);

      // Use RTK Query mutation
      const result = await createReservation(reservationData).unwrap();

      if (onSuccess) {
        onSuccess(result);
      }
    } catch (error) {
      console.error("Error submitting reservation:", error);
      // Error handling will be done by RTK Query toast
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

            {/*<FormField*/}
            {/*  control={form.control}*/}
            {/*  name="customerEmail"*/}
            {/*  render={({ field }) => (*/}
            {/*    <FormItem>*/}
            {/*      <FormLabel>Email khách hàng</FormLabel>*/}
            {/*      <FormControl>*/}
            {/*        <Input*/}
            {/*          {...field}*/}
            {/*          value={field.value || ""}*/}
            {/*          placeholder="Email khách hàng"*/}
            {/*        />*/}
            {/*      </FormControl>*/}
            {/*      <FormMessage />*/}
            {/*    </FormItem>*/}
            {/*  )}*/}
            {/*/>*/}

            {/* Thông tin khách hàng từ Clerk */}
            {/*<FormField*/}
            {/*  control={form.control}*/}
            {/*  name="customerName"*/}
            {/*  render={({ field }) => (*/}
            {/*    <FormItem>*/}
            {/*      <FormLabel>Tên khách hàng</FormLabel>*/}
            {/*      <FormControl>*/}
            {/*        <Input*/}
            {/*          {...field}*/}
            {/*          value={field.value || ""}*/}
            {/*          placeholder="Tên khách hàng"*/}
            {/*        />*/}
            {/*      </FormControl>*/}
            {/*      <FormMessage />*/}
            {/*    </FormItem>*/}
            {/*  )}*/}
            {/*/>*/}

            {/* Ngày và giờ */}
            <div className="grid md:grid-cols-5 gap-4">
              <div className="col-span-2 space-y-2">

                {/*<Label>Ngày đặt bàn *</Label>*/}
                {/*<Popover>*/}
                {/*  <PopoverTrigger asChild>*/}
                {/*    <Button variant="outline" className="w-full justify-start">*/}
                {/*      <CalendarIcon className="mr-2 h-4 w-4" />*/}
                {/*      {selectedDate ? (*/}
                {/*        format(selectedDate, "dd/MM/yyyy", { locale: vi })*/}
                {/*      ) : (*/}
                {/*        "Chọn ngày"*/}
                {/*      )}*/}
                {/*    </Button>*/}
                {/*  </PopoverTrigger>*/}
                {/*  <PopoverContent className="w-auto p-0">*/}
                {/*    <Calendar*/}
                {/*      mode="single"*/}
                {/*      selected={selectedDate}*/}
                {/*      onSelect={(date) => {*/}
                {/*        setSelectedDate(date);*/}
                {/*        if (date) {*/}
                {/*          form.setValue("reservationDate", date);*/}
                {/*        }*/}
                {/*      }}*/}
                {/*      disabled={(date) => date < new Date()}*/}
                {/*      initialFocus*/}
                {/*    />*/}
                {/*  </PopoverContent>*/}
                {/*</Popover>*/}

                <FormField
                  control={form.control}
                  name="reservationDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Ngày đặt bàn</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          value={selectedDate ? selectedDate.toISOString().split('T')[0] : ""}
                          onChange={(e) => {
                            const dateString = e.target.value;
                            const date = dateString ? new Date(dateString) : undefined;
                            console.log('Date input change:', { dateString, date });
                            setSelectedDate(date);
                            form.setValue("reservationDate", date, { shouldValidate: true });
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-1 space-y-2">
                <Label>Giờ đặt bàn *</Label>
                <Select value={selectedTime} onValueChange={setSelectedTime} required>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Chọn giờ" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {timeSlots.map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="col-span-1 space-y-2">
                <Label>Số người *</Label>
                <Select value={guestCount} onValueChange={(value) => {
                  setGuestCount(value);
                  form.setValue("partySize", parseInt(value));
                }} required>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Chọn số người" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20].map((num) => (
                      <SelectItem key={num} value={num.toString()}>
                        {num} người
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="col-span-1 space-y-2">
                <Label>Tầng *</Label>
                <Select value={selectedLocation} onValueChange={setSelectedLocation} required>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Chọn vị trí" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {["Tầng 1 - Khu chính", "Tầng 1 - Khu gia đình", "Tầng 2 - Khu riêng tư", "Tầng 2 - Khu VIP", "Tầng 3 - Khu ngoài trời"].map((floor) => (
                      <SelectItem key={floor} value={floor}>
                        {floor}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Chọn bàn */}
            {guestCount && selectedLocation && (
              <div className="space-y-4">
                <Label>Chọn bàn (tùy chọn)</Label>
                {isLoadingTables ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                    <span className="ml-2">Đang tải danh sách bàn...</span>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {tablesData?.filter((table) =>
                      table.location === selectedLocation &&
                      (table.capacity ?? 0) >= parseInt(guestCount)
                    ).map((table) => (
                      <Card
                        key={table.id}
                        className={`cursor-pointer transition-colors ${selectedTable === table.id ? 'ring-2 ring-orange-500' : ''
                        }`}
                          onClick={() => {
                          setSelectedTable(selectedTable === table.id ? "" : table.id);
                          form.setValue("tableId", selectedTable === table.id ? "" : table.id);
                        }}
                      >
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium">Bàn {table.table_number}</h4>
                            <Badge variant="outline">
                              <Users className="h-3 w-3 mr-1" />
                              {table.capacity}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            <MapPin className="h-3 w-3 inline mr-1" />
                            {table.location || "Vị trí chưa xác định"}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            <Badge variant="secondary" className="text-xs">
                              Sức chứa: {table.capacity} người
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {table.status === 'available' ? 'Có sẵn' : 'Đang sử dụng'}
                            </Badge>
                            {selectedDate && selectedTime && selectedTable === table.id && (
                              <Badge
                                variant={isTableAvailable ? "default" : "destructive"}
                                className="text-xs"
                              >
                                {isLoadingTables ? 'Đang kiểm tra...' :
                                  isTableAvailable ? 'Có thể đặt' : 'Không khả dụng'}
                              </Badge>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {tablesData?.filter((table) =>
                  table.location === selectedLocation &&
                  (table.capacity ?? 0) >= parseInt(guestCount)
                ).length === 0 && !isLoadingTables && (
                  <p className="text-center text-muted-foreground py-4">
                    Không có bàn nào ở vị trí &quot;{selectedLocation}&quot; phù hợp với {guestCount} người
                  </p>
                )}
              </div>
            )}

            {/* Yêu cầu đặc biệt */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Yêu cầu đặc biệt</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Ví dụ: Sinh nhật, kỷ niệm, dị ứng thực phẩm..."
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={isLoading}
              onClick={() => console.log('Form values:', form.getValues())}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Đang xử lý...
                </>
              ) : (
                "Xác nhận đặt bàn"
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
