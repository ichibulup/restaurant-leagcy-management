import React, { useState, useMemo } from 'react';
import {
  ScrollView,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Input } from '@/components/ui/input';
import { Icon } from '@/components/ui/icon';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Camera, EllipsisVertical } from 'lucide-react-native';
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

export default function InformationSetting() {
  const router = useRouter()

  // Local state for form fields (no react-hook-form)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState<Option>(undefined);

  const insets = useSafeAreaInsets();
  const contentInsets = {
    top: insets.top,
    bottom: insets.bottom,
    left: insets.left,
    right: 16,
  };

  const genderOptions = useMemo(
    () => [
      { label: 'Nam', value: 'male' },
      { label: 'Nữ', value: 'female' },
      { label: 'Khác', value: 'other' },
    ],
    []
  );

  async function onSubmit() {
    const values = {
      firstName,
      lastName,
      username,
      phoneNumber,
      email,
      dateOfBirth,
      gender: gender?.value ?? '',
    };
    // Log fields
    console.log('onSubmit values:', values);

    // Demo fetch: POST to a public test endpoint. Replace with your API.
    try {
      const res = await fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      console.log('fetch result:', data);
      // success("Cập nhật thông tin thành công")
      alert("Cập nhật thông tin thành công")
      router.back()
    } catch (err) {
      console.error('fetch error:', err);
    }
  }

  return (
    <>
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
              <Input
                id="firstName"
                value={firstName}
                onChangeText={setFirstName}
                placeholder="Tên"
                // Use generic keyboard props for name fields on mobile
                autoComplete="name"
                autoCapitalize="words"
                returnKeyType="done"
                submitBehavior="submit"
              />
            </View>
            <View className="w-1/2 px-2 gap-1.5">
              <Label htmlFor="lastName">Họ</Label>
              <Input
                id="lastName"
                value={lastName}
                onChangeText={setLastName}
                placeholder="Họ"
                autoComplete="name-family"
                autoCapitalize="words"
                returnKeyType="next"
                submitBehavior="submit"
              />
            </View>
          </View>
          <View className="gap-1.5">
            <Label htmlFor="username">Tên người dùng</Label>
            <Input
              id="username"
              value={username}
              onChangeText={setUsername}
              placeholder="username"
              // keyboardType="username"
              autoComplete="username"
              autoCapitalize="none"
              returnKeyType="next"
              submitBehavior="submit"
            />
          </View>
          <View className="gap-1.5">
            <Label htmlFor="phoneNumber">Số điện thoại</Label>
            <Input
              id="phoneNumber"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder="Số điện thoại"
              keyboardType="phone-pad"
              // autoComplete="username"
              autoCapitalize="none"
              returnKeyType="next"
              submitBehavior="submit"
            />
          </View>
          <View className="gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              value={email}
              onChangeText={setEmail}
              placeholder="m@example.com"
              keyboardType="email-address"
              autoComplete="email"
              autoCapitalize="none"
              returnKeyType="next"
              submitBehavior="submit"
            />
          </View>
          {/* <View className="gap-1.5">
            <View className="flex-row items-center">
              <Label htmlFor="password">Password</Label>
            </View>
            <Input
              // ref={passwordInputRef}
              id="password"
              value={password}
              onChangeText={setPassword}
              placeholder="********"
              secureTextEntry
              returnKeyType="send"
            />
          </View> */}
          <View className="gap-1.5">
            <Label htmlFor="gender">Giới tính</Label>
            <Select value={gender} onValueChange={setGender}>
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
          </View>
          <View className="gap-1.5">
            <Label htmlFor="dateOfBirth">Ngày sinh</Label>
            <Input
              id="dateOfBirth"
              value={dateOfBirth}
              onChangeText={setDateOfBirth}
              placeholder="YYYY-MM-DD"
              autoComplete="birthdate-full"
              autoCapitalize="none"
              returnKeyType="next"
              submitBehavior="submit"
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
            onPress={onSubmit}
          >
            <Text>Lưu thay đổi</Text>
          </Button>
          {/*<View className="flex-1 justify-center items-center">*/}
          {/*  <Text className="text-lg font-semibold text-foreground">Tin nhắn</Text>*/}
          {/*</View>*/}
        </View>
      </View>
    </>
  )
}
