"use client";

import { useRouter } from 'next/navigation';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { z } from "zod";
import {
  Image as ImageIcon,
  ArrowLeft
} from "lucide-react";

import {
  CreateMenuItemSchema,
  UpdateMenuItemSchema,
  CreateMenuSchema,
  UpdateMenuSchema
} from "@/schemas/menu";
import {
  CreateCategorySchema,
  UpdateCategorySchema
} from "@/schemas/category";
import {
  CreateTableSchema,
  UpdateTableSchema
} from "@/schemas/restaurant";
import {
  CreateInventoryItemSchema,
  UpdateInventoryItemSchema
} from "@/schemas/inventory";
import {
  CreateReservationSchema,
  UpdateReservationSchema
} from "@/schemas/restaurant";
import {
  CreatePromotionSchema,
  UpdatePromotionSchema
} from "@/schemas/promotion";
import {
  CategoryDataColumn,
  IngredientDataColumn
} from "@/lib/interfaces";
import { FileUploadDemo } from "@/components/form/upload/demo";
import {
  useGetAllTablesQuery,
  useGetTablesQuery,
  useGetAllUsersQuery,
  useCreateReservationMutation,
  useCheckAvailabilityMutation,
  useGetAllCategoriesQuery
} from "@/state/api";

export interface CategoryFormProps {
  mode?: "create" | "update"
  initialValues?: CategoryDataColumn
  // initialValues?: Partial<Category>
  onSuccess?: (data: any) => void
  onCancel?: () => void
  submitText?: string
  isLoading?: boolean
}

