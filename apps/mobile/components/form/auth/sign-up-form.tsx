import React, { useRef, useEffect, useState } from 'react';
import { Pressable, TextInput, View, ScrollView } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SocialConnections } from '@/components/form/auth/social-connections';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { Checkbox } from '@/components/ui/checkbox';
import { registerSchema, type RegisterInput } from "@/schemas/auth";
import { createClient } from "@/lib/supabase/client";
import { supabase } from "@/lib/supabase";
import { Eye, EyeOff, Loader2 } from 'lucide-react-native';
import { cn } from '@/lib/utils';
// import { useAuthContext } from '@/components/providers/auth';
import { useAuthContext } from '@/hooks/use-auth-context';

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Refs for focus management
  const lastNameRef = useRef<TextInput>(null);
  const usernameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const phoneNumberRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);

  const router = useRouter();

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      phoneNumber: "",
      phoneCode: "+84",
      termsAccepted: false,
    },
  });

  const onSubmit = async (data: RegisterInput) => {
    // const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      // Sign up with Supabase
      const { error: signUpError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            first_name: data.firstName,
            last_name: data.lastName,
            username: data.username,
            phone: data.phoneCode + data.phoneNumber,
          },
        },
      });

      if (signUpError) throw signUpError;

      router.replace('/(auth)/sign-up/verify-email');
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred during registration');
      console.error('Registration error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openModal = (type: 'terms' | 'privacy') => {
    router.push(`/(auth)/sign-up/${type}`);
  };

  return (
    <>
      <View className="gap-4">
        <Card className="gap-4 border-border/0 sm:border-border shadow-none sm:shadow-sm sm:shadow-black/5">
          {/*<CardHeader>*/}
          {/*  <View className="flex flex-col items-center gap-2">*/}
          {/*    <Link href="/" className="flex flex-col items-center gap-2 font-medium">*/}
          {/*      <View className="flex size-24 items-center justify-center rounded-md">*/}
          {/*        <Image*/}
          {/*          source={require('@/public/logo/logo.png')}*/}
          {/*          alt="Restaurant Chain Management"*/}
          {/*          className="w-24 h-24 object-contain"*/}
          {/*        />*/}
          {/*      </View>*/}
          {/*    </Link>*/}
          {/*  </View>*/}
          {/*  <CardTitle className="text-center text-xl sm:text-left">*/}
          {/*    Tạo tài khoản*/}
          {/*  </CardTitle>*/}
          {/*  <CardDescription className="text-center sm:text-left">*/}
          {/*    Chào mừng! Điền thông tin để tạo tài khoản mới.*/}
          {/*  </CardDescription>*/}
          {/*</CardHeader>*/}
          <CardContent className="gap-4 px-4">
            <View className="gap-4">
              {error && (
                <View className="bg-destructive/10 p-3 rounded-md">
                  <Text className="text-destructive text-sm">{error}</Text>
                </View>
              )}

              {/* Name Fields */}
              <View className="flex-row gap-4">
                <View className="flex-1 gap-1.5">
                  <Label htmlFor="firstName">Họ</Label>
                  <Controller
                    control={control}
                    name="firstName"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        id="firstName"
                        placeholder="Họ"
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        editable={!isLoading}
                        returnKeyType="next"
                        onSubmitEditing={() => lastNameRef.current?.focus()}
                      />
                    )}
                  />
                  {errors.firstName && (
                    <Text className="text-sm text-destructive">{errors.firstName.message}</Text>
                  )}
                </View>
                <View className="flex-1 gap-1.5">
                  <Label htmlFor="lastName">Tên</Label>
                  <Controller
                    control={control}
                    name="lastName"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        ref={lastNameRef}
                        id="lastName"
                        placeholder="Tên"
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        editable={!isLoading}
                        returnKeyType="next"
                        onSubmitEditing={() => usernameRef.current?.focus()}
                      />
                    )}
                  />
                  {errors.lastName && (
                    <Text className="text-sm text-destructive">{errors.lastName.message}</Text>
                  )}
                </View>
              </View>

              {/* Username Field */}
              <View className="gap-1.5">
                <Label htmlFor="username">Tên đăng nhập</Label>
                <Controller
                  control={control}
                  name="username"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      ref={usernameRef}
                      id="username"
                      placeholder="username"
                      autoCapitalize="none"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      editable={!isLoading}
                      returnKeyType="next"
                      onSubmitEditing={() => emailRef.current?.focus()}
                    />
                  )}
                />
                {errors.username && (
                  <Text className="text-sm text-destructive">{errors.username.message}</Text>
                )}
              </View>

              {/* Email Field */}
              <View className="gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      ref={emailRef}
                      id="email"
                      placeholder="user@gmail.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      editable={!isLoading}
                      returnKeyType="next"
                      onSubmitEditing={() => phoneNumberRef.current?.focus()}
                    />
                  )}
                />
                {errors.email && (
                  <Text className="text-sm text-destructive">{errors.email.message}</Text>
                )}
              </View>

              {/* Phone Field */}
              <View className="gap-1.5">
                <Label htmlFor="phoneNumber">Số điện thoại</Label>
                <View className="flex-row gap-2">
                  <Input
                    value="+84"
                    editable={false}
                    className="w-16 text-center bg-muted/50"
                  />
                  <Controller
                    control={control}
                    name="phoneNumber"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        ref={phoneNumberRef}
                        id="phoneNumber"
                        placeholder="0123456789"
                        keyboardType="phone-pad"
                        className="flex-1"
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        editable={!isLoading}
                        returnKeyType="next"
                        onSubmitEditing={() => passwordRef.current?.focus()}
                      />
                    )}
                  />
                </View>
                {errors.phoneNumber && (
                  <Text className="text-sm text-destructive">{errors.phoneNumber.message}</Text>
                )}
              </View>

              {/* Password Field */}
              <View className="gap-1.5">
                <Label htmlFor="password">Mật khẩu</Label>
                <View className="relative">
                  <Controller
                    control={control}
                    name="password"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        ref={passwordRef}
                        id="password"
                        placeholder="Nhập mật khẩu"
                        secureTextEntry={!showPassword}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        editable={!isLoading}
                        returnKeyType="next"
                        onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                      />
                    )}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 active:bg-transparent hover:bg-transparent"
                    onPress={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff size={16} className="text-muted-foreground" />
                    ) : (
                      <Eye size={16} className="text-muted-foreground" />
                    )}
                  </Button>
                </View>
                {errors.password && (
                  <Text className="text-sm text-destructive">{errors.password.message}</Text>
                )}
              </View>

              {/* Confirm Password Field */}
              <View className="gap-1.5">
                <Label htmlFor="confirmPassword">Xác nhận mật khẩu</Label>
                <View className="relative">
                  <Controller
                    control={control}
                    name="confirmPassword"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        ref={confirmPasswordRef}
                        id="confirmPassword"
                        placeholder="Nhập lại mật khẩu"
                        secureTextEntry={!showConfirmPassword}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        editable={!isLoading}
                        returnKeyType="done"
                        onSubmitEditing={handleSubmit(onSubmit)}
                      />
                    )}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 active:bg-transparent hover:bg-transparent"
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    disabled={isLoading}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={16} className="text-muted-foreground" />
                    ) : (
                      <Eye size={16} className="text-muted-foreground" />
                    )}
                  </Button>
                </View>
                {errors.confirmPassword && (
                  <Text className="text-sm text-destructive">{errors.confirmPassword.message}</Text>
                )}
              </View>

              {/* Terms Checkbox */}
              <View className="gap-3">
                <View className="flex-row items-center gap-2">
                  <Controller
                    control={control}
                    name="termsAccepted"
                    render={({ field: { onChange, value } }) => (
                      <Checkbox
                        checked={!!value}
                        onCheckedChange={onChange}
                        disabled={isLoading}
                      />
                    )}
                  />
                  <View className="flex-1">
                    <Pressable onPress={() => setValue('termsAccepted', !watch('termsAccepted'))}>
                      <Text className="text-sm text-foreground leading-5">
                        <Text>Đồng ý </Text>
                        <Text
                          className="text-primary"
                          onPress={() => openModal('terms')}
                        >
                          Điều khoản
                        </Text>
                        <Text> và </Text>
                        <Text
                          className="text-primary"
                          onPress={() => openModal('privacy')}
                        >
                          Chính sách
                        </Text>
                      </Text>
                    </Pressable>
                    {errors.termsAccepted && (
                      <Text className="text-sm text-destructive leading-5">{errors.termsAccepted.message}</Text>
                    )}
                  </View>
                </View>
              </View>

              {/* Submit Button */}
              <Button
                className="w-full flex-row gap-2"
                onPress={handleSubmit(onSubmit)}
                disabled={isLoading}
              >
                {isLoading && <Loader2 size={16} className="animate-spin text-primary-foreground" />}
                <Text>Tạo tài khoản</Text>
              </Button>
            </View>

            {/* <View className="flex-row justify-center items-center">
              <Text className="text-center text-sm">Đã có tài khoản?</Text>
              <Link href="/sign-in" asChild>
                <Pressable>
                  <Text className="text-sm text-primary underline underline-offset-4 ml-2">
                    Đăng nhập
                  </Text>
                </Pressable>
              </Link>
            </View> */}
            <View className="flex-row justify-center items-center">
              <Text className="text-center text-sm">Đã có tài khoản?</Text>
              <Pressable
                onPress={() => {
                  router.replace('/(auth)/sign-in');
                }}
                disabled={isLoading}
              >
                <Text className="text-sm underline underline-offset-4 ml-2">
                  Đăng nhập
                </Text>
              </Pressable>
            </View>

            <View className="flex-row items-center">
              <Separator className="flex-1" />
              <Text className="text-muted-foreground px-4 text-sm">hoặc</Text>
              <Separator className="flex-1" />
            </View>
            {/* OAuth Buttons */}
            <SocialConnections
            // onOAuthSignUp={handleOAuthSignUp} 
            // isLoading={isLoading} 
            />
          </CardContent>
        </Card>
      </View>
    </>
  );
}

