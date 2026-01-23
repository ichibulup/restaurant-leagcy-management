import React, { useState } from "react";
import { format } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon, Clock, MapPin } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { vi } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { unwrapApiData } from "@/lib/utils/formatters";

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from '@/components/ui/textarea';
import { FileUploadDemo } from "@/components/form/upload/demo";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { 
  useCreateOrganizationMutation, 
  useUpdateOrganizationMutation,
  useGetAllRestaurantsQuery,
  useGetAllUsersQuery,
  useCreateRestaurantMutation,
  useUpdateRestaurantMutation,
  useCreateOrganizationMembershipMutation,
  useUpdateOrganizationMembershipMutation,
  useCreateRestaurantChainMutation,
  useUpdateRestaurantChainMutation,
} from "@/state/api";
import {
  CreateOrganizationSchema,
  UpdateOrganizationSchema,
  OrganizationQuery,
  CreateOrganization,
  UpdateOrganization,
  CreateOrganizationMembershipSchema,
  UpdateOrganizationMembershipSchema,
  CreateOrganizationMembership,
  UpdateOrganizationMembership,
  CreateRestaurantSchema,
  UpdateRestaurantSchema,
  RestaurantQuery,
  CreateRestaurant,
  UpdateRestaurant,
  CreateRestaurantChainSchema,
  UpdateRestaurantChainSchema,
  CreateRestaurantChain,
  UpdateRestaurantChain,
} from '@/schemas/organization'; // Organization
import { Organization, Restaurant, OrganizationMembership, RestaurantChain, User } from "@/lib/interfaces";
import { toast } from 'sonner';
import { NavAvatar, NavName } from "@/components/dashboard/nav-user";

interface OrganizationFormProps {
  mode?: 'create' | 'update';
  initialValues?: Partial<Organization>;
  onSuccess?: (data: Organization) => void;
  onCancel?: () => void;
  submitText?: string;
  isLoading?: boolean;
}

