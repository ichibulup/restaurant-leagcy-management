"use client";

import React, { useCallback } from "react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/element/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FileUploadDemo } from "@/components/form/upload/demo";
import { CreateUserSchema, UpdateUserSchema } from "@/schemas/user";
import { useOrganization } from "@/hooks/use-organization";
import { useCallbackMutation, useGetAllRestaurantsQuery, useGetMeQuery, useUpdateUserMutation } from "@/state/api";
import { formatCurrency, formatDateTime, unwrapApiData } from "@/lib/utils/formatters";
import { cn } from "@/lib/utils";
import {
  AuthProvider,
  User,
  UserActivityStatus,
  UserRole,
  UserStatus,
} from "@/lib/interfaces";
import { toast } from "sonner";
import { CalendarIcon } from "lucide-react";

export interface UserFormProps {
  mode?: "create" | "update";
  initialValues?: Partial<User>;
  onSuccess?: (data: User | z.infer<typeof CreateUserSchema>) => void;
  onCancel?: () => void;
  submitText?: string;
  isLoading?: boolean;
}

const roleLabels: Record<UserRole, string> = {
  [UserRole.customer]: "Khách hàng",
  [UserRole.staff]: "Nhân viên",
  [UserRole.manager]: "Quản lý",
  [UserRole.admin]: "Quản trị",
  [UserRole.master]: "Tổng quản",
  [UserRole.delivery]: "Giao hàng",
  [UserRole.supplier]: "Nhà cung cấp",
  [UserRole.warehouse]: "Kho",
};

const statusLabels: Record<UserStatus, string> = {
  [UserStatus.active]: "Hoạt động",
  [UserStatus.inactive]: "Không hoạt động",
  [UserStatus.banned]: "Bị khóa",
  [UserStatus.suspended]: "Tạm dừng",
  [UserStatus.pendingVerification]: "Chờ xác thực",
  [UserStatus.locked]: "Đã khóa",
  [UserStatus.onLeave]: "Nghỉ phép",
};

const activityLabels: Record<UserActivityStatus, string> = {
  [UserActivityStatus.available]: "Sẵn sàng",
  [UserActivityStatus.busy]: "Bận",
  [UserActivityStatus.doNotDisturb]: "Không làm phiền",
  [UserActivityStatus.away]: "Vắng mặt",
  [UserActivityStatus.offline]: "Ngoại tuyến",
  [UserActivityStatus.invisible]: "Ẩn",
};

const providerLabels: Record<AuthProvider, string> = {
  [AuthProvider.google]: "Google",
  [AuthProvider.facebook]: "Facebook",
  [AuthProvider.apple]: "Apple",
  [AuthProvider.microsoft]: "Microsoft",
  [AuthProvider.github]: "GitHub",
  [AuthProvider.discord]: "Discord",
  [AuthProvider.email]: "Email",
  [AuthProvider.phone]: "Số điện thoại",
  [AuthProvider.magicLink]: "Magic Link",
};

const creatableRoles: UserRole[] = [
  UserRole.manager,
  UserRole.staff,
  UserRole.delivery,
  UserRole.warehouse,
  UserRole.customer,
];

const normalizeEmpty = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }
  return value;
};

const formatOptionalDate = (value?: Date | string | null) => {
  if (!value) return "-";
  const dateValue = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(dateValue.getTime())) return "-";
  return formatDateTime({ date: dateValue });
};

const formatOptionalCurrency = (value?: number | string | null) =>
  formatCurrency({ value: value ?? 0 });

const informationSchema = z.object({
  firstName: z.preprocess(normalizeEmpty, z.string().optional().nullable()),
  lastName: z.preprocess(normalizeEmpty, z.string().optional().nullable()),
  username: z.preprocess(normalizeEmpty, z.string().optional().nullable()),
  phoneCode: z.preprocess(normalizeEmpty, z.string().max(8).optional().nullable()),
  phoneNumber: z.preprocess(normalizeEmpty, z.string().max(20).optional().nullable()),
  gender: z.preprocess(normalizeEmpty, z.string().optional().nullable()),
  dateOfBirth: z.preprocess(normalizeEmpty, z.date().optional().nullable()),
  avatarUrl: z.preprocess(normalizeEmpty, z.string().url().optional().nullable()),
});