export function SignUpForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Refs for focus management
  const lastNameRef = useRef<TextInput>(null);
  const usernameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const phoneNumberRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);

  const router = useRouter();
  const { signUp, signInWithOAuth, user } = useAuthContext();

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      phoneNumber: "",
      phoneCode: "+84",
      termsAccepted: false,
    },
  });

  useEffect(() => {
    if (user) {
      router.replace("/");
    }
  }, [user, router]);

  async function onSubmit(data: RegisterInput) {
    setIsLoading(true);
    try {
      const { error } = await signUp({
        firstName: data.firstName,
        lastName: data.lastName,
        username: data.username,
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
        phoneNumber: data.phoneNumber,
        phoneCode: data.phoneCode,
        termsAccepted: data.termsAccepted,
      });

      if (error) {
        console.error('Registration error:', error);
        // Toast handling would go here
        return;
      }

      router.replace('/(auth)/sign-up/verify-email');
    } catch (error) {
      console.error('Unexpected registration error:', error);
    } finally {
      setIsLoading(false);
    }
  }

  const handleOAuthSignUp = async (provider: 'google' | 'facebook' | 'apple') => {
    setIsLoading(true);
    try {
      const { error } = await signInWithOAuth(provider);
      if (error) {
        console.error('OAuth error:', error);
      }
    } catch (error) {
      console.error('Unexpected OAuth error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openModal = (type: 'terms' | 'privacy') => {
    router.push(`/(auth)/sign-up/${type}`);
  };

  return (
    <>
      <View className="gap-4">
        <Card className="gap-4 border-border/0 sm:border-border shadow-none sm:shadow-sm sm:shadow-black/5">
          {/*<CardHeader>*/}
          {/*  <View className="flex flex-col items-center gap-2">*/}
          {/*    <Link href="/" className="flex flex-col items-center gap-2 font-medium">*/}
          {/*      <View className="flex size-24 items-center justify-center rounded-md">*/}
          {/*        <Image*/}
          {/*          source={require('@/public/logo/logo.png')}*/}
          {/*          alt="Restaurant Chain Management"*/}
          {/*          className="w-24 h-24 object-contain"*/}
          {/*        />*/}
          {/*      </View>*/}
          {/*    </Link>*/}
          {/*  </View>*/}
          {/*  <CardTitle className="text-center text-xl sm:text-left">*/}
          {/*    Tạo tài khoản*/}
          {/*  </CardTitle>*/}
          {/*  <CardDescription className="text-center sm:text-left">*/}
          {/*    Chào mừng! Điền thông tin để tạo tài khoản mới.*/}
          {/*  </CardDescription>*/}
          {/*</CardHeader>*/}
          <CardContent className="gap-4 px-4">
            <View className="gap-4">
              {/* Name Fields */}
              <View className="flex-row gap-4">
                <View className="flex-1 gap-1.5">
                  <Label htmlFor="firstName">Họ</Label>
                  <Controller
                    control={control}
                    name="firstName"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        id="firstName"
                        placeholder="Họ"
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        editable={!isLoading}
                        returnKeyType="next"
                        onSubmitEditing={() => lastNameRef.current?.focus()}
                      />
                    )}
                  />
                  {errors.firstName && (
                    <Text className="text-sm text-destructive">{errors.firstName.message}</Text>
                  )}
                </View>
                <View className="flex-1 gap-1.5">
                  <Label htmlFor="lastName">Tên</Label>
                  <Controller
                    control={control}
                    name="lastName"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        ref={lastNameRef}
                        id="lastName"
                        placeholder="Tên"
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        editable={!isLoading}
                        returnKeyType="next"
                        onSubmitEditing={() => usernameRef.current?.focus()}
                      />
                    )}
                  />
                  {errors.lastName && (
                    <Text className="text-sm text-destructive">{errors.lastName.message}</Text>
                  )}
                </View>
              </View>

              {/* Username Field */}
              <View className="gap-1.5">
                <Label htmlFor="username">Tên đăng nhập</Label>
                <Controller
                  control={control}
                  name="username"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      ref={usernameRef}
                      id="username"
                      placeholder="username"
                      autoCapitalize="none"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      editable={!isLoading}
                      returnKeyType="next"
                      onSubmitEditing={() => emailRef.current?.focus()}
                    />
                  )}
                />
                {errors.username && (
                  <Text className="text-sm text-destructive">{errors.username.message}</Text>
                )}
              </View>

              {/* Email Field */}
              <View className="gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      ref={emailRef}
                      id="email"
                      placeholder="user@gmail.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      editable={!isLoading}
                      returnKeyType="next"
                      onSubmitEditing={() => phoneNumberRef.current?.focus()}
                    />
                  )}
                />
                {errors.email && (
                  <Text className="text-sm text-destructive">{errors.email.message}</Text>
                )}
              </View>

              {/* Phone Field */}
              <View className="gap-1.5">
                <Label htmlFor="phoneNumber">Số điện thoại</Label>
                <View className="flex-row gap-2">
                  <Input
                    value="+84"
                    editable={false}
                    className="w-16 text-center bg-muted/50"
                  />
                  <Controller
                    control={control}
                    name="phoneNumber"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        ref={phoneNumberRef}
                        id="phoneNumber"
                        placeholder="0123456789"
                        keyboardType="phone-pad"
                        className="flex-1"
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        editable={!isLoading}
                        returnKeyType="next"
                        onSubmitEditing={() => passwordRef.current?.focus()}
                      />
                    )}
                  />
                </View>
                {errors.phoneNumber && (
                  <Text className="text-sm text-destructive">{errors.phoneNumber.message}</Text>
                )}
              </View>

              {/* Password Field */}
              <View className="gap-1.5">
                <Label htmlFor="password">Mật khẩu</Label>
                <View className="relative">
                  <Controller
                    control={control}
                    name="password"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        ref={passwordRef}
                        id="password"
                        placeholder="Nhập mật khẩu"
                        secureTextEntry={!showPassword}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        editable={!isLoading}
                        returnKeyType="next"
                        onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                      />
                    )}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 active:bg-transparent hover:bg-transparent"
                    onPress={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff size={16} className="text-muted-foreground" />
                    ) : (
                      <Eye size={16} className="text-muted-foreground" />
                    )}
                  </Button>
                </View>
                {errors.password && (
                  <Text className="text-sm text-destructive">{errors.password.message}</Text>
                )}
              </View>

              {/* Confirm Password Field */}
              <View className="gap-1.5">
                <Label htmlFor="confirmPassword">Xác nhận mật khẩu</Label>
                <View className="relative">
                  <Controller
                    control={control}
                    name="confirmPassword"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        ref={confirmPasswordRef}
                        id="confirmPassword"
                        placeholder="Nhập lại mật khẩu"
                        secureTextEntry={!showConfirmPassword}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        editable={!isLoading}
                        returnKeyType="done"
                        onSubmitEditing={handleSubmit(onSubmit)}
                      />
                    )}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 active:bg-transparent hover:bg-transparent"
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    disabled={isLoading}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={16} className="text-muted-foreground" />
                    ) : (
                      <Eye size={16} className="text-muted-foreground" />
                    )}
                  </Button>
                </View>
                {errors.confirmPassword && (
                  <Text className="text-sm text-destructive">{errors.confirmPassword.message}</Text>
                )}
              </View>

              {/* Terms Checkbox */}
              <View className="gap-3">
                <View className="flex-row items-center gap-2">
                  <Controller
                    control={control}
                    name="termsAccepted"
                    render={({ field: { onChange, value } }) => (
                      <Checkbox
                        checked={!!value}
                        onCheckedChange={onChange}
                        disabled={isLoading}
                      />
                    )}
                  />
                  <View className="flex-1">
                    <Pressable onPress={() => setValue('termsAccepted', !watch('termsAccepted'))}>
                      <Text className="text-sm text-foreground leading-5">
                        <Text>Đồng ý </Text>
                        <Text
                          className="text-primary"
                          onPress={() => openModal('terms')}
                        >
                          Điều khoản
                        </Text>
                        <Text> và </Text>
                        <Text
                          className="text-primary"
                          onPress={() => openModal('privacy')}
                        >
                          Chính sách
                        </Text>
                      </Text>
                    </Pressable>
                    {errors.termsAccepted && (
                      <Text className="text-sm text-destructive leading-5">{errors.termsAccepted.message}</Text>
                    )}
                  </View>
                </View>
              </View>

              {/* Submit Button */}
              <Button
                className="w-full flex-row gap-2"
                onPress={handleSubmit(onSubmit)}
                disabled={isLoading}
              >
                {isLoading && <Loader2 size={16} className="animate-spin text-primary-foreground" />}
                <Text>Tạo tài khoản</Text>
              </Button>
            </View>

            {/* <View className="flex-row justify-center items-center">
              <Text className="text-center text-sm">Đã có tài khoản?</Text>
              <Link href="/sign-in" asChild>
                <Pressable>
                  <Text className="text-sm text-primary underline underline-offset-4 ml-2">
                    Đăng nhập
                  </Text>
                </Pressable>
              </Link>
            </View> */}
            <View className="flex-row justify-center items-center">
              <Text className="text-center text-sm">Đã có tài khoản?</Text>
              <Pressable
                onPress={() => {
                  router.replace('/(auth)/sign-in');
                }}
                disabled={isLoading}
              >
                <Text className="text-sm underline underline-offset-4 ml-2">
                  Đăng nhập
                </Text>
              </Pressable>
            </View>

            <View className="flex-row items-center">
              <Separator className="flex-1" />
              <Text className="text-muted-foreground px-4 text-sm">hoặc</Text>
              <Separator className="flex-1" />
            </View>
            {/* OAuth Buttons */}
            <SocialConnections
            // onOAuthSignUp={handleOAuthSignUp} 
            // isLoading={isLoading} 
            />
          </CardContent>
        </Card>
      </View>
    </>
  );
}
