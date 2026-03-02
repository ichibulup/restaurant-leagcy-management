"use client";

import React, { useEffect, useState } from 'react';
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from "@/components/ui/input";
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from '@/components/ui/calendar';
import {
  CreateWarehouseSchema,
  UpdateWarehouseSchema,
  WarehouseReceiptSchema,
  WarehouseTransferSchema,
  WarehouseIssueSchema
} from "@/schemas/inventory";
import {
  CreatePurchaseOrderSchema,
  CreatePurchaseOrder,
  CreatePurchaseOrderItem,
  PurchaseOrder
} from '@/schemas/supply';
import {
  useGetSuppliersQuery,
  useGetAllInventoryItemsQuery,
  useCreatePurchaseOrderMutation,
  useGetWarehousesQuery
} from '@/state/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { CalendarIcon, Plus, Trash2 } from 'lucide-react';
import {
  WarehouseIssueStatus, WarehouseReceipt, WarehouseReceiptStatus, WarehouseTransfer, WarehouseIssue,
  WarehouseIssuePurpose, WarehouseTransferStatus, PurchaseOrderStatus
} from "@/lib/interfaces"
import { formatCurrency, formatDateTime } from '@/lib/utils/formatters';
import {
  getWarehouseIssuePurposeLabel,
  getWarehouseIssueStatusLabel,
  getWarehouseReceiptStatusLabel,
  getWarehouseTransferStatusLabel,
  getPurchaseOrderStatusLabel
} from '@/lib/utils/renderers';

const getInventoryItemUnitPrice = (items: any[], inventoryItemId?: string) => {
  if (!inventoryItemId) return 0;
  const inventoryItem = (items ?? []).find((item: any) => item?.id === inventoryItemId);
  return Number(inventoryItem?.unitCost ?? 0) || 0;
};

type SequentialStatusFlow<T extends string> = {
  draft: T
  pending: T
  approved: T
  cancelled: T
  final: T
}

const getSequentialStatusOptions = <T extends string>(
  currentStatus: T | undefined,
  flow: SequentialStatusFlow<T>,
) => {
  const status = currentStatus ?? flow.draft

  if (status === flow.draft) return [flow.draft, flow.pending]
  if (status === flow.pending) return [flow.pending, flow.approved, flow.cancelled]
  if (status === flow.approved) return [flow.approved, flow.final]
  if (status === flow.cancelled) return [flow.cancelled]
  if (status === flow.final) return [flow.final]

  return [status]
}

export interface WarehouseFormProps {
  mode?: "create" | "update"
  restaurantId?: string
  initialValues?: any
  onSuccess?: (data: any) => void
  onCancel?: () => void
  submitText?: string
  isLoading?: boolean
}

export function WarehouseForm({
  mode = "create",
  restaurantId,
  initialValues,
  onSuccess,
  onCancel,
  submitText,
  isLoading = false
}: WarehouseFormProps) {
  const schema = mode === "create" ? CreateWarehouseSchema : UpdateWarehouseSchema;

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      restaurantId: restaurantId || initialValues?.restaurantId || "4ac60dce-ce60-4df4-a950-3585cbef426f",
      name: initialValues?.name || "",
      address: initialValues?.address || "",
      contactName: initialValues?.contactName || initialValues?.contact_name || "",
      contactPhone: initialValues?.contactPhone || initialValues?.contact_phone || "",
      isActive: initialValues?.isActive ?? initialValues?.is_active ?? true,
    },
    mode: "onBlur"
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    try {
      if (onSuccess) {
        onSuccess(data);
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
              submitText || (mode === "create" ? "Tạo kho" : "Cập nhật")
            )}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="col-span-full">
            <CardHeader>
              <CardTitle>Thông tin kho hàng</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tên kho *</FormLabel>
                    <FormControl>
                      <Input placeholder="VD: Kho chính, Kho lạnh" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Địa chỉ</FormLabel>
                    <FormControl>
                      <Input placeholder="Địa chỉ kho hàng" {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="contactName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Người liên hệ</FormLabel>
                      <FormControl>
                        <Input placeholder="Tên người quản lý kho" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contactPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Số điện thoại</FormLabel>
                      <FormControl>
                        <Input placeholder="Số điện thoại liên hệ" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        Hoạt động
                      </FormLabel>
                      <p className="text-sm text-muted-foreground">
                        Kho hàng này đang hoạt động và có thể nhập/xuất hàng
                      </p>
                    </div>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        </div>
      </form>
    </Form>
  );
}