export function CategoryForm({
  mode = "create",
  initialValues,
  onSuccess,
  onCancel,
  submitText,
  isLoading = false
}: CategoryFormProps) {
  const { data: categories = [] } = useGetAllCategoriesQuery();
  const schema = mode === "create" ? CreateCategorySchema : UpdateCategorySchema;
  const form = useForm({
    resolver: zodResolver(schema),
    // defaultValues: normalizedDefaults,
    defaultValues: {
      parentId: initialValues?.parentId ?? null,
      name: initialValues?.name || "",
      slug: initialValues?.slug || "",
      description: initialValues?.description || "",
      imageUrl: (initialValues?.imageUrl as string | undefined) ?? undefined,
      displayOrder: initialValues?.displayOrder ?? 0,
      isActive: initialValues?.isActive ?? true,
    },
    mode: "onBlur"
  });
  const isProcessing = isLoading || form.formState.isSubmitting;
  const categoryNameValue = form.watch("name") || initialValues?.name || "";
  const imageUrlValue = form.watch("imageUrl") || "";

  // Watch name field to auto-generate slug
  // const watchedName = form.watch("name");
  // useEffect(() => {
  //   if (mode === "create" && watchedName && !form.getValues("slug")) {
  //     const generatedSlug = watchedName.toString()
  //       .toLowerCase()
  //       .trim()
  //         form.setValue("slug", generatedSlug);
  //       }
  // }, [watchedName, form, mode]);

  const onSubmit = async (data: z.infer<typeof schema>) => {
    try {
      // console.log("Submitting category:", data);

      // Here you would call your API mutation
      // For now, just call onSuccess with the data
      if (onSuccess) {
        onSuccess(data);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  // Filter out current category and its children to prevent circular references (basic check)
  const parentOptions = categories.filter(c => c.id !== initialValues?.id);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex justify-between gap-4 mb-6">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isProcessing}
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại
            {/* Hủy */}
          </Button>
          <Button
            type="submit"
            disabled={isProcessing}
            className="min-w-[120px]"
          >
            {isProcessing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Đang xử lý...
              </>
            ) : (
              submitText || (mode === "create" ? "Thêm danh mục" : "Cập nhật")
            )}
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Thông tin danh mục</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="">Tên danh mục *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Nhập tên danh mục..."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="slug"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="">Slug *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="ten-danh-muc"
                            {...field}
                            // disabled={mode === "create"}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Mô tả</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Mô tả chi tiết về danh mục..."
                          {...field}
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
                <CardTitle>Hình ảnh danh mục</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="h-28 w-28 overflow-hidden rounded-md border bg-muted flex items-center justify-center">
                    {imageUrlValue ? (
                      <img
                        src={imageUrlValue}
                        alt={categoryNameValue || "Category image"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-8 w-8 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <p className="text-xs text-muted-foreground">
                      Ảnh hiển thị cho danh mục trên menu. Chấp nhận JPG, PNG, WEBP (tối đa 10MB).
                    </p>
                    <FileUploadDemo
                      bucketName="demo"
                      path="category"
                      allowedMimeTypes={['image/*']}
                      maxFiles={1}
                      maxFileSize={1000 * 1000 * 10}
                      className="w-full"
                      autoUpload
                      onUploadComplete={(publicUrls) => {
                        const [publicUrl] = publicUrls;
                        if (publicUrl) {
                          form.setValue("imageUrl", publicUrl, { shouldDirty: true, shouldValidate: true });
                        }
                      }}
                      render={({ open, loading, errors, setErrors, setFiles, files }) => (
                        <div className="flex flex-col gap-2">
                          <div className="flex flex-wrap items-center gap-3">
                            <Button
                              type="button"
                              onClick={open}
                              disabled={isProcessing || loading}
                            >
                              Tải ảnh lên
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => {
                                setFiles([]);
                                setErrors([]);
                                form.setValue("imageUrl", mode === "create" ? undefined : null, {
                                  shouldDirty: true,
                                  shouldValidate: true,
                                });
                              }}
                              disabled={isProcessing || loading || !imageUrlValue}
                            >
                              Xóa ảnh
                            </Button>
                          </div>
                          {files.length > 0 && (
                            <p className="text-xs text-muted-foreground">Đã chọn: {files[0].name}</p>
                          )}
                          {loading && (
                            <p className="text-xs text-muted-foreground">Đang tải ảnh lên...</p>
                          )}
                          {errors.length > 0 && (
                            <p className="text-xs text-destructive">
                              Failed to upload: {errors[0]?.message}
                            </p>
                          )}
                        </div>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="imageUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input type="hidden" {...field} value={field.value || ""} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="col-span-1 flex flex-col gap-6">
            <Card>
              <CardContent className="flex flex-col gap-4">
                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Hoạt động</FormLabel>
                        <FormDescription>
                          Danh mục có thể được sử dụng
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="parentId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Danh mục cha</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(value === "root" ? null : value)}
                        defaultValue={field.value || "root"}
                        value={field.value || "root"}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Chọn danh mục cha" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="root">Không có (Danh mục gốc)</SelectItem>
                          {parentOptions.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/*<Card>*/}
            {/*  <CardHeader>*/}
            {/*    <CardTitle>Cài đặt hiển thị</CardTitle>*/}
            {/*  </CardHeader>*/}
            {/*  <CardContent className="flex flex-col gap-4">*/}
            {/*    <FormField*/}
            {/*      control={form.control}*/}
            {/*      name="displayOrder"*/}
            {/*      render={({ field }) => (*/}
            {/*        <FormItem>*/}
            {/*          <FormLabel className="text-sm font-medium">Thứ tự hiển thị</FormLabel>*/}
            {/*          <FormControl>*/}
            {/*            <Input*/}
            {/*              type="number"*/}
            {/*              placeholder="0"*/}
            {/*              {...field}*/}
            {/*              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}*/}
            {/*            />*/}
            {/*          </FormControl>*/}
            {/*          <FormMessage />*/}
            {/*        </FormItem>*/}
            {/*      )}*/}
            {/*    />*/}
            {/*  </CardContent>*/}
            {/*</Card>*/}
          </div>
        </div>
      </form>
    </Form>
  );
}

type CreateCategoryValues = z.infer<typeof CreateCategorySchema>;
type UpdateCategoryValues = z.infer<typeof UpdateCategorySchema>;

interface CategoryFormXProps {
  initialData?: CategoryDataColumn;
  onSubmit: (data: CreateCategoryValues | UpdateCategoryValues) => void;
  isLoading?: boolean;
  isEdit?: boolean;
}

export function CategoryFormX({ initialData, onSubmit, isLoading, isEdit = false }: CategoryFormXProps) {
  const router = useRouter();
  const { data: categories = [] } = useGetAllCategoriesQuery();

  const form = useForm<CreateCategoryValues | UpdateCategoryValues>({
    resolver: zodResolver(isEdit ? UpdateCategorySchema : CreateCategorySchema),
    defaultValues: {
      name: initialData?.name || '',
      slug: initialData?.slug || '',
      description: initialData?.description || '',
      imageUrl: initialData?.imageUrl || '',
      displayOrder: initialData?.displayOrder || 0,
      isActive: initialData?.isActive ?? true,
      parentId: initialData?.parentId || null,
    },
  });

  const handleSubmit = (data: CreateCategoryValues | UpdateCategoryValues) => {
    onSubmit(data);
  };

  // Filter out the current category from parent options to avoid circular reference
  const parentOptions = categories.filter(c => c.id !== initialData?.id);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Category name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Slug</FormLabel>
                <FormControl>
                  <Input placeholder="category-slug" {...field} />
                </FormControl>
                <FormDescription>
                  URL-friendly version of the name.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="parentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Parent Category</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(value === "root" ? null : value)}
                  defaultValue={field.value || "root"}
                  value={field.value || "root"}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a parent category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="root">None (Root Category)</SelectItem>
                    {parentOptions.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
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
            name="displayOrder"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Display Order</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="0"
                    {...field}
                    onChange={(e) => field.onChange(parseInt(e.target.value, 10))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Category description"
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="imageUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Image URL</FormLabel>
              <FormControl>
                {/* <Input placeholder="https://example.com/image.jpg" {...field} /> */}
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Active Status</FormLabel>
                <FormDescription>
                  Disable this category to hide it from the menu.
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update Category' : 'Create Category')}
          </Button>
        </div>
      </form>
    </Form>
  );
}