export function OrganizationForm({
  mode = "create",
  initialValues,
  onSuccess,
  onCancel,
  submitText,
  isLoading = false
}: OrganizationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  type OrganizationFormValues = CreateOrganization | UpdateOrganization;

  const schema = mode === 'create' ? CreateOrganizationSchema : UpdateOrganizationSchema;

  // RTK Query hooks
  const [createOrganization, { isLoading: isCreatingOrganization }] = useCreateOrganizationMutation?.() || [null, { isLoading: false }];
  const [updateOrganizationMut, { isLoading: isUpdatingOrganization }] = useUpdateOrganizationMutation?.() || [null, { isLoading: false }];

  const form = useForm<OrganizationFormValues>({
    resolver: zodResolver(schema as any),
    defaultValues: (mode === 'create'
      ? {
          name: initialValues?.name || '',
          code: initialValues?.code || '',
          description: initialValues?.description || '',
          ownerId: initialValues?.ownerId || '',
          logoUrl: initialValues?.logoUrl || undefined,
        }
      : {
          name: initialValues?.name,
          code: initialValues?.code,
          description: initialValues?.description,
          logoUrl: initialValues?.logoUrl || undefined,
        }) as any,
    mode: 'onBlur',
  });

  React.useEffect(() => {
    if (!initialValues?.logoUrl && mode === 'create') {
      form.setValue("logoUrl" as any, undefined);
    }
  }, [form, initialValues?.logoUrl, mode]);

  const onSubmit = async (data: OrganizationFormValues) => {
    try {
      setIsSubmitting(true);

      if (mode === 'create' && createOrganization) {
        const result = await createOrganization(data).unwrap();
        toast.success('Tổ chức đã được tạo thành công!');
        if (onSuccess) {
          const payload = unwrapApiData<Organization>(result) || result;
          onSuccess(payload);
        }
      } else if (mode === 'update' && updateOrganizationMut && initialValues?.id) {
        const result = await updateOrganizationMut({
          id: initialValues.id,
          data: data,
        }).unwrap();
        toast.success('Tổ chức đã được cập nhật thành công!');
        if (onSuccess) {
          const payload = unwrapApiData<Organization>(result) || result;
          onSuccess(payload);
        }
      }
    } catch (error: any) {
      console.error('Error submitting organization:', error);
      toast.error(error?.message || 'Có lỗi xảy ra');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isProcessing = isLoading || isSubmitting || isCreatingOrganization || isUpdatingOrganization;
  const orgNameValue = form.watch("name" as any) || initialValues?.name || "";
  const logoUrlValue = form.watch("logoUrl" as any) || "";
  const getInitials = (value: string) => {
    if (!value) return "TC";
    const words = value.trim().split(/\s+/);
    const initials = words.slice(0, 2).map((part) => part[0]).join("");
    return initials.toUpperCase();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader className="flex flex-col gap-4 rounded-md items-start justify-start sm:flex-row sm:items-center sm:gap-6">
            {/*<CardTitle>*/}
            {/*  {mode === 'create' ? 'Tạo tổ chức mới' : 'Cập nhật tổ chức'}*/}
            {/*</CardTitle>*/}
            {/*<CardDescription>*/}
            {/*  {mode === 'create'*/}
            {/*    ? 'Vui lòng điền đầy đủ thông tin để tạo tổ chức mới'*/}
            {/*    : 'Cập nhật thông tin chi tiết của tổ chức'}*/}
            {/*</CardDescription>*/}
            <Avatar className="h-24 w-24 rounded-md border">
              <AvatarImage className="object-cover" src={logoUrlValue || undefined} alt={orgNameValue || "Organization"} />
              <AvatarFallback className="rounded-md text-lg">
                {getInitials(orgNameValue)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              {/*<div className="space-y-1">*/}
              {/*  <p className="text-sm font-medium">Logo tổ chức</p>*/}
              {/*  <p className="text-xs text-muted-foreground">*/}
              {/*    Ảnh sẽ hiển thị dạng avatar như mẫu tài khoản.*/}
              {/*  </p>*/}
              {/*</div>*/}
              <FileUploadDemo
                bucketName="demo"
                path="organization"
                allowedMimeTypes={['image/*']}
                maxFiles={1}
                maxFileSize={1000 * 1000 * 10}
                className="w-full"
                autoUpload
                onUploadComplete={(publicUrls) => {
                  const [publicUrl] = publicUrls;
                  if (publicUrl) {
                    form.setValue("logoUrl" as any, publicUrl, { shouldDirty: true, shouldValidate: true });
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
                          form.setValue("logoUrl" as any, mode === 'create' ? undefined : null, {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                        }}
                        disabled={isProcessing || loading || !logoUrlValue}
                      >
                        Xóa ảnh
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Chấp nhận JPG, PNG, WEBP. Tối đa 10MB.
                    </p>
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
                name="logoUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input type="hidden" {...field} value={field.value || ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Tên tổ chức */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên tổ chức *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Nhập tên tổ chức"
                      {...field}
                      disabled={isProcessing}
                    />
                  </FormControl>
                  <FormDescription>
                    Tên tổ chức của bạn, tối đa 100 ký tự
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Mã tổ chức */}
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mã tổ chức *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="VD: ABC_ORG-01"
                      {...field}
                      disabled={mode === 'update' || isProcessing}
                    />
                  </FormControl>
                  <FormDescription>
                    Mã định danh tổ chức (chỉ chữ hoa, số, dấu gạch dưới và gạch ngang). Không thể thay đổi sau khi tạo.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Mô tả */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mô tả</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Nhập mô tả về tổ chức..."
                      rows={4}
                      {...field}
                      value={field.value || ''}
                      disabled={isProcessing}
                    />
                  </FormControl>
                  <FormDescription>
                    Mô tả chi tiết về tổ chức của bạn, tối đa 500 ký tự
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Owner ID (chỉ hiển thị khi tạo mới) */}
            {mode === 'create' && (
              <FormField
                control={form.control}
                name="ownerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ID chủ sở hữu *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nhập UUID của chủ sở hữu"
                        {...field}
                        disabled={isProcessing}
                      />
                    </FormControl>
                    <FormDescription>
                      UUID của người sẽ sở hữu tổ chức này
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              {onCancel && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  disabled={isProcessing}
                >
                  Hủy
                </Button>
              )}
              <Button
                type="submit"
                disabled={isProcessing}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Đang xử lý...
                  </>
                ) : (
                  submitText || (mode === 'create' ? 'Tạo tổ chức' : 'Cập nhật tổ chức')
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}

interface RestaurantFormProps {
  mode?: 'create' | 'update';
  initialValues?: Partial<Restaurant>;
  onSuccess?: (data: Restaurant) => void;
  onCancel?: () => void;
  submitText?: string;
  isLoading?: boolean;
}

export function RestaurantForm({
  mode = 'create',
  initialValues,
  onSuccess,
  onCancel,
  submitText,
  isLoading = false,
}: RestaurantFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditingManager, setIsEditingManager] = useState(mode === 'create');

  type RestaurantFormValues = CreateRestaurant | UpdateRestaurant;

  const schema = mode === 'create' ? CreateRestaurantSchema : UpdateRestaurantSchema;

  // RTK Query hooks
  const [createRestaurant, { isLoading: isCreatingRestaurant }] = useCreateRestaurantMutation?.() || [null, { isLoading: false }];
  const [updateRestaurantMut, { isLoading: isUpdatingRestaurant }] = useUpdateRestaurantMutation?.() || [null, { isLoading: false }];
  const { data: users = [], isLoading: isLoadingUsers } = useGetAllUsersQuery();

  const form = useForm<RestaurantFormValues>({
    resolver: zodResolver(schema as any),
    defaultValues: (mode === 'create'
      ? {
        name: initialValues?.name || '',
        code: initialValues?.code || '',
        address: initialValues?.address || '',
        description: initialValues?.description || '',
        phoneNumber: initialValues?.phoneNumber || '',
        email: initialValues?.email || '',
        managerId: initialValues?.managerId || '',
        logoUrl: initialValues?.logoUrl || undefined,
        coverUrl: initialValues?.coverUrl || undefined,
        organizationId: initialValues?.organizationId || '',
        chainId: initialValues?.chainId || '',
        status: initialValues?.status || 'active',
        timezone: initialValues?.timezone || 'Asia/Ho_Chi_Minh',
      }
      : {
        name: initialValues?.name,
        code: initialValues?.code,
        address: initialValues?.address,
        description: initialValues?.description,
        phoneNumber: initialValues?.phoneNumber,
        email: initialValues?.email,
        managerId: initialValues?.managerId || '',
        logoUrl: initialValues?.logoUrl || undefined,
        coverUrl: initialValues?.coverUrl || undefined,
        chainId: initialValues?.chainId,
        status: initialValues?.status,
        timezone: initialValues?.timezone,
      }) as any,
    mode: 'onBlur',
  });

  const onSubmit = async (data: RestaurantFormValues) => {
    try {
      setIsSubmitting(true);

      if (mode === 'create' && createRestaurant) {
        const result = await createRestaurant(data).unwrap();
        toast.success('Nhà hàng đã được tạo thành công!');
        if (onSuccess) {
          const payload = unwrapApiData<Restaurant>(result) || result;
          onSuccess(payload);
        }
      } else if (mode === 'update' && updateRestaurantMut && initialValues?.id) {
        const result = await updateRestaurantMut({
          id: initialValues.id,
          data: data,
        }).unwrap();
        toast.success('Nhà hàng đã được cập nhật thành công!');
        if (onSuccess) {
          const payload = unwrapApiData<Restaurant>(result) || result;
          onSuccess(payload);
        }
      }
    } catch (error: any) {
      console.error('Error submitting restaurant:', error);
      toast.error(error?.message || 'Có lỗi xảy ra');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isProcessing = isLoading || isSubmitting || isCreatingRestaurant || isUpdatingRestaurant;
  const managerIdValue = form.watch("managerId" as any);
  const managerUser = React.useMemo(
    () => users.find((user: User) => user.id === managerIdValue),
    [users, managerIdValue]
  );
  const managerLabel = managerUser?.fullName || managerUser?.email || managerIdValue || "Chưa chọn quản lý";
  const restaurantNameValue = form.watch("name" as any) || initialValues?.name || "";
  const logoUrlValue = form.watch("logoUrl" as any) || "";
  const coverUrlValue = form.watch("coverUrl" as any) || "";
  const getInitials = (value: string) => {
    if (!value) return "NH";
    const words = value.trim().split(/\s+/);
    const initials = words.slice(0, 2).map((part) => part[0]).join("");
    return initials.toUpperCase();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            {/*<CardTitle>*/}
            {/*  {mode === 'create' ? 'Tạo nhà hàng mới' : 'Cập nhật nhà hàng'}*/}
            {/*</CardTitle>*/}
            {/*<CardDescription>*/}
            {/*  {mode === 'create'*/}
            {/*    ? 'Vui lòng điền đầy đủ thông tin để tạo nhà hàng mới'*/}
            {/*    : 'Cập nhật thông tin chi tiết của nhà hàng'}*/}
            {/*</CardDescription>*/}

            <div className="space-y-2">
              <div className="flex flex-col gap-4 rounded-md border border-dashed p-4 sm:flex-row sm:items-center sm:gap-6">
                <Avatar className="h-24 w-24 rounded-md border">
                  <AvatarImage src={logoUrlValue || undefined} alt={restaurantNameValue || "Restaurant"} />
                  <AvatarFallback className="rounded-md text-lg">
                    {getInitials(restaurantNameValue)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-1 flex-col gap-3">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Logo nhà hàng</p>
                    <p className="text-xs text-muted-foreground">
                      Ảnh sẽ hiển thị dạng avatar trên các màn hình quản lý.
                    </p>
                  </div>
                  <FileUploadDemo
                    bucketName="demo"
                    path="restaurant/logo"
                    allowedMimeTypes={['image/*']}
                    maxFiles={1}
                    maxFileSize={1000 * 1000 * 10}
                    className="w-full"
                    autoUpload
                    onUploadComplete={(publicUrls) => {
                      const [publicUrl] = publicUrls;
                      if (publicUrl) {
                        form.setValue("logoUrl" as any, publicUrl, { shouldDirty: true, shouldValidate: true });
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
                              form.setValue("logoUrl" as any, mode === 'create' ? undefined : null, {
                                shouldDirty: true,
                                shouldValidate: true,
                              });
                            }}
                            disabled={isProcessing || loading || !logoUrlValue}
                          >
                            Xóa ảnh
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Chấp nhận JPG, PNG, WEBP. Tối đa 10MB.
                        </p>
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
                    name="logoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input type="hidden" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid grid-cols-4 gap-6">
              {/* Tên nhà hàng */}
              <div className="grid col-span-3">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tên nhà hàng *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Nhập tên nhà hàng"
                          {...field}
                          disabled={isProcessing}
                        />
                      </FormControl>
                      <FormDescription>
                        Tên nhà hàng của bạn, tối đa 100 ký tự
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Mã nhà hàng */}
              <div className="grid col-span-1">
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mã nhà hàng *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="VD: REST-001"
                          {...field}
                          disabled={mode === 'update' || isProcessing}
                        />
                      </FormControl>
                      <FormDescription>
                        Mã định danh nhà hàng.
                        {/*Không thể thay đổi sau khi tạo.*/}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-6 gap-4">
              {/* Địa chỉ */}
              <div className="grid col-span-3">
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Địa chỉ *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Nhập địa chỉ"
                          {...field}
                          disabled={isProcessing}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Email */}
              <div className="grid col-span-2">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Nhập email"
                          type="email"
                          {...field}
                          value={field.value || ''}
                          disabled={isProcessing}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Số điện thoại */}
              <div className="grid col-span-1">
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Số điện thoại</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Nhập số điện thoại"
                          {...field}
                          value={field.value || ''}
                          disabled={isProcessing}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div className="grid col-span-3">
                {/* Quản lý */}
                {mode === 'create' ? (
                  <FormField
                    control={form.control}
                    name="managerId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quản lý *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="w-full" disabled={isProcessing}>
                              <SelectValue placeholder="Chọn quản lý" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="w-full">
                            {isLoadingUsers ? (
                              <SelectItem value="loading" disabled>
                                Đang tải...
                              </SelectItem>
                            ) : users.length === 0 ? (
                              <SelectItem value="empty" disabled>
                                Không có người dùng
                              </SelectItem>
                            ) : (
                              users.map((user: User) => (
                                <SelectItem key={user.id} value={user.id}>
                                  {/*<div className="flex items-center gap-2">*/}
                                  {/*  <Avatar className="h-6 w-6 rounded-md">*/}
                                  {/*    <AvatarImage src={user.avatarUrl || undefined} alt={user.fullName || user.email} />*/}
                                  {/*    <AvatarFallback className="rounded-md text-[10px]">*/}
                                  {/*      {getInitials(user.fullName || user.email || "QL")}*/}
                                  {/*    </AvatarFallback>*/}
                                  {/*  </Avatar>*/}
                                  {/*  <div className="flex flex-col">*/}
                                  {/*    <span className="text-sm font-medium">{user.fullName || "Chưa có tên"}</span>*/}
                                  {/*    <span className="text-xs text-muted-foreground">{user.email}</span>*/}
                                  {/*  </div>*/}
                                  {/*</div>*/}
                                  {user.fullName || "Chưa có tên"}
                                  {" | "}
                                  {user.email || "Email"}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : (
                  <div className="grid grid-cols-5 gap-4">
                    <div className="grid col-span-4 space-y-2">
                      <FormLabel>Quản lý</FormLabel>
                      {!isEditingManager && (
                        <div className="flex items-center gap-2">
                          <Input value={managerLabel} readOnly />
                        </div>
                      )}
                      {isEditingManager && (
                        <FormField
                          control={form.control}
                          name="managerId"
                          render={({ field }) => (
                            <FormItem>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="w-full" disabled={isProcessing}>
                                    <SelectValue placeholder="Chọn quản lý" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="w-full">
                                  {isLoadingUsers ? (
                                    <SelectItem value="loading" disabled>
                                      Đang tải...
                                    </SelectItem>
                                  ) : users.length === 0 ? (
                                    <SelectItem value="empty" disabled>
                                      Không có người dùng
                                    </SelectItem>
                                  ) : (
                                    users.map((user: User) => (
                                      <SelectItem key={user.id} value={user.id}>
                                        {/*<div className="flex items-center gap-2">*/}
                                        {/*  <Avatar className="h-6 w-6 rounded-md">*/}
                                        {/*    <AvatarImage src={user.avatarUrl || undefined} alt={user.fullName || user.email} />*/}
                                        {/*    <AvatarFallback className="rounded-md text-[10px]">*/}
                                        {/*      {getInitials(user.fullName || user.email || "QL")}*/}
                                        {/*    </AvatarFallback>*/}
                                        {/*  </Avatar>*/}
                                        {/*  <div className="flex flex-col">*/}
                                        {/*    <span className="text-sm font-medium">{user.fullName || "Chưa có tên"}</span>*/}
                                        {/*    <span className="text-xs text-muted-foreground">{user.email}</span>*/}
                                        {/*  </div>*/}
                                        {/*</div>*/}
                                        {user.fullName || "Chưa có tên"}
                                        {" | "}
                                        {user.email || "Email"}
                                        {/*<NavAvatar user={user} />*/}
                                        {/*<NavName user={user} />*/}
                                      </SelectItem>
                                    ))
                                  )}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </div>
                    <div className="grid col-span-1 items-end">
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => setIsEditingManager((prev) => !prev)}
                        disabled={isProcessing}
                      >
                        {isEditingManager ? "Hủy" : "Thay đổi"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
              <div className="grid col-span-1">
                {/* Trạng thái */}
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Trạng thái</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange} disabled={isProcessing}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Chọn trạng thái" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="w-full">
                          <SelectItem value="active">Hoạt động</SelectItem>
                          <SelectItem value="inactive">Không hoạt động</SelectItem>
                          <SelectItem value="maintenance">Bảo trì</SelectItem>
                          <SelectItem value="closed">Đóng cửa</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Mô tả */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mô tả</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Nhập mô tả về nhà hàng..."
                      rows={4}
                      {...field}
                      value={field.value || ''}
                      disabled={isProcessing}
                    />
                  </FormControl>
                  <FormDescription>
                    Mô tả chi tiết về nhà hàng, tối đa 500 ký tự
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <div className="space-y-1">
                <p className="text-sm font-medium">Ảnh cover</p>
                <p className="text-xs text-muted-foreground">
                  Ảnh bìa hiển thị trên trang giới thiệu nhà hàng.
                </p>
              </div>
              <div className="h-40 w-full overflow-hidden rounded-md border bg-muted">
                {coverUrlValue ? (
                  <img
                    src={coverUrlValue}
                    alt={restaurantNameValue || "Restaurant cover"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    Chưa có ảnh cover
                  </div>
                )}
              </div>
              <FileUploadDemo
                bucketName="demo"
                path="restaurant/cover"
                allowedMimeTypes={['image/*']}
                maxFiles={1}
                maxFileSize={1000 * 1000 * 10}
                className="w-full"
                autoUpload
                onUploadComplete={(publicUrls) => {
                  const [publicUrl] = publicUrls;
                  if (publicUrl) {
                    form.setValue("coverUrl" as any, publicUrl, { shouldDirty: true, shouldValidate: true });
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
                          form.setValue("coverUrl" as any, mode === 'create' ? undefined : null, {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                        }}
                        disabled={isProcessing || loading || !coverUrlValue}
                      >
                        Xóa ảnh
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Chấp nhận JPG, PNG, WEBP. Tối đa 10MB.
                    </p>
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
                name="coverUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input type="hidden" {...field} value={field.value || ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">

              {/* Timezone */}
              <FormField
                control={form.control}
                name="timezone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Múi giờ</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Asia/Ho_Chi_Minh"
                        {...field}
                        value={field.value || ''}
                        disabled={isProcessing}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Organization ID (chỉ khi tạo) */}
            {mode === 'create' && (
              <FormField
                control={form.control}
                name="organizationId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ID Tổ chức *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nhập UUID tổ chức"
                        {...field}
                        disabled={isProcessing}
                      />
                    </FormControl>
                    <FormDescription>
                      UUID của tổ chức chứa nhà hàng này
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              {onCancel && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  disabled={isProcessing}
                >
                  Hủy
                </Button>
              )}
              <Button
                type="submit"
                disabled={isProcessing}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Đang xử lý...
                  </>
                ) : (
                  submitText || (mode === 'create' ? 'Tạo nhà hàng' : 'Cập nhật nhà hàng')
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}

interface OrganizationMembershipFormProps {
  mode?: 'create' | 'update';
  organizationId?: string;
  initialValues?: Partial<OrganizationMembership>;
  onSuccess?: (data: OrganizationMembership) => void;
  onCancel?: () => void;
  submitText?: string;
  isLoading?: boolean;
}

export function OrganizationMembershipForm({
  mode = 'create',
  organizationId,
  initialValues,
  onSuccess,
  onCancel,
  submitText,
  isLoading = false,
}: OrganizationMembershipFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  type MembershipFormValues = CreateOrganizationMembership | UpdateOrganizationMembership;

  const schema = mode === 'create' ? CreateOrganizationMembershipSchema : UpdateOrganizationMembershipSchema;

  const [createMembership, { isLoading: isCreating }] = useCreateOrganizationMembershipMutation?.() || [null, { isLoading: false }];
  const [updateMembership, { isLoading: isUpdating }] = useUpdateOrganizationMembershipMutation?.() || [null, { isLoading: false }];

  const form = useForm<MembershipFormValues>({
    resolver: zodResolver(schema as any),
    defaultValues: (mode === 'create'
      ? {
          organizationId: organizationId || initialValues?.organizationId || '',
          userId: initialValues?.userId || '',
          role: initialValues?.role || 'member',
        }
      : {
          role: initialValues?.role || 'member',
        }) as any,
    mode: 'onBlur',
  });

  const onSubmit = async (data: MembershipFormValues) => {
    try {
      setIsSubmitting(true);

      if (mode === 'create' && createMembership) {
        const payload = {
          ...(data as CreateOrganizationMembership),
          organizationId:
            (data as CreateOrganizationMembership).organizationId ||
            organizationId ||
            initialValues?.organizationId ||
            '',
        };

        if (!payload.organizationId) {
          toast.error('Thiếu ID tổ chức');
          return;
        }

        const result = await createMembership(payload).unwrap();
        toast.success('Thêm thành viên thành công!');
        const output = unwrapApiData<OrganizationMembership>(result) || result;
        onSuccess?.(output);
      } else if (mode === 'update' && updateMembership && initialValues?.id) {
        const result = await updateMembership({
          id: initialValues.id,
          data,
        }).unwrap();
        toast.success('Cập nhật thành viên thành công!');
        const output = unwrapApiData<OrganizationMembership>(result) || result;
        onSuccess?.(output);
      }
    } catch (error: any) {
      console.error('Error submitting membership:', error);
      toast.error(error?.message || 'Có lỗi xảy ra');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isProcessing = isLoading || isSubmitting || isCreating || isUpdating;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>
              {mode === 'create' ? 'Thêm thành viên' : 'Cập nhật thành viên'}
            </CardTitle>
            <CardDescription>
              {mode === 'create'
                ? 'Thêm người dùng vào tổ chức với vai trò phù hợp'
                : 'Cập nhật vai trò thành viên trong tổ chức'}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {mode === 'create' && (
              <>
                <FormField
                  control={form.control}
                  name="organizationId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ID tổ chức *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Nhập UUID tổ chức"
                          {...field}
                          disabled={isProcessing || !!organizationId}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="userId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ID người dùng *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Nhập UUID người dùng"
                          {...field}
                          disabled={isProcessing}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}

            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vai trò *</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange} disabled={isProcessing}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn vai trò" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="admin">Quản trị</SelectItem>
                      <SelectItem value="member">Thành viên</SelectItem>
                      <SelectItem value="guest">Khách</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-4 pt-4">
              {onCancel && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  disabled={isProcessing}
                >
                  Hủy
                </Button>
              )}
              <Button
                type="submit"
                disabled={isProcessing}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Đang xử lý...
                  </>
                ) : (
                  submitText || (mode === 'create' ? 'Thêm thành viên' : 'Cập nhật')
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}

interface RestaurantChainFormProps {
  mode?: 'create' | 'update';
  organizationId?: string;
  initialValues?: Partial<RestaurantChain>;
  onSuccess?: (data: RestaurantChain) => void;
  onCancel?: () => void;
  submitText?: string;
  isLoading?: boolean;
}

export function RestaurantChainForm({
  mode = 'create',
  organizationId,
  initialValues,
  onSuccess,
  onCancel,
  submitText,
  isLoading = false,
}: RestaurantChainFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  type ChainFormValues = CreateRestaurantChain | UpdateRestaurantChain;

  const schema = mode === 'create' ? CreateRestaurantChainSchema : UpdateRestaurantChainSchema;

  const [createChain, { isLoading: isCreating }] = useCreateRestaurantChainMutation?.() || [null, { isLoading: false }];
  const [updateChain, { isLoading: isUpdating }] = useUpdateRestaurantChainMutation?.() || [null, { isLoading: false }];

  const form = useForm<ChainFormValues>({
    resolver: zodResolver(schema as any),
    defaultValues: (mode === 'create'
      ? {
          name: initialValues?.name || '',
          description: initialValues?.description || '',
          logoUrl: initialValues?.logoUrl || '',
          organizationId: organizationId || initialValues?.organizationId || '',
        }
      : {
          name: initialValues?.name,
          description: initialValues?.description,
          logoUrl: initialValues?.logoUrl,
        }) as any,
    mode: 'onBlur',
  });

  const onSubmit = async (data: ChainFormValues) => {
    try {
      setIsSubmitting(true);

      if (mode === 'create' && createChain) {
        const payload = {
          ...(data as CreateRestaurantChain),
          organizationId:
            (data as CreateRestaurantChain).organizationId ||
            organizationId ||
            initialValues?.organizationId ||
            '',
        };

        if (!payload.organizationId) {
          toast.error('Thiếu ID tổ chức');
          return;
        }

        const result = await createChain(payload).unwrap();
        toast.success('Chuỗi nhà hàng đã được tạo!');
        const output = unwrapApiData<RestaurantChain>(result) || result;
        onSuccess?.(output);
      } else if (mode === 'update' && updateChain && initialValues?.id) {
        const result = await updateChain({
          id: initialValues.id,
          data,
        }).unwrap();
        toast.success('Chuỗi nhà hàng đã được cập nhật!');
        const output = unwrapApiData<RestaurantChain>(result) || result;
        onSuccess?.(output);
      }
    } catch (error: any) {
      console.error('Error submitting restaurant chain:', error);
      toast.error(error?.message || 'Có lỗi xảy ra');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isProcessing = isLoading || isSubmitting || isCreating || isUpdating;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>
              {mode === 'create' ? 'Tạo chuỗi nhà hàng' : 'Cập nhật chuỗi nhà hàng'}
            </CardTitle>
            <CardDescription>
              {mode === 'create'
                ? 'Thêm chuỗi nhà hàng mới vào tổ chức'
                : 'Chỉnh sửa thông tin chuỗi nhà hàng'}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên chuỗi *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="VD: Waddles Group"
                      {...field}
                      disabled={isProcessing}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mô tả</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Mô tả chuỗi nhà hàng..."
                      rows={3}
                      {...field}
                      value={field.value || ''}
                      disabled={isProcessing}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="logoUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Logo URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/logo.png"
                      type="url"
                      {...field}
                      value={field.value || ''}
                      disabled={isProcessing}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {mode === 'create' && (
              <FormField
                control={form.control}
                name="organizationId"
                render={({ field }) => (
                <FormItem>
                  <FormLabel>ID tổ chức *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Nhập UUID tổ chức"
                      {...field}
                      disabled={isProcessing || !!organizationId}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            )}

            <div className="flex gap-4 pt-4">
              {onCancel && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  disabled={isProcessing}
                >
                  Hủy
                </Button>
              )}
              <Button
                type="submit"
                disabled={isProcessing}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Đang xử lý...
                  </>
                ) : (
                  submitText || (mode === 'create' ? 'Tạo chuỗi' : 'Cập nhật')
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}