type InformationValues = z.infer<typeof informationSchema>;

export function UserForm({
  mode = "create",
  initialValues,
  onSuccess,
  onCancel,
  submitText,
  isLoading = false,
}: UserFormProps) {
  const schema = mode === "create" ? CreateUserSchema : UpdateUserSchema;
  const roleOptions = mode === "create" ? creatableRoles : Object.values(UserRole);
  const { organizationId } = useOrganization();
  const { data: restaurants = [] } = useGetAllRestaurantsQuery(undefined, {
    skip: mode !== "create",
  });

  const baseDefaults = {
    ...(mode === "create" ? { email: initialValues?.email ?? "" } : {}),
    username: initialValues?.username ?? undefined,
    fullName: initialValues?.fullName ?? undefined,
    firstName: initialValues?.firstName ?? undefined,
    lastName: initialValues?.lastName ?? undefined,
    phoneCode: initialValues?.phoneCode ?? undefined,
    phoneNumber: initialValues?.phoneNumber ?? undefined,
    avatarUrl: initialValues?.avatarUrl ?? undefined,
    role: initialValues?.role ?? UserRole.customer,
    status: initialValues?.status ?? UserStatus.active,
    activityStatus: initialValues?.activityStatus ?? UserActivityStatus.available,
  };

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema as any),
    defaultValues: (mode === "create"
      ? baseDefaults
      : { ...baseDefaults, id: initialValues?.id ?? "" }) as z.infer<typeof schema>,
    mode: "onBlur",
  });

  const organizationRestaurants = React.useMemo(() => {
    if (!organizationId) return [];
    return restaurants.filter((restaurant) => restaurant.organizationId === organizationId);
  }, [organizationId, restaurants]);

  const selectedRole = form.watch("role");
  const shouldSelectRestaurant =
    mode === "create" && (selectedRole ?? UserRole.customer) !== UserRole.customer;

  const onSubmit = (data: z.infer<typeof schema>) => {
    if (onSuccess) {
      onSuccess(data as User);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Hủy
          </Button>
          <Button type="submit" disabled={isLoading} className="min-w-[120px]">
            {submitText || (mode === "create" ? "Tạo người dùng" : "Cập nhật")}
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Thông tin người dùng</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {mode === "create" && (
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email *</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="email@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {shouldSelectRestaurant && (
              <FormField
                control={form.control}
                name="restaurantId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nhà hàng</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value ?? ""}
                      disabled={!organizationId || organizationRestaurants.length === 0}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn nhà hàng" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {organizationRestaurants.map((restaurant) => (
                          <SelectItem key={restaurant.id} value={restaurant.id}>
                            {restaurant.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Họ và tên</FormLabel>
                  <FormControl>
                    <Input placeholder="Nguyễn Văn A" {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên đăng nhập</FormLabel>
                  <FormControl>
                    <Input placeholder="username" {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Số điện thoại</FormLabel>
                  <FormControl>
                    <Input placeholder="0123456789" {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="avatarUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Avatar URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://..." {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quyền & trạng thái</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vai trò</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                  <SelectValue placeholder="Chọn vai trò" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {roleOptions.map((role) => (
                  <SelectItem key={role} value={role}>
                    {roleLabels[role]}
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
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Trạng thái</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn trạng thái" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.values(UserStatus).map((status) => (
                        <SelectItem key={status} value={status}>
                          {statusLabels[status]}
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
              name="activityStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hoạt động</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn trạng thái" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.values(UserActivityStatus).map((status) => (
                        <SelectItem key={status} value={status}>
                          {activityLabels[status]}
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
      </form>
    </Form>
  );
}

const useCurrentUser = () => {
  const { data, isLoading, refetch } = useGetMeQuery();
  return {
    currentUser: unwrapApiData<User>(data),
    isLoading,
    refetch,
  };
};

export function InformationForm() {
  const { currentUser, isLoading: isLoadingMe, refetch } = useCurrentUser();
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();
  const [callback, { isLoading, error }] = useCallbackMutation();

  const defaultValues = React.useMemo<InformationValues>(() => ({
    firstName: currentUser?.firstName ?? "",
    lastName: currentUser?.lastName ?? "",
    username: currentUser?.username ?? "",
    phoneCode: currentUser?.phoneCode ?? "",
    phoneNumber: currentUser?.phoneNumber ?? "",
    gender: currentUser?.gender ?? "",
    dateOfBirth: currentUser?.dateOfBirth ? new Date(currentUser.dateOfBirth) : undefined,
    avatarUrl: currentUser?.avatarUrl ?? "",
  }), [currentUser]);

  const form = useForm<InformationValues>({
    resolver: zodResolver(informationSchema as any),
    defaultValues,
    mode: "onBlur",
  });

  React.useEffect(() => {
    if (currentUser) {
      form.reset(defaultValues);
    }
  }, [currentUser, defaultValues, form]);

  const avatarUrlValue = form.watch("avatarUrl") || "";
  const isProcessing = isLoadingMe || isUpdating;
  const initialsSource = currentUser?.fullName || currentUser?.email || "U";
  const initials = initialsSource
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const providers = currentUser?.providers ?? [];
  const roleLabel = currentUser?.role ? roleLabels[currentUser.role] : "-";
  const statusLabel = currentUser?.status ? statusLabels[currentUser.status] : "-";
  const activityLabel = currentUser?.activityStatus ? activityLabels[currentUser.activityStatus] : "-";
  const lastProviderLabel = currentUser?.lastProvider
    ? providerLabels[currentUser.lastProvider]
    : "-";

  const handleReset = () => {
    form.reset(defaultValues);
  };

  const onSubmit = async (values: InformationValues) => {
    if (!currentUser?.id) {
      toast.error("Không tìm thấy người dùng.");
      return;
    }

    const firstName = values.firstName ?? undefined;
    const lastName = values.lastName ?? undefined;
    const fullName =
      [firstName, lastName].filter(Boolean).join(" ").trim() || undefined;

    const payload = {
      firstName,
      lastName,
      fullName,
      username: values.username ?? undefined,
      phoneCode: values.phoneCode ?? undefined,
      phoneNumber: values.phoneNumber ?? undefined,
      gender: values.gender ?? undefined,
      dateOfBirth: values.dateOfBirth ? values.dateOfBirth.toISOString() : null,
      avatarUrl: values.avatarUrl ?? null,
    };

    try {
      await updateUser({ id: currentUser.id, data: payload }).unwrap();
      await callback().unwrap();
      toast.success("Cập nhật thông tin thành công.");
      refetch();
    } catch (error: any) {
      toast.error(error?.message || "Không thể cập nhật thông tin.");
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            {/*<CardTitle>Thông tin tài khoản</CardTitle>*/}
            {/*<CardDescription>Cập nhật hồ sơ và thông tin liên hệ cá nhân.</CardDescription>*/}
            <Avatar className="h-24 w-24 rounded-md border">
              <AvatarImage src={avatarUrlValue || undefined} alt={currentUser?.fullName || "Avatar"} />
              <AvatarFallback className="rounded-md text-lg">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <FileUploadDemo
                bucketName="public"
                path="avatars"
                allowedMimeTypes={["image/*"]}
                maxFiles={1}
                maxFileSize={1000 * 1000 * 5}
                className="w-full"
                autoUpload
                onUploadComplete={(publicUrls) => {
                  const [publicUrl] = publicUrls;
                  if (publicUrl) {
                    form.setValue("avatarUrl", publicUrl, { shouldDirty: true, shouldValidate: true });
                  }
                }}
                render={({ open, loading, errors, setErrors, setFiles, files }) => (
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <Button type="button" onClick={open} disabled={isProcessing || loading}>
                        Tải ảnh lên
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setFiles([]);
                          setErrors([]);
                          form.setValue("avatarUrl", currentUser?.avatarUrl ?? null, {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                        }}
                        disabled={isProcessing || loading}
                      >
                        Đặt lại
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Cho phép JPG, PNG, WEBP. Tối đa 5MB.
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
                name="avatarUrl"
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
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Họ</FormLabel>
                    <FormControl>
                      <Input placeholder="Nguyễn" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tên</FormLabel>
                    <FormControl>
                      <Input placeholder="Văn A" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tên đăng nhập</FormLabel>
                    <FormControl>
                      <Input placeholder="username" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid gap-2">
                <Label>Email</Label>
                <Input type="email" value={currentUser?.email ?? ""} disabled />
              </div>
              <FormField
                control={form.control}
                name="phoneCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mã quốc gia</FormLabel>
                    <FormControl>
                      <Input placeholder="+84" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Số điện thoại</FormLabel>
                    <FormControl>
                      <Input placeholder="0123456789" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Giới tính</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? ""}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn giới tính" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="male">Nam</SelectItem>
                        <SelectItem value="female">Nữ</SelectItem>
                        <SelectItem value="other">Khác</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dateOfBirth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ngày sinh</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            type="button"
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? (
                              format(field.value as Date, "PPP", { locale: vi })
                            ) : (
                              <span>Chọn ngày</span>
                            )}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value ?? undefined}
                          onSelect={field.onChange}
                          locale={vi}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Accordion
              type="multiple"
              defaultValue={["status"]}
              className="rounded-md border bg-muted/30"
            >
              <AccordionItem value="status" className="border-border">
                <AccordionTrigger className="px-4">Trạng thái</AccordionTrigger>
                <AccordionContent className="px-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <Label>Vai trò</Label>
                      <div className="mt-2">
                        <Badge variant="secondary">{roleLabel}</Badge>
                      </div>
                    </div>
                    <div>
                      <Label>Trạng thái</Label>
                      <div className="mt-2">
                        <Badge variant="secondary">{statusLabel}</Badge>
                      </div>
                    </div>
                    <div>
                      <Label>Hoạt động</Label>
                      <div className="mt-2">
                        <Badge variant="outline">{activityLabel}</Badge>
                      </div>
                    </div>
                    <div className="flex items-center justify-between rounded-md border bg-background px-3 py-2">
                      <Label>Trực tuyến</Label>
                      <Switch checked={Boolean(currentUser?.isOnline)} disabled />
                    </div>
                    <div className="grid gap-1">
                      <Label>Hoạt động gần nhất</Label>
                      <Input value={formatOptionalDate(currentUser?.lastActivityAt)} disabled />
                    </div>
                    <div className="grid gap-1">
                      <Label>Gần nhất truy cập</Label>
                      <Input value={formatOptionalDate(currentUser?.lastSeenAt)} disabled />
                    </div>
                    <div className="grid gap-1">
                      <Label>Đăng nhập gần nhất</Label>
                      <Input value={formatOptionalDate(currentUser?.lastSignInAt)} disabled />
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="stats" className="border-border">
                <AccordionTrigger className="px-4">Thống kê</AccordionTrigger>
                <AccordionContent className="px-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="grid gap-1">
                      <Label>Điểm tích lũy</Label>
                      <Input value={currentUser?.loyaltyPoints ?? 0} disabled />
                    </div>
                    <div className="grid gap-1">
                      <Label>Tổng đơn hàng</Label>
                      <Input value={currentUser?.totalOrders ?? 0} disabled />
                    </div>
                    <div className="grid gap-1">
                      <Label>Tổng chi tiêu</Label>
                      <Input value={formatOptionalCurrency(currentUser?.totalSpent ?? 0)} disabled />
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="verification" className="border-border">
                <AccordionTrigger className="px-4">Xác thực</AccordionTrigger>
                <AccordionContent className="px-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="grid gap-1">
                      <Label>Email đã chuẩn hóa</Label>
                      <Input value={currentUser?.emailNormalized ?? "-"} disabled />
                    </div>
                    <div className="grid gap-1">
                      <Label>Email xác thực</Label>
                      <Input value={formatOptionalDate(currentUser?.emailVerifiedAt)} disabled />
                    </div>
                    <div className="grid gap-1">
                      <Label>SĐT xác thực</Label>
                      <Input value={formatOptionalDate(currentUser?.phoneVerifiedAt)} disabled />
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="integrations" className="border-border">
                <AccordionTrigger className="px-4">Tích hợp</AccordionTrigger>
                <AccordionContent className="px-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <Label>Nhà cung cấp đăng nhập</Label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {providers.length > 0 ? (
                          providers.map((provider) => (
                            <Badge key={provider} variant="outline">
                              {providerLabels[provider]}
                            </Badge>
                          ))
                        ) : (
                          <Badge variant="outline">Chưa liên kết</Badge>
                        )}
                      </div>
                    </div>
                    <div>
                      <Label>Nhà cung cấp gần nhất</Label>
                      <div className="mt-2">
                        <Badge variant="outline">{lastProviderLabel}</Badge>
                      </div>
                    </div>
                    <div className="grid gap-1">
                      <Label>Supabase User ID</Label>
                      <Input value={currentUser?.supabaseUserId ?? "-"} disabled />
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="system" className="border-border">
                <AccordionTrigger className="px-4">Hệ thống</AccordionTrigger>
                <AccordionContent className="px-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="grid gap-1">
                      <Label>User ID</Label>
                      <Input value={currentUser?.id ?? "-"} disabled />
                    </div>
                    <div className="grid gap-1">
                      <Label>Họ tên hiển thị</Label>
                      <Input value={currentUser?.fullName ?? "-"} disabled />
                    </div>
                    <div className="grid gap-1">
                      <Label>Avatar URL</Label>
                      <Input value={currentUser?.avatarUrl ?? "-"} disabled />
                    </div>
                    <div className="grid gap-1">
                      <Label>Image URL</Label>
                      <Input value={currentUser?.imageUrl ?? "-"} disabled />
                    </div>
                    <div className="flex items-center justify-between rounded-md border bg-background px-3 py-2">
                      <Label>Có ảnh hệ thống</Label>
                      <Switch checked={Boolean(currentUser?.hasImage)} disabled />
                    </div>
                    <div className="flex items-center justify-between rounded-md border bg-background px-3 py-2">
                      <Label>Bật mật khẩu</Label>
                      <Switch checked={Boolean(currentUser?.passwordEnabled)} disabled />
                    </div>
                    <div className="grid gap-1">
                      <Label>Ngày tạo</Label>
                      <Input value={formatOptionalDate(currentUser?.createdAt)} disabled />
                    </div>
                    <div className="grid gap-1">
                      <Label>Cập nhật gần nhất</Label>
                      <Input value={formatOptionalDate(currentUser?.updatedAt)} disabled />
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
          <CardFooter className="flex flex-wrap justify-end gap-3">
            <Button type="button" variant="outline" onClick={handleReset} disabled={isProcessing}>
              Đặt lại
            </Button>
            <Button type="submit" disabled={isProcessing}>
              Lưu thay đổi
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}

export function SecuritySettingsPanel() {
  const { currentUser } = useCurrentUser();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Bảo mật tài khoản</CardTitle>
          <CardDescription>Cập nhật mật khẩu và thông tin xác thực quan trọng.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="grid gap-1">
            <Label>Mật khẩu hiện tại</Label>
            <Input type="password" placeholder="••••••••" />
          </div>
          <div className="grid gap-1">
            <Label>Mật khẩu mới</Label>
            <Input type="password" placeholder="••••••••" />
          </div>
          <div className="grid gap-1">
            <Label>Xác nhận mật khẩu</Label>
            <Input type="password" placeholder="••••••••" />
          </div>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="button">Cập nhật mật khẩu</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Trạng thái & quyền hệ thống</CardTitle>
          <CardDescription>Thiết lập bảo mật nâng cao và các quyền truy cập.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-1">
              <Label>Email xác thực</Label>
              <Input value={formatOptionalDate(currentUser?.emailVerifiedAt)} disabled />
            </div>
            <div className="grid gap-1">
              <Label>SĐT xác thực</Label>
              <Input value={formatOptionalDate(currentUser?.phoneVerifiedAt)} disabled />
            </div>
            <div className="grid gap-1">
              <Label>Chấp nhận điều khoản</Label>
              <Input value={formatOptionalDate(currentUser?.legalAcceptedAt)} disabled />
            </div>
            <div className="grid gap-1">
              <Label>Hết hạn khóa (giây)</Label>
              <Input value={currentUser?.lockoutExpiresInSeconds ?? "-"} disabled />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center justify-between rounded-md border bg-background px-3 py-2">
              <Label>2 lớp bảo mật</Label>
              <Switch checked={Boolean(currentUser?.twoFactorEnabled)} disabled />
            </div>
            <div className="flex items-center justify-between rounded-md border bg-background px-3 py-2">
              <Label>OTP</Label>
              <Switch checked={Boolean(currentUser?.totpEnabled)} disabled />
            </div>
            <div className="flex items-center justify-between rounded-md border bg-background px-3 py-2">
              <Label>Backup code</Label>
              <Switch checked={Boolean(currentUser?.backupCodeEnabled)} disabled />
            </div>
            <div className="flex items-center justify-between rounded-md border bg-background px-3 py-2">
              <Label>Tự xóa tài khoản</Label>
              <Switch checked={Boolean(currentUser?.deleteSelfEnabled)} disabled />
            </div>
            <div className="flex items-center justify-between rounded-md border bg-background px-3 py-2">
              <Label>Tạo tổ chức</Label>
              <Switch checked={Boolean(currentUser?.createOrganizationEnabled)} disabled />
            </div>
            <div className="grid gap-1">
              <Label>Giới hạn tổ chức</Label>
              <Input value={currentUser?.createOrganizationsLimit ?? "-"} disabled />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <Label>Trạng thái khóa</Label>
              <div className="mt-2">
                <Badge variant={currentUser?.locked ? "destructive" : "secondary"}>
                  {currentUser?.locked ? "Đang khóa" : "Bình thường"}
                </Badge>
              </div>
            </div>
            <div>
              <Label>Trạng thái cấm</Label>
              <div className="mt-2">
                <Badge variant={currentUser?.banned ? "destructive" : "secondary"}>
                  {currentUser?.banned ? "Bị cấm" : "Bình thường"}
                </Badge>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-md border bg-background px-3 py-2">
              <Label>Bật mật khẩu</Label>
              <Switch checked={Boolean(currentUser?.passwordEnabled)} disabled />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function BillingSettingsPanel() {
  const invoices = [
    { id: "INV-2026-001", date: "2026-01-05", amount: 1250000, status: "paid" },
    { id: "INV-2025-012", date: "2025-12-05", amount: 1250000, status: "paid" },
    { id: "INV-2025-011", date: "2025-11-05", amount: 1250000, status: "paid" },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Gói đang sử dụng</CardTitle>
          <CardDescription>Quản lý gói dịch vụ và chu kỳ thanh toán.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="grid gap-1">
            <Label>Gói hiện tại</Label>
            <Input value="Business" disabled />
          </div>
          <div className="grid gap-1">
            <Label>Trạng thái</Label>
            <div className="mt-2">
              <Badge variant="success">Đang hoạt động</Badge>
            </div>
          </div>
          <div className="grid gap-1">
            <Label>Gia hạn</Label>
            <Input value={formatOptionalDate("2026-02-05")} disabled />
          </div>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button variant="outline" type="button">
            Xem chi tiết
          </Button>
          <Button type="button">Nâng cấp</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Phương thức thanh toán</CardTitle>
          <CardDescription>Quản lý thẻ hoặc ví đã liên kết.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-md border bg-background px-4 py-3">
            <div>
              <p className="text-sm font-medium">Visa •••• 4242</p>
              <p className="text-xs text-muted-foreground">Hết hạn 06/2027</p>
            </div>
            <Badge variant="secondary">Mặc định</Badge>
          </div>
          <div className="flex items-center justify-between rounded-md border bg-background px-4 py-3">
            <div>
              <p className="text-sm font-medium">Mastercard •••• 8842</p>
              <p className="text-xs text-muted-foreground">Hết hạn 09/2026</p>
            </div>
            <Button type="button" variant="outline">
              Đặt làm mặc định
            </Button>
          </div>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="button">Thêm phương thức</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lịch sử hóa đơn</CardTitle>
          <CardDescription>Danh sách hóa đơn gần đây của bạn.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã hóa đơn</TableHead>
                <TableHead>Ngày</TableHead>
                <TableHead>Số tiền</TableHead>
                <TableHead>Trạng thái</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">{invoice.id}</TableCell>
                  <TableCell>{formatOptionalDate(invoice.date)}</TableCell>
                  <TableCell>{formatOptionalCurrency(invoice.amount)}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {invoice.status === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export function NotificationsSettingsPanel() {
  const [preferences, setPreferences] = React.useState(() => [
    {
      id: "orders",
      title: "Cập nhật đơn hàng",
      description: "Thông báo khi đơn hàng thay đổi trạng thái.",
      email: true,
      sms: false,
      app: true,
    },
    {
      id: "reservations",
      title: "Đặt bàn",
      description: "Xác nhận và nhắc lịch đặt bàn.",
      email: true,
      sms: true,
      app: true,
    },
    {
      id: "promotions",
      title: "Khuyến mãi",
      description: "Ưu đãi và chiến dịch marketing mới.",
      email: false,
      sms: false,
      app: true,
    },
    {
      id: "system",
      title: "Thông báo hệ thống",
      description: "Cập nhật dịch vụ và bảo trì.",
      email: true,
      sms: false,
      app: true,
    },
  ]);

  const updatePreference = (id: string, key: "email" | "sms" | "app", value: boolean) => {
    setPreferences((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [key]: value } : item))
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thông báo</CardTitle>
        <CardDescription>Tùy chỉnh kênh nhận thông báo.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Loại thông báo</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>SMS</TableHead>
              <TableHead>Ứng dụng</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {preferences.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="space-y-1">
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <Switch
                    checked={item.email}
                    onCheckedChange={(value) => updatePreference(item.id, "email", value)}
                  />
                </TableCell>
                <TableCell>
                  <Switch
                    checked={item.sms}
                    onCheckedChange={(value) => updatePreference(item.id, "sms", value)}
                  />
                </TableCell>
                <TableCell>
                  <Switch
                    checked={item.app}
                    onCheckedChange={(value) => updatePreference(item.id, "app", value)}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter className="justify-end">
        <Button type="button">Lưu thay đổi</Button>
      </CardFooter>
    </Card>
  );
}

export function ConnectionsSettingsPanel() {
  const { currentUser } = useCurrentUser();
  const connectedProviders = new Set(currentUser?.providers ?? []);

  const connections = [
    {
      provider: AuthProvider.google,
      image: "/logo/google.png",
      label: providerLabels[AuthProvider.google],
      description: "Đăng nhập nhanh bằng tài khoản Google.",
    },
    {
      provider: AuthProvider.facebook,
      image: "/logo/facebook.png",
      label: providerLabels[AuthProvider.facebook],
      description: "Kết nối để chia sẻ và đăng nhập.",
    },
    {
      provider: AuthProvider.apple,
      image: "/logo/apple.png",
      label: providerLabels[AuthProvider.apple],
      description: "Đăng nhập an toàn với Apple ID.",
    },
    {
      provider: AuthProvider.microsoft,
      image: "/logo/microsoft.png",
      label: providerLabels[AuthProvider.microsoft],
      description: "Sử dụng tài khoản Microsoft/Office.",
    },
    {
      provider: AuthProvider.github,
      image: "",
      label: providerLabels[AuthProvider.github],
      description: "Đăng nhập dành cho nhà phát triển.",
    },
    {
      provider: AuthProvider.discord,
      image: "",
      label: providerLabels[AuthProvider.discord],
      description: "Kết nối cộng đồng trên Discord.",
    },
    {
      provider: AuthProvider.email,
      image: "",
      label: providerLabels[AuthProvider.email],
      description: "Đăng nhập bằng email truyền thống.",
    },
    {
      provider: AuthProvider.phone,
      image: "",
      label: providerLabels[AuthProvider.phone],
      description: "Nhận OTP qua số điện thoại.",
    },
    {
      provider: AuthProvider.magicLink,
      image: "",
      label: providerLabels[AuthProvider.magicLink],
      description: "Đăng nhập nhanh qua liên kết.",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Kết nối tài khoản</CardTitle>
        <CardDescription>Quản lý các tài khoản đã liên kết.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-2">
        {connections.map((item) => {
          const connected = connectedProviders.has(item.provider);
          const initials = item.label
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();

          return (
            <div key={item.provider} className="flex items-start justify-between gap-4 rounded-md">
              <div className="flex items-start gap-3">
                <Avatar className="h-9 w-9 rounded-none">
                  <AvatarImage src={item.image}/>
                  <AvatarFallback className="rounded-md text-xs font-semibold">{initials}</AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <p className="font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                  {connected && (
                    <p className="text-xs text-muted-foreground">
                      Kết nối lần cuối: {formatOptionalDate(currentUser?.lastSignInAt)}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Badge variant={connected ? "success" : "outline"}>
                  {connected ? "Đã kết nối" : "Chưa kết nối"}
                </Badge>
                <Button type="button" variant={connected ? "outline" : "default"}>
                  {connected ? "Ngắt kết nối" : "Kết nối"}
                </Button>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