interface CreatePurchaseOrderFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  defaultRestaurantId?: string;
  defaultUserId?: string;
}

export function CreatePurchaseOrderForm({
  onSuccess,
  onCancel,
  defaultRestaurantId = '',
  defaultUserId = '',
}: {
  onSuccess?: () => void,
  onCancel?: () => void,
  defaultRestaurantId?: string,
  defaultUserId?: string,
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  // API hooks
  const { data: suppliersData = [], isLoading: loadingSuppliers } = useGetSuppliersQuery();
  const { data: inventoryItems = [], isLoading: loadingInventoryItems } = useGetAllInventoryItemsQuery();
  const { data: warehousesData = [], isLoading: loadingWarehouses } = useGetWarehousesQuery();
  const [createPurchaseOrder] = useCreatePurchaseOrderMutation();

  // React Hook Form với Zod validation
  const form = useForm({
    resolver: zodResolver(CreatePurchaseOrderSchema),
    defaultValues: {
      supplierId: '',
      restaurantId: defaultRestaurantId,
      warehouseId: '',
      orderNumber: `PO-${Date.now()}`,
      status: 'draft',
      orderDate: new Date(),
      totalAmount: 0,
      notes: '',
      createdById: defaultUserId || undefined,
      items: [
        {
          inventoryItemId: '',
          quantity: 1,
          unitPrice: 0,
          totalPrice: 0,
          receivedQty: 0,
          notes: '',
        },
      ],
    },
  });

  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = form;

  // useFieldArray để quản lý danh sách items động
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  // Watch để tính toán tự động
  const watchedItems = watch('items') ?? [];

  const calculateItemTotal = (item: any) => {
    const quantity = Number(item?.quantity) || 0;
    const unitPrice = Number(item?.unitPrice) || 0;
    return quantity * unitPrice;
  };

  const calculateOrderTotal = (items: any[]) => {
    return (items ?? []).reduce((sum: number, item: any) => {
      return sum + calculateItemTotal(item);
    }, 0);
  };

  // Tự động tính totalAmount cho đơn hàng
  useEffect(() => {
    const total = calculateOrderTotal(watchedItems);
    setValue('totalAmount', total);
  }, [watchedItems, setValue]);

  // Thêm item mới vào danh sách
  const handleAddItem = () => {
    append({
      inventoryItemId: '',
      quantity: 1,
      unitPrice: 0,
      totalPrice: 0,
      receivedQty: 0,
      notes: '',
    });
  };

  // Xóa item khỏi danh sách
  const handleRemoveItem = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    } else {
      toast.error('Đơn hàng phải có ít nhất 1 sản phẩm');
    }
  };

  // Submit form
  const onSubmit = async (data: any) => {
    try {
      if (!data.restaurantId) {
        toast.error('Vui lòng chọn nhà hàng trước khi tạo đơn');
        return;
      }

      setIsSubmitting(true);

      // Format dữ liệu để gửi lên API
      const payload = {
        ...data,
        orderDate: data.orderDate.toISOString(),
        expectedDate: data.expectedDate ? data.expectedDate.toISOString() : undefined,
        receivedDate: data.receivedDate ? data.receivedDate.toISOString() : undefined,
        warehouseId: data.warehouseId || undefined,
        totalAmount: calculateOrderTotal(data.items ?? []),
        notes: data.notes || undefined,
        createdById: data.createdById || undefined,
        items: data.items.map((item: any) => ({
          inventoryItemId: item.inventoryItemId,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
          totalPrice: calculateItemTotal(item),
          receivedQty: Number(item.receivedQty || 0),
          notes: item.notes || undefined,
        })),
      };

      await createPurchaseOrder(payload).unwrap();

      toast.success('Tạo đơn đặt hàng thành công!');
      onSuccess?.();
    } catch (error: any) {
      console.error('Error creating purchase order:', error);
      toast.error(error?.data?.message || 'Có lỗi xảy ra khi tạo đơn đặt hàng');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="gap-6">
          <Card>
            <CardContent className="grid grid-cols-4 gap-6">
              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="supplierId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nhà cung cấp</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl className="w-full">
                          <SelectTrigger className={cn(errors.supplierId && 'border-red-500')}>
                            <SelectValue placeholder="Chọn nhà cung cấp" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {loadingSuppliers ? (
                            <SelectItem value="loading" disabled>
                              Đang tải...
                            </SelectItem>
                          ) : suppliersData.length === 0 ? (
                            <SelectItem value="empty" disabled>
                              Không có nhà cung cấp
                            </SelectItem>
                          ) : (
                            suppliersData.map((supplier: any) => (
                              <SelectItem key={supplier.id} value={supplier.id}>
                                {supplier.name}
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

              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="warehouseId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kho yêu cầu</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl className="w-full">
                          <SelectTrigger className={cn(errors.warehouseId && 'border-red-500')}>
                            <SelectValue placeholder="Chọn kho yêu cầu" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {loadingWarehouses ? (
                            <SelectItem value="loading" disabled>
                              Đang tải...
                            </SelectItem>
                          ) : warehousesData.length === 0 ? (
                            <SelectItem value="empty" disabled>
                              Không có kho
                            </SelectItem>
                          ) : (
                            warehousesData.map((warehouse: any) => (
                              <SelectItem key={warehouse.id} value={warehouse.id}>
                                {warehouse.name}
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

              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="orderDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Ngày đặt hàng</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl className="w-full">
                            <Button
                              variant="outline"
                              className={cn(
                                'w-full pl-3 text-left font-normal',
                                !field.value && 'text-muted-foreground',
                                errors.orderDate && 'border-red-500'
                              )}
                            >
                              {field.value ? (
                                formatDateTime({ date: field.value as Date })
                              ) : (
                                <span>Chọn ngày</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value as Date}
                            onSelect={field.onChange}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Trạng thái</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl className="w-full">
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn trạng thái" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={PurchaseOrderStatus.draft}>{getPurchaseOrderStatusLabel(PurchaseOrderStatus.draft)}</SelectItem>
                          <SelectItem value={PurchaseOrderStatus.sent}>{getPurchaseOrderStatusLabel(PurchaseOrderStatus.sent)}</SelectItem>
                          {/* <SelectItem value={PurchaseOrderStatus.confirmed}>{getPurchaseOrderStatusLabel(PurchaseOrderStatus.confirmed)}</SelectItem> */}
                          {/* <SelectItem value={PurchaseOrderStatus.partiallyReceived}>{getPurchaseOrderStatusLabel(PurchaseOrderStatus.partiallyReceived)}</SelectItem> */}
                          {/* <SelectItem value={PurchaseOrderStatus.received}>{getPurchaseOrderStatusLabel(PurchaseOrderStatus.received)}</SelectItem> */}
                          {/* <SelectItem value={PurchaseOrderStatus.cancelled}>{getPurchaseOrderStatusLabel(PurchaseOrderStatus.cancelled)}</SelectItem> */}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="orderNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mã đơn hàng</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className={cn(errors.orderNumber && 'border-red-500')}
                          placeholder="VD: PO-2024-001"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="expectedDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Ngày dự kiến nhận</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl className="w-full">
                            <Button
                              variant="outline"
                              className={cn(
                                'w-full pl-3 text-left font-normal',
                                !field.value && 'text-muted-foreground'
                              )}
                            >
                              {field.value ? (
                                formatDateTime({ date: field.value as Date })
                              ) : (
                                <span>Chọn ngày</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value as Date}
                            onSelect={field.onChange}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="totalAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tổng tiền (tự động)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          step="0.01"
                          readOnly
                          className="bg-gray-50 cursor-not-allowed"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div> */}

              <div className="col-span-4">
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ghi chú</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Nhập ghi chú cho đơn hàng..."
                          rows={3}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex items-center justify-end gap-2">
            <Button type="button" variant="outline" onClick={handleAddItem}>
              <Plus className="h-4 w-4" />
              Thêm hàng hóa
            </Button>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Đang xử lý..." : "Tạo đơn hàng"}
            </Button>
          </CardHeader>

          <CardContent className="p-0 border-y">
            {errors.items && !Array.isArray(errors.items) && (
              <p className="px-6 py-3 text-sm text-red-500">{errors.items.message}</p>
            )}

            <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 h-14 border-b text-sm font-medium text-foreground text-left align-middle items-center whitespace-nowrap">
              <div className="col-span-3">Hàng hóa</div>
              <div className="col-span-2">Số lượng</div>
              <div className="col-span-2">Đơn giá</div>
              <div className="col-span-2">Thành tiền</div>
              <div className="col-span-2">Ghi chú</div>
              <div className="col-span-1 text-center">Thao tác</div>
            </div>

            <div>
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-12 gap-4 px-6 py-3 items-start border-b last:border-0">
                  <div className="col-span-12 md:col-span-3">
                    <Controller
                      name={`items.${index}.inventoryItemId`}
                      control={control}
                      render={({ field }) => (
                        <div className="space-y-2">
                          <Label className="md:sr-only">Hàng hóa</Label>
                          <Select
                            onValueChange={(value) => {
                              field.onChange(value);
                              const unitPrice = getInventoryItemUnitPrice(inventoryItems as any[], value);
                              setValue(`items.${index}.unitPrice`, unitPrice, {
                                shouldDirty: true,
                                shouldValidate: true,
                              });
                            }}
                            value={field.value}
                          >
                            <SelectTrigger className={cn('w-full m-0', errors.items?.[index]?.inventoryItemId && 'border-red-500')}>
                              <SelectValue placeholder="Chọn sản phẩm" />
                            </SelectTrigger>
                            <SelectContent className="">
                              {loadingInventoryItems ? (
                                <SelectItem value="loading" disabled>
                                  Đang tải...
                                </SelectItem>
                              ) : inventoryItems.length === 0 ? (
                                <SelectItem value="empty" disabled>
                                  Không có sản phẩm
                                </SelectItem>
                              ) : (
                                inventoryItems.map((item: any) => (
                                  <SelectItem key={item.id} value={item.id}>
                                    {item.name} ({item.unit})
                                  </SelectItem>
                                ))
                              )}
                            </SelectContent>
                          </Select>
                          {errors.items?.[index]?.inventoryItemId && (
                            <p className="text-sm text-red-500">{errors.items[index]?.inventoryItemId?.message}</p>
                          )}
                        </div>
                      )}
                    />
                  </div>

                  <div className="col-span-6 md:col-span-2">
                    <div className="space-y-2">
                      <Label className="md:sr-only">Số lượng</Label>
                      <Input
                        type="number"
                        step="0.01"
                        {...register(`items.${index}.quantity`)}
                        className={cn(errors.items?.[index]?.quantity && 'border-red-500')}
                      />
                      {errors.items?.[index]?.quantity && (
                        <p className="text-sm text-red-500">{errors.items[index]?.quantity?.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="col-span-6 md:col-span-2">
                    <div className="space-y-2">
                      <Label className="md:sr-only">Đơn giá</Label>
                      <Input
                        type="number"
                        step="0.01"
                        {...register(`items.${index}.unitPrice`)}
                        disabled
                        className={cn('bg-gray-50 cursor-not-allowed', errors.items?.[index]?.unitPrice && 'border-red-500')}
                      />
                      {errors.items?.[index]?.unitPrice && (
                        <p className="text-sm text-red-500">{errors.items[index]?.unitPrice?.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="col-span-6 md:col-span-2">
                    <div className="space-y-2">
                      <Label className="md:sr-only">Thành tiền</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={calculateItemTotal(watchedItems[index])}
                        disabled
                        className="bg-gray-50 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="col-span-5 md:col-span-2">
                    <div className="space-y-2">
                      <Label className="md:sr-only">Ghi chú</Label>
                      <Input
                        {...register(`items.${index}.notes`)}
                        placeholder="Ghi chú"
                        className={cn(errors.items?.[index]?.notes && 'border-red-500')}
                      />
                      {errors.items?.[index]?.notes && (
                        <p className="text-sm text-red-500">{errors.items[index]?.notes?.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="col-span-1 flex items-center justify-center">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="mt-6 md:mt-0"
                      onClick={() => handleRemoveItem(index)}
                      disabled={fields.length === 1}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>

          <CardFooter className="flex justify-between text-lg font-semibold">
            <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
              Hủy
            </Button>
            <span>Tổng tiền: {formatCurrency({ value: calculateOrderTotal(watchedItems) })}</span>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}

interface WarehouseTransferFormProps {
  initialValues?: Partial<WarehouseTransfer> & { items?: any[] }
  onSubmit: (values: WarehouseTransfer) => void
  isLoading?: boolean
  mode?: "create" | "update"
}

export function WarehouseTransferForm({
  initialValues,
  onSubmit,
  isLoading,
  mode = "create"
}: WarehouseTransferFormProps) {
  const { data: warehouses = [] } = useGetWarehousesQuery()
  const { data: inventoryItems = [] } = useGetAllInventoryItemsQuery()

  const form = useForm<any>({
    resolver: zodResolver(WarehouseTransferSchema),
    defaultValues: {
      fromWarehouseId: initialValues?.fromWarehouseId || "",
      toWarehouseId: initialValues?.toWarehouseId || "",
      transferDate: initialValues?.transferDate ? new Date(initialValues.transferDate) : new Date(),
      status: (initialValues?.status as WarehouseTransferStatus) || WarehouseTransferStatus.draft,
      notes: initialValues?.notes || "",
      items: initialValues?.items?.map(item => ({
        ...item,
        notes: item.notes ?? "",
      })) || [{
        inventoryItemId: "",
        quantity: 1,
        notes: "",
      }]
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  })

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(
          onSubmit,
          () => toast.error("Vui lòng kiểm tra lại dữ liệu phiếu chuyển")
        )}
        className="space-y-6"
      >
        <div className="gap-6">
          <Card>
            <CardContent className="grid grid-cols-4 gap-6">
              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="fromWarehouseId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kho xuất</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl className="w-full">
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn kho xuất" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {warehouses.map((warehouse: any) => (
                            <SelectItem key={warehouse.id} value={warehouse.id}>
                              {warehouse.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="toWarehouseId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kho nhập</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl className="w-full">
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn kho nhập" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {warehouses.map((warehouse: any) => (
                            <SelectItem key={warehouse.id} value={warehouse.id}>
                              {warehouse.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="transferDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Ngày chuyển</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl className="w-full">
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                formatDateTime({ date: field.value })
                              ) : (
                                <span>Chọn ngày</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date > new Date() || date < new Date("1900-01-01")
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

              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Trạng thái</FormLabel>
                      {(() => {
                        const allOptions = [
                          WarehouseTransferStatus.draft,
                          WarehouseTransferStatus.pending,
                          WarehouseTransferStatus.approved,
                          WarehouseTransferStatus.completed,
                          WarehouseTransferStatus.cancelled,
                        ]

                        const sequentialOptions = getSequentialStatusOptions(field.value, {
                          draft: WarehouseTransferStatus.draft,
                          pending: WarehouseTransferStatus.pending,
                          approved: WarehouseTransferStatus.approved,
                          cancelled: WarehouseTransferStatus.cancelled,
                          final: WarehouseTransferStatus.completed,
                        })

                        const allowedOptions = sequentialOptions

                        return (
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl className="w-full">
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn trạng thái" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {allOptions.map((statusValue) => (
                            <SelectItem key={statusValue} value={statusValue} disabled={!allowedOptions.includes(statusValue)}>
                              {getWarehouseTransferStatusLabel(statusValue)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                        )
                      })()}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-4">
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ghi chú</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Ghi chú thêm..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => append({
                inventoryItemId: "",
                quantity: 1,
                notes: "",
              })}
            >
              <Plus className="h-4 w-4" />
              Thêm hàng hóa
            </Button>

            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Đang xử lý..." : mode === "create" ? "Tạo phiếu chuyển" : "Cập nhật phiếu chuyển"}
            </Button>
          </CardHeader>

          <CardContent className="p-0 border-y">
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 h-14 border-b text-sm font-medium text-foreground text-left align-middle items-center whitespace-nowrap">
              <div className="col-span-3">Hàng hóa</div>
              <div className="col-span-2">Số lượng</div>
              <div className="col-span-6">Ghi chú</div>
              <div className="col-span-1 text-center">Thao tác</div>
            </div>

            <div>
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-12 gap-4 px-6 py-3 items-start border-b last:border-0">
                  <div className="col-span-12 md:col-span-3">
                    <FormField
                      control={form.control}
                      name={`items.${index}.inventoryItemId`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="md:sr-only">Hàng hóa</FormLabel>
                          <Select
                            onValueChange={(value) => {
                              field.onChange(value);
                              const unitPrice = getInventoryItemUnitPrice(inventoryItems as any[], value);
                              form.setValue(`items.${index}.unitPrice`, unitPrice, {
                                shouldDirty: true,
                                shouldValidate: true,
                              });
                            }}
                            defaultValue={field.value}
                          >
                            <FormControl className="w-full">
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Chọn hàng" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {inventoryItems.map((item: any) => (
                                <SelectItem key={item.id} value={item.id}>
                                  {item.name} ({item.unit})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-6 md:col-span-2">
                    <FormField
                      control={form.control}
                      name={`items.${index}.quantity`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="md:sr-only">Số lượng</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-5 md:col-span-6">
                    <FormField
                      control={form.control}
                      name={`items.${index}.notes`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="md:sr-only">Ghi chú</FormLabel>
                          <FormControl>
                            <Input {...field} value={field.value ?? ""} placeholder="Ghi chú" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-1 flex items-center justify-center">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="mt-6 md:mt-0"
                      onClick={() => remove(index)}
                      disabled={fields.length === 1}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  )
}
interface WarehouseReceiptFormProps {
  initialValues?: Partial<WarehouseReceipt> & { items?: any[] }
  onSubmit: (values: WarehouseReceipt) => void
  isLoading?: boolean
  mode?: "create" | "update"
}

export function WarehouseReceiptForm({
  initialValues,
  onSubmit,
  isLoading,
  mode = "create"
}: WarehouseReceiptFormProps) {
  // Form chỉ validate các trường người dùng nhập và dùng schema có coerce cho number/date.
  const receiptFormSchema = WarehouseReceiptSchema.pick({
    warehouseId: true,
    supplierId: true,
    receiptDate: true,
    status: true,
    notes: true,
    items: true,
  });

  const { data: warehouses = [] } = useGetWarehousesQuery()
  const { data: suppliers = [] } = useGetSuppliersQuery()
  const { data: inventoryItems = [] } = useGetAllInventoryItemsQuery()

  const form = useForm<any>({
    resolver: zodResolver(receiptFormSchema),
    defaultValues: {
      warehouseId: initialValues?.warehouseId || "",
      supplierId: initialValues?.supplierId || undefined,
      receiptDate: initialValues?.receiptDate ? new Date(initialValues.receiptDate) : new Date(),
      status: initialValues?.status || WarehouseReceiptStatus.draft,
      notes: initialValues?.notes || "",
      items: initialValues?.items?.map(item => ({
        ...item,
        expiryDate: item.expiryDate ? new Date(item.expiryDate) : undefined,
        batchNumber: item.batchNumber ?? "",
        notes: item.notes ?? "",
      })) || [{
        inventoryItemId: "",
        quantity: 1,
        unitPrice: 0,
        batchNumber: "",
        notes: "",
      }]
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  })

  const calculateTotal = () => {
    const items = form.watch("items")
    return items.reduce((sum: number, item: { quantity: any; unitPrice: any; }) => {
      return sum + (Number(item.quantity || 0) * Number(item.unitPrice || 0))
    }, 0)
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(
          onSubmit,
          () => toast.error("Vui lòng kiểm tra lại dữ liệu phiếu nhập")
        )}
        className="space-y-6"
      >
        <div className="gap-6">
          <Card>
            <CardContent className="grid grid-cols-4 gap-6">
              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="warehouseId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kho nhập</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl className="w-full">
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn kho" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {warehouses.map((warehouse: any) => (
                            <SelectItem key={warehouse.id} value={warehouse.id}>
                              {warehouse.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="col-span-1 gap-4">

                <FormField
                  control={form.control}
                  name="supplierId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nhà cung cấp</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value || undefined}>
                        <FormControl className="w-full">
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn nhà cung cấp" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {suppliers.map((supplier: any) => (
                            <SelectItem key={supplier.id} value={supplier.id}>
                              {supplier.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="col-span-1 gap-4">

                <FormField
                  control={form.control}
                  name="receiptDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Ngày nhập</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl className="w-full">
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                formatDateTime({ date: field.value })
                              ) : (
                                <span>Chọn ngày</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date > new Date() || date < new Date("1900-01-01")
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
              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Trạng thái</FormLabel>
                      {(() => {
                        const allOptions = [
                          WarehouseReceiptStatus.draft,
                          WarehouseReceiptStatus.pending,
                          WarehouseReceiptStatus.approved,
                          WarehouseReceiptStatus.received,
                          WarehouseReceiptStatus.cancelled,
                        ]

                        const sequentialOptions = getSequentialStatusOptions(field.value, {
                          draft: WarehouseReceiptStatus.draft,
                          pending: WarehouseReceiptStatus.pending,
                          approved: WarehouseReceiptStatus.approved,
                          cancelled: WarehouseReceiptStatus.cancelled,
                          final: WarehouseReceiptStatus.received,
                        })

                        const allowedOptions = sequentialOptions

                        return (
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl className="w-full">
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn trạng thái" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {allOptions.map((statusValue) => (
                            <SelectItem key={statusValue} value={statusValue} disabled={!allowedOptions.includes(statusValue)}>
                              {getWarehouseReceiptStatusLabel(statusValue)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                        )
                      })()}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-4">
                <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ghi chú</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Ghi chú thêm..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="">
          <CardHeader className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => append({
                inventoryItemId: "",
                quantity: 1,
                unitPrice: 0,
                batchNumber: "",
                notes: "",
              })}
            >
              <Plus className="h-4 w-4" />
              Thêm hàng hóa
            </Button>

            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Đang xử lý..." : mode === "create" ? "Tạo phiếu nhập" : "Cập nhật phiếu nhập"}
            </Button>
          </CardHeader>

          <CardContent className="p-0 border-y">
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 h-14 border-b text-sm font-medium text-foreground text-left align-middle items-center whitespace-nowrap">
              <div className="col-span-3">Hàng hóa</div>
              <div className="col-span-2">Số lượng</div>
              <div className="col-span-2">Đơn giá</div>
              <div className="col-span-2">Hạn sử dụng</div>
              <div className="col-span-2">Số lô</div>
              <div className="col-span-1 text-center">Thao tác</div>
            </div>

            <div className="">
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-12 gap-4 px-6 py-3 items-start border-b last:border-0">
                  <div className="col-span-12 md:col-span-3">
                    <FormField
                      control={form.control}
                      name={`items.${index}.inventoryItemId`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="md:sr-only">Hàng hóa</FormLabel>
                          <Select
                            onValueChange={(value) => {
                              field.onChange(value)
                              const unitPrice = getInventoryItemUnitPrice(inventoryItems as any[], value)
                              form.setValue(`items.${index}.unitPrice`, unitPrice, {
                                shouldDirty: true,
                                shouldValidate: true,
                              })
                            }}
                            defaultValue={field.value}
                          >
                            <FormControl className="w-full">
                              <SelectTrigger>
                                <SelectValue placeholder="Chọn hàng" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {inventoryItems.map((item: any) => (
                                <SelectItem key={item.id} value={item.id}>
                                  {item.name} ({item.unit})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-6 md:col-span-2">
                    <FormField
                      control={form.control}
                      name={`items.${index}.quantity`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="md:sr-only">Số lượng</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} className="" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-6 md:col-span-2">
                    <FormField
                      control={form.control}
                      name={`items.${index}.unitPrice`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="md:sr-only">Đơn giá</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="1000"
                              {...field}
                              disabled
                              className="bg-gray-50 cursor-not-allowed"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-6 md:col-span-2">
                    <FormField
                      control={form.control}
                      name={`items.${index}.expiryDate`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="md:sr-only">Hạn sử dụng</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant={"outline"}
                                  className={cn(
                                    "w-full pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                  )}
                                >
                                  {field.value ? (
                                    formatDateTime({ date: field.value })
                                  ) : (
                                    <span>Chọn ngày</span>
                                  )}
                                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-5 md:col-span-2">
                    <FormField
                      control={form.control}
                      name={`items.${index}.batchNumber`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="md:sr-only">Số lô</FormLabel>
                          <FormControl>
                            <Input {...field} value={field.value ?? ""} placeholder="Số lô" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-1 flex items-center justify-center">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="mt-6 md:mt-0"
                      onClick={() => remove(index)}
                      disabled={fields.length === 1}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>

          <CardFooter className="flex justify-end text-lg font-semibold">
            Tổng tiền: {formatCurrency({ value: calculateTotal() })}
          </CardFooter>
        </Card>
      </form>
    </Form>
  )
}
interface WarehouseIssueFormProps {
  initialValues?: Partial<WarehouseIssue> & { items?: any[] }
  onSubmit: (values: WarehouseIssue) => void
  isLoading?: boolean
  mode?: "create" | "update"
}

export function WarehouseIssueForm({
  initialValues,
  onSubmit,
  isLoading,
  mode = "create"
}: WarehouseIssueFormProps) {
  const { data: warehouses = [] } = useGetWarehousesQuery()
  const { data: inventoryItems = [] } = useGetAllInventoryItemsQuery()

  const form = useForm<any>({
    resolver: zodResolver(WarehouseIssueSchema),
    defaultValues: {
      warehouseId: initialValues?.warehouseId || "",
      issueDate: initialValues?.issueDate ? new Date(initialValues.issueDate) : new Date(),
      status: initialValues?.status || WarehouseIssueStatus.draft,
      purpose: initialValues?.purpose || WarehouseIssuePurpose.cooking,
      notes: initialValues?.notes || "",
      items: initialValues?.items?.map(item => ({
        ...item,
        notes: item.notes ?? "",
      })) || [{
        inventoryItemId: "",
        quantity: 1,
        notes: "",
      }]
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  })

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(
          onSubmit,
          () => toast.error("Vui lòng kiểm tra lại dữ liệu phiếu xuất")
        )}
        className="space-y-6"
      >
        <div className="gap-6">
          <Card>
            <CardContent className="grid grid-cols-4 gap-6">
              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="warehouseId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kho xuất</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl className="w-full">
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn kho" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {warehouses.map((warehouse: any) => (
                            <SelectItem key={warehouse.id} value={warehouse.id}>
                              {warehouse.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="purpose"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mục đích xuất</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl className="w-full">
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn mục đích" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={WarehouseIssuePurpose.cooking}>{getWarehouseIssuePurposeLabel(WarehouseIssuePurpose.cooking)}</SelectItem>
                          <SelectItem value={WarehouseIssuePurpose.waste}>{getWarehouseIssuePurposeLabel(WarehouseIssuePurpose.waste)}</SelectItem>
                          <SelectItem value={WarehouseIssuePurpose.transfer}>{getWarehouseIssuePurposeLabel(WarehouseIssuePurpose.transfer)}</SelectItem>
                          <SelectItem value={WarehouseIssuePurpose.adjustment}>{getWarehouseIssuePurposeLabel(WarehouseIssuePurpose.adjustment)}</SelectItem>
                          <SelectItem value={WarehouseIssuePurpose.sample}>{getWarehouseIssuePurposeLabel(WarehouseIssuePurpose.sample)}</SelectItem>
                          <SelectItem value={WarehouseIssuePurpose.maintenance}>{getWarehouseIssuePurposeLabel(WarehouseIssuePurpose.maintenance)}</SelectItem>
                          <SelectItem value={WarehouseIssuePurpose.other}>{getWarehouseIssuePurposeLabel(WarehouseIssuePurpose.other)}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="issueDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Ngày xuất</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl className="w-full">
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                formatDateTime({ date: field.value })
                              ) : (
                                <span>Chọn ngày</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date > new Date() || date < new Date("1900-01-01")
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

              <div className="col-span-1 gap-4">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Trạng thái</FormLabel>
                      {(() => {
                        const allOptions = [
                          WarehouseIssueStatus.draft,
                          WarehouseIssueStatus.pending,
                          WarehouseIssueStatus.approved,
                          WarehouseIssueStatus.issued,
                          WarehouseIssueStatus.cancelled,
                        ]

                        const sequentialOptions = getSequentialStatusOptions(field.value, {
                          draft: WarehouseIssueStatus.draft,
                          pending: WarehouseIssueStatus.pending,
                          approved: WarehouseIssueStatus.approved,
                          cancelled: WarehouseIssueStatus.cancelled,
                          final: WarehouseIssueStatus.issued,
                        })

                        const allowedOptions = sequentialOptions

                        return (
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl className="w-full">
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn trạng thái" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {allOptions.map((statusValue) => (
                            <SelectItem key={statusValue} value={statusValue} disabled={!allowedOptions.includes(statusValue)}>
                              {getWarehouseIssueStatusLabel(statusValue)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                        )
                      })()}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-4">
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ghi chú</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Ghi chú thêm..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => append({
                inventoryItemId: "",
                quantity: 1,
                notes: "",
              })}
            >
              <Plus className="h-4 w-4" />
              Thêm hàng hóa
            </Button>

            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Đang xử lý..." : mode === "create" ? "Tạo phiếu xuất" : "Cập nhật phiếu xuất"}
            </Button>
          </CardHeader>

          <CardContent className="p-0 border-y">
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 h-14 border-b text-sm font-medium text-foreground text-left align-middle items-center whitespace-nowrap">
              <div className="col-span-3">Hàng hóa</div>
              <div className="col-span-2">Số lượng</div>
              <div className="col-span-6">Ghi chú</div>
              <div className="col-span-1 text-center">Thao tác</div>
            </div>

            <div>
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-12 gap-4 px-6 py-3 items-start border-b last:border-0">
                  <div className="col-span-12 md:col-span-3">
                    <FormField
                      control={form.control}
                      name={`items.${index}.inventoryItemId`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="md:sr-only">Hàng hóa</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl className="w-full">
                              <SelectTrigger>
                                <SelectValue placeholder="Chọn hàng" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {inventoryItems.map((item: any) => (
                                <SelectItem key={item.id} value={item.id}>
                                  {item.name} ({item.unit})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-6 md:col-span-2">
                    <FormField
                      control={form.control}
                      name={`items.${index}.quantity`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="md:sr-only">Số lượng</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-5 md:col-span-6">
                    <FormField
                      control={form.control}
                      name={`items.${index}.notes`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="md:sr-only">Ghi chú</FormLabel>
                          <FormControl>
                            <Input {...field} value={field.value ?? ""} placeholder="Ghi chú" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-1 flex items-center justify-center">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="mt-6 md:mt-0"
                      onClick={() => remove(index)}
                      disabled={fields.length === 1}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  )
}
