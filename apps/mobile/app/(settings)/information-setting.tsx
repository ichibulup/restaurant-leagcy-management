import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/input';
import { Icon } from '@/components/ui/icon';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, EllipsisVertical } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuthContext } from '@/hooks/use-auth-context';
import { updateProfileSchema } from '@/schemas/user';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type Option,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AvatarEdit } from '@/components/element/avatar';

// Create mobile form schema based on updateProfileSchema (without userId)
const mobileUpdateProfileSchema = updateProfileSchema.omit({ userId: true });
type MobileUpdateProfileInput = z.infer<typeof mobileUpdateProfileSchema>;

export default function InformationSetting() {
  const router = useRouter()
  const { session, profile } = useAuthContext()

  // Alert dialog state
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    description: string;
    action?: { label: string; onPress: () => void };
    cancel?: boolean;
  }>({ title: '', description: '' });

  const showAlert = (config: typeof alertConfig) => {
    setAlertConfig(config);
    setAlertOpen(true);
  };

  // React Hook Form setup
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<MobileUpdateProfileInput>({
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

  // Load profile data from user_metadata on mount
  useEffect(() => {
    try {
      if (!session?.user?.id) {
        showAlert({
          title: 'Error',
          description: 'User session not found',
          cancel: false,
        });
        return;
      }

      // Get user metadata directly from session
      const userMeta = session.user.user_metadata;
      if (userMeta) {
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
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      showAlert({
        title: 'Error',
        description: 'Có lỗi xảy ra khi tải thông tin',
        cancel: false,
      });
    }
  }, [session?.user?.id, reset]);

  const genderOptions = [
    { label: 'Nam', value: 'male' },
    { label: 'Nữ', value: 'female' },
    { label: 'Khác', value: 'other' },
  ];

  async function onSubmit(data: MobileUpdateProfileInput) {
    if (!session?.user?.id) {
      showAlert({
        title: 'Error',
        description: 'User session not found',
        cancel: false,
      });
      return;
    }

    try {
      // Convert camelCase to snake_case for user_metadata
      const updateData = {
        email: data.email || '',
        first_name: data.firstName || '',
        last_name: data.lastName || '',
        username: data.username || '',
        avatar_url: data.avatarUrl || '',
        phone_code: data.phoneCode || '',
        phone_number: data.phoneNumber || '',
        gender: data.gender || '',
        date_of_birth: data.dateOfBirth || '',
      };

      // Update user_metadata ONLY via Supabase Auth
      // Do NOT query the profiles table - it doesn't exist in schema
      const { data: user, error } = await supabase.auth.updateUser({
        data: updateData,
      });

      if (error) {
        console.error('Error updating profile:', error);
        showAlert({
          title: 'Error',
          description: 'Không thể cập nhật thông tin: ' + error.message,
          cancel: false,
        });
        return;
      }

      console.log('Profile updated successfully:', user);

      showAlert({
        title: 'Success',
        description: 'Cập nhật thông tin thành công',
        action: { label: 'OK', onPress: () => router.back() },
        cancel: false,
      });
    } catch (err) {
      console.error('Submit error:', err);
      showAlert({
        title: 'Error',
        description: 'Có lỗi xảy ra: ' + (err instanceof Error ? err.message : 'Unknown error'),
        cancel: false,
      });
    }
  }

  // if (isInitializing) {
  //   return (
  //     <View className="flex-1 justify-center items-center">
  //       <ActivityIndicator size="large" />
  //       <Text className="mt-4 text-muted-foreground">Đang tải thông tin...</Text>
  //     </View>
  //   );
  // }

  return (
    <>
      <AlertDialog open={alertOpen} onOpenChange={setAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{alertConfig.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {alertConfig.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {alertConfig.cancel !== false && (
              <AlertDialogCancel>
                <Text>Cancel</Text>
              </AlertDialogCancel>
            )}
            <AlertDialogAction onPress={() => {
              if (alertConfig.action?.onPress) {
                alertConfig.action.onPress();
              }
              setAlertOpen(false);
            }}>
              <Text>{alertConfig.action?.label || 'OK'}</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* <HeaderStack
        title="Thông tin cá nhân"
        position="sides"
        iconLeft={ArrowLeft}
        actionLeft={() => router.back()}
        iconRight={EllipsisVertical}
        actionRight={() => router.back()}
      /> */}
      <View className="pt-16 pb-4 px-4 border-b border-border">
        <View className="flex-row items-center justify-between gap-3">
          <Button
            onPress={() => router.back()}
            disabled={isSubmitting}
            size="icon"
            variant="ghost"
            className="bg-transparent active:bg-transparent hover:bg-transparent rounded-full p-4"
          >
            <Icon
              as={ArrowLeft}
              size={24}
              // className="size-6"
            />
          </Button>
          <View className="flex-1 justify-center items-center">
            <Text className="text-xl font-semibold text-foreground">
              Thông tin cá nhân
            </Text>
          </View>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="w-10 h-10 rounded-full items-center justify-center"
              >
                <Icon as={EllipsisVertical} className="size-6" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent insets={contentInsets} sideOffset={2} className="w-56" align="start">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem>
                  <Text>Profile</Text>
                  <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Text>Billing</Text>
                  <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Text>Settings</Text>
                  <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Text>Keyboard shortcuts</Text>
                  <DropdownMenuShortcut>⌘K</DropdownMenuShortcut>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <Text>Invite users</Text>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem>
                      <Text>Email</Text>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Text>Message</Text>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <Text>More...</Text>
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuItem>
                  <Text>New Team</Text>
                  <DropdownMenuShortcut>⌘+T</DropdownMenuShortcut>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Text>GitHub</Text>
              </DropdownMenuItem>
              <DropdownMenuItem disabled>
                <Text>API</Text>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Text>Log out</Text>
                <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </View>
      </View>
      <ScrollView>
        <AvatarEdit
          outline="border-background"
          type="upload"
        />
        {/* <View className="flex justify-center items-center p-4">
          <View>
            <Avatar
              alt="Ichibulup de Gortheia's Avatar"
              className='w-24 h-24 border-2 border-background rounded-full'
            >
              <AvatarImage source={{ uri: "https://avatars.githubusercontent.com/u/95116413?v=4" }} />
              <AvatarFallback>
                <Text>RS</Text>
              </AvatarFallback>
            </Avatar>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {}}
            >
              <View className="flex justify-center items-center bg-muted-foreground aspect-square w-8 h-8 absolute bottom-0 right-0 border-4 border-background rounded-full">
                <Icon as={Camera} size={16} className="text-background" />
              </View>
            </TouchableOpacity>
          </View>
        </View> */}
        <View className="gap-6 p-4">
          {/* Use flex layout for mobile: two columns side-by-side. On very small screens they will naturally wrap. */}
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
                  autoComplete="name"
                  autoCapitalize="words"
                  returnKeyType="next"
                  submitBehavior="submit"
                />
              )}
            />
          </View>
          <View className="flex-row flex-wrap -mx-2">
            <View className="w-1/4 px-2 gap-1.5">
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
            <View className="w-3/4 px-2 gap-1.5">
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
                <Select value={field.value ? { label: genderOptions.find(g => g.value === field.value)?.label || '', value: field.value } : undefined} onValueChange={(val) => field.onChange(val?.value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Chọn giới tính" />
                  </SelectTrigger>
                  <SelectContent insets={{ ...contentInsets, left: 16, right: 16 }} className="w-full">
                    <SelectGroup>
                      <SelectLabel>Chọn</SelectLabel>
                      {genderOptions.map((option) => (
                        <SelectItem
                          key={option.value}
                          label={option.label}
                          value={option.value}
                        />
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
          {/*<Button*/}
          {/*  className="w-full"*/}
          {/*  // onPress={onSubmit}*/}
          {/*>*/}
          {/*  <Text>Lưu thay đổi</Text>*/}
          {/*</Button>*/}
        </View>
        {/*<View className="flex-row items-center">*/}
        {/*  <Separator className="flex-1" />*/}
        {/*  <Text className="text-muted-foreground px-4 text-sm">or</Text>*/}
        {/*  <Separator className="flex-1" />*/}
        {/*</View>*/}
      </ScrollView>
      <View className="bg-background pb-8 pt-4 px-4 border-t border-border">
        <View className="flex-row items-center justify-between gap-3">
          <Button
            className="w-full"
            disabled={isSubmitting}
            onPress={handleSubmit(onSubmit)}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text>Lưu thay đổi</Text>
            )}
          </Button>
          {/*<View className="flex-1 justify-center items-center">*/}
          {/*  <Text className="text-lg font-semibold text-foreground">Tin nhắn</Text>*/}
          {/*</View>*/}
        </View>
      </View>
    </>
  )
}
