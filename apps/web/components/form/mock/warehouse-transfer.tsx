"use client"

import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { CalendarIcon, Plus, Trash2 } from "lucide-react"
import { WarehouseTransfer } from "@/constants/interfaces"
import { useGetWarehousesQuery, useGetAllInventoryItemsQuery } from "@/state/api"

// Define status locally since it's a string in schema
export enum WarehouseTransferStatus {
  draft = "draft",
  pending = "pending",
  approved = "approved",
  completed = "completed",
  cancelled = "cancelled",
}

const formSchema = z.object({
  fromWarehouseId: z.string().min(1, "Vui lòng chọn kho xuất"),
  toWarehouseId: z.string().min(1, "Vui lòng chọn kho nhập"),
  transferDate: z.date(),
  status: z.nativeEnum(WarehouseTransferStatus),
  notes: z.string().optional(),
  items: z.array(z.object({
    inventoryItemId: z.string().min(1, "Vui lòng chọn hàng hóa"),
    quantity: z.coerce.number().min(0.0001, "Số lượng phải lớn hơn 0"),
    notes: z.string().optional(),
  })).min(1, "Vui lòng thêm ít nhất một mặt hàng")
}).refine(data => data.fromWarehouseId !== data.toWarehouseId, {
  message: "Kho nhập và kho xuất không được trùng nhau",
  path: ["toWarehouseId"],
})

interface WarehouseTransferFormProps {
  initialValues?: Partial<WarehouseTransfer> & { items?: any[] }
  onSubmit: (values: z.infer<typeof formSchema>) => void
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

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fromWarehouseId: initialValues?.fromWarehouseId || "",
      toWarehouseId: initialValues?.toWarehouseId || "",
      transferDate: initialValues?.transferDate ? new Date(initialValues.transferDate) : new Date(),
      status: (initialValues?.status as WarehouseTransferStatus) || WarehouseTransferStatus.draft,
      notes: initialValues?.notes || "",
      items: initialValues?.items || [{
        inventoryItemId: "",
        quantity: 1,
      }]
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="fromWarehouseId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Kho xuất</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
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

          <FormField
            control={form.control}
            name="toWarehouseId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Kho nhập</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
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

          <FormField
            control={form.control}
            name="transferDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Ngày chuyển</FormLabel>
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
                          format(field.value, "dd/MM/yyyy")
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

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Trạng thái</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn trạng thái" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value={WarehouseTransferStatus.draft}>Nháp</SelectItem>
                    <SelectItem value={WarehouseTransferStatus.pending}>Chờ duyệt</SelectItem>
                    <SelectItem value={WarehouseTransferStatus.approved}>Đã duyệt</SelectItem>
                    <SelectItem value={WarehouseTransferStatus.completed}>Hoàn thành</SelectItem>
                    <SelectItem value={WarehouseTransferStatus.cancelled}>Đã hủy</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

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

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Chi tiết hàng hóa</h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({
                inventoryItemId: "",
                quantity: 1,
              })}
            >
              <Plus className="mr-2 h-4 w-4" />
              Thêm hàng hóa
            </Button>
          </div>

          <div className="border rounded-md p-4 space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-12 gap-4 items-start border-b pb-4 last:border-0 last:pb-0">
                <div className="col-span-12 md:col-span-5">
                  <FormField
                    control={form.control}
                    name={`items.${index}.inventoryItemId`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={index !== 0 ? "sr-only" : ""}>Hàng hóa</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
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

                <div className="col-span-6 md:col-span-3">
                  <FormField
                    control={form.control}
                    name={`items.${index}.quantity`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={index !== 0 ? "sr-only" : ""}>Số lượng</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="col-span-5 md:col-span-3">
                  <FormField
                    control={form.control}
                    name={`items.${index}.notes`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={index !== 0 ? "sr-only" : ""}>Ghi chú</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Ghi chú" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="col-span-1 flex items-center justify-center pt-2 md:pt-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="mt-6"
                    onClick={() => remove(index)}
                    disabled={fields.length === 1}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Đang xử lý..." : mode === "create" ? "Tạo phiếu chuyển" : "Cập nhật phiếu chuyển"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
