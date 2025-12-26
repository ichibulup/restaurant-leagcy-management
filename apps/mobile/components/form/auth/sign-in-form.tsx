import React, { useRef, useState, useEffect } from 'react';
import { Pressable, Animated, Easing, type TextInput, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { supabase } from "@/lib/supabase"
import { SocialConnections } from '@/components/form/auth/social-connections';
import { GoogleSignInButton } from '@/components/form/auth/google-button';
import { AppleSignInButton } from '@/components/form/auth/apple-button';
import { loginSchema, LoginInput } from "@/schemas/auth";
import { Eye, EyeOff } from 'lucide-react-native';
import axios from 'axios';

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const passwordInputRef = useRef<TextInput>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: "",
      password: "",
      // remember: false,
    },
  });

  const handleLogin = async (data: LoginInput) => {
    // e.preventDefault() //, e: React.FormEvent
    setIsLoading(true);
    setError(null);

    // const apiUrl = process.env.EXPO_PUBLIC_API_SELF_URL || 'http://localhost:8081';
    const apiUrl = process.env.EXPO_PUBLIC_CALLBACK_URL;

    try {
      const { data: { session }, error } = await supabase.auth.signInWithPassword({
        email: data.identifier,
        password: data.password,
      });
      if (error) throw error;
      router.replace('/');

      if (session?.access_token) {
        try {
          await axios.post(`${apiUrl}/api/auth/demo`, {}, {
            headers: {
              'Authorization': `Bearer ${session.access_token}`,
            },
            withCredentials: true,
          })
          console.log('✅ User synced to backend')
        } catch (error) {
          console.error('❌ Failed to sync user:', error)
        }
      }
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }

    // try {
    //   const { data: authData, error } = await supabase.auth.signInWithPassword({
    //     email: data.identifier,
    //     password: data.password,
    //   });
    //   if (error) throw error;
    //   router.replace('/');

    //   // Sync user to backend with access token
    //   if (authData.session?.access_token) {
    //     try {
    //       await axios.post('http://localhost:8081/api/auth/sync', {}, {
    //         headers: {
    //           'Authorization': `Bearer ${authData.session.access_token}`,
    //         },
    //         withCredentials: true,
    //       });
    //       console.log('✅ User synced to backend');
    //     } catch (error) {
    //       console.error('❌ Failed to sync user:', error);
    //     }
    //   }
    // } catch (error: unknown) {
    //   setError(error instanceof Error ? error.message : 'An error occurred');
    // } finally {
    //   setIsLoading(false);
    // }
  };

  const onEmailSubmitEditing = () => {
    passwordInputRef.current?.focus();
  }

  // function onSubmit() {
  //   // TODO: Submit form and navigate to protected screen if successful
  //   router.replace('/(main)');
  // }

  return (
    <>
      <View className="gap-6">
        <Card className="border-border/0 sm:border-border shadow-none sm:shadow-sm sm:shadow-black/5">
          <CardHeader>
            <CardTitle className="text-center text-xl sm:text-left">
              Đăng nhập
            </CardTitle>
            <CardDescription className="text-center sm:text-left">
              Vui lòng nhập thông tin để tiếp tục.
            </CardDescription>
          </CardHeader>
          <CardContent className="gap-6">
            <View className="gap-6">
              {error && (
                <View className="bg-destructive/10 p-3 rounded-md">
                  <Text className="text-destructive text-sm">{error}</Text>
                </View>
              )}
              
              <View className="gap-1.5">
                <Label htmlFor="email">Email hoặc Tên đăng nhập</Label>
                <Controller
                  control={control}
                  name="identifier"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      id="email"
                      placeholder="Nhập email hoặc tên đăng nhập"
                      keyboardType="email-address"
                      autoComplete="email"
                      autoCapitalize="none"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      onSubmitEditing={onEmailSubmitEditing}
                      returnKeyType="next"
                      submitBehavior="submit"
                      editable={!isLoading}
                    />
                  )}
                />
                {errors.identifier && (
                  <Text className="text-destructive text-sm">{errors.identifier.message}</Text>
                )}
              </View>

              <View className="gap-1.5">
                <View className="flex-row items-center">
                  <Label htmlFor="password">Mật khẩu</Label>
                  <Button
                    variant="link"
                    size="sm"
                    className="web:h-fit ml-auto h-4 px-1 py-0 sm:h-4"
                    onPress={() => router.push('/forgot-password')}
                    disabled={isLoading}
                  >
                    <Text className="font-normal leading-4">Quên mật khẩu?</Text>
                  </Button>
                </View>

                {/* <Input
                  ref={passwordInputRef}
                  id="password"
                  placeholder="Nhập mật khẩu"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  returnKeyType="send"
                  onSubmitEditing={() => onSubmit({
                    identifier,
                    password,
                    remember: false,
                  })}
                  editable={!isLoading}
                /> */}
                <View className="flex-row items-center">
                  <Controller
                    control={control}
                    name="password"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        ref={passwordInputRef}
                        id="password"
                        placeholder="Nhập mật khẩu"
                        secureTextEntry={!showPassword}
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        returnKeyType="send"
                        onSubmitEditing={handleSubmit(handleLogin)}
                        editable={!isLoading}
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
                      <EyeOff size={16} className="h-4 w-4" />
                    ) : (
                      <Eye size={16} className="h-4 w-4" />
                    )}
                  </Button>
                </View>
                {errors.password && (
                  <Text className="text-destructive text-sm">{errors.password.message}</Text>
                )}
              </View>

              <Button
                className="w-full"
                onPress={handleSubmit(handleLogin)}
                disabled={isLoading}
              >
                <Text>{isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}</Text>
              </Button>
            </View>

            <View className="flex-row justify-center items-center">
              <Text className="text-center text-sm">Chưa có tài khoản?</Text>
              <Pressable
                onPress={() => router.replace('/(auth)/sign-up')}
                disabled={isLoading}
              >
                <Text className="text-sm underline underline-offset-4 ml-2">
                  Đăng ký
                </Text>
              </Pressable>
            </View>
            {/* <View className="flex-row justify-center items-center">
              <Text className="text-center text-sm">Chưa có tài khoản?</Text>
              <Link href="/sign-up" asChild>
                <Pressable>
                  <Text className="text-sm text-primary underline underline-offset-4 ml-2">
                    Đăng ký
                  </Text>
                </Pressable>
              </Link>
            </View> */}
            <View className="flex-row items-center">
              <Separator className="flex-1" />
              <Text className="text-muted-foreground px-4 text-sm">hoặc</Text>
              <Separator className="flex-1" />
            </View>
            {/* <SocialConnections /> */}
            <View className="flex-row gap-2 justify-center items-center">
              <View className="flex-1">
                <GoogleSignInButton/>
              </View>
              <View className="flex-1">
                <AppleSignInButton/>
              </View>
            </View>
          </CardContent>
        </Card>
      </View>
    </>
  );
}

// export function SignInForm() {
//   const [showPassword, setShowPassword] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [identifier, setIdentifier] = useState('');
//   const [password, setPassword] = useState('');
//   const passwordInputRef = useRef<TextInput>(null);
//   const router = useRouter();
//   const scaleAnim = useRef(new Animated.Value(1)).current;
//   const { signIn, signInWithOAuth, user } = useAuth();
//
//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//     setValue,
//     watch,
//   } = useForm<LoginInput>({
//     resolver: zodResolver(loginSchema),
//     defaultValues: {
//       identifier: "",
//       password: "",
//       // remember: false,
//     },
//   });
//
//   // Redirect if already authenticated
//   useEffect(() => {
//     if (user) {
//       router.push("/");
//     }
//   }, [user, router]);
//
//   function onEmailSubmitEditing() {
//     passwordInputRef.current?.focus();
//   }
//
//   // function onSubmit() {
//   //   // TODO: Submit form and navigate to protected screen if successful
//   //   router.replace('/(main)');
//   // }
//
//   const onSubmit = async (data: LoginInput) => {
//     setIsLoading(true);
//     try {
//       const { error } = await signIn(data.identifier, data.password);
//
//       if (error) {
//         // toast.error(error.message);
//         return;
//       }
//
//       // toast.success("Đăng nhập thành công!");
//       router.replace('/(main)/home');
//     } catch (error) {
//       // toast.error("Có lỗi xảy ra khi đăng nhập");
//     } finally {
//       setIsLoading(false);
//     }
//   };
//
//   const handleOAuthSignIn = async (provider: 'google' | 'facebook' | 'apple') => {
//     setIsLoading(true);
//     try {
//       const { error } = await signInWithOAuth(provider);
//
//       if (error) {
//         // toast.error(error.message);
//         return;
//       }
//     } catch (error) {
//       // toast.error("Có lỗi xảy ra khi đăng nhập");
//     } finally {
//       setIsLoading(false);
//     }
//   };
//
//   return (
//     <>
//       <View className="gap-6">
//         <Card className="border-border/0 sm:border-border shadow-none sm:shadow-sm sm:shadow-black/5">
//           <CardHeader>
//             <CardTitle className="text-center text-xl sm:text-left">
//               Đăng nhập
//             </CardTitle>
//             <CardDescription className="text-center sm:text-left">
//               Vui lòng nhập thông tin để tiếp tục.
//             </CardDescription>
//           </CardHeader>
//           <CardContent className="gap-6">
//             <View className="gap-6">
//               <View className="gap-1.5">
//                 <Label htmlFor="email">Email hoặc Tên đăng nhập</Label>
//                 <Input
//                   id="email"
//                   placeholder="Nhập email hoặc tên đăng nhập"
//                   keyboardType="email-address"
//                   autoComplete="email"
//                   autoCapitalize="none"
//                   value={identifier}
//                   onChangeText={setIdentifier}
//                   onSubmitEditing={onEmailSubmitEditing}
//                   returnKeyType="next"
//                   submitBehavior="submit"
//                   editable={!isLoading}
//                 />
//               </View>
//               <View className="gap-1.5">
//                 <View className="flex-row items-center">
//                   <Label htmlFor="password">Mật khẩu</Label>
//                   <Button
//                     variant="link"
//                     size="sm"
//                     className="web:h-fit ml-auto h-4 px-1 py-0 sm:h-4"
//                     onPress={() => {
//                       router.push('/(auth)/forgot-password');
//                     }}
//                     disabled={isLoading}
//                   >
//                     <Text className="font-normal leading-4">Quên mật khẩu?</Text>
//                   </Button>
//                 </View>
//
//                 {/* <Input
//                   ref={passwordInputRef}
//                   id="password"
//                   placeholder="Nhập mật khẩu"
//                   secureTextEntry={!showPassword}
//                   value={password}
//                   onChangeText={setPassword}
//                   returnKeyType="send"
//                   onSubmitEditing={() => onSubmit({
//                     identifier,
//                     password,
//                     remember: false,
//                   })}
//                   editable={!isLoading}
//                 /> */}
//                 <View className="flex-row items-center">
//                   <Input
//                     ref={passwordInputRef}
//                     id="password"
//                     placeholder="Nhập mật khẩu"
//                     secureTextEntry={!showPassword}
//                     value={password}
//                     onChangeText={setPassword}
//                     returnKeyType="send"
//                     onSubmitEditing={() => onSubmit({
//                       identifier,
//                       password,
//                       // remember: false,
//                     })}
//                     editable={!isLoading}
//                   />
//                   <Button
//                     variant="ghost"
//                     size="sm"
//                     className="absolute right-0 top-0 h-full px-3 active:bg-transparent hover:bg-transparent"
//                     onPress={() => setShowPassword(!showPassword)}
//                     disabled={isLoading}
//                   >
//                     {showPassword ? (
//                       <EyeOff size={16} className="h-4 w-4" />
//                     ) : (
//                       <Eye size={16} className="h-4 w-4" />
//                     )}
//                   </Button>
//                 </View>
//               </View>
//               <Button
//                 className="w-full"
//                 onPress={() => onSubmit({
//                   identifier,
//                   password,
//                   // remember: false,
//                 })}
//                 disabled={isLoading}
//               >
//                 <Text>{isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}</Text>
//               </Button>
//             </View>
//             <View className="flex-row justify-center items-center">
//               <Text className="text-center text-sm">Chưa có tài khoản?</Text>
//               <Pressable
//                 onPress={() => {
//                   router.replace('/(auth)/sign-up');
//                 }}
//                 disabled={isLoading}
//               >
//                 <Text className="text-sm underline underline-offset-4 ml-2">
//                   Đăng ký
//                 </Text>
//               </Pressable>
//             </View>
//             {/* <View className="flex-row justify-center items-center">
//               <Text className="text-center text-sm">Chưa có tài khoản?</Text>
//               <Link href="/sign-up" asChild>
//                 <Pressable>
//                   <Text className="text-sm text-primary underline underline-offset-4 ml-2">
//                     Đăng ký
//                   </Text>
//                 </Pressable>
//               </Link>
//             </View> */}
//             <View className="flex-row items-center">
//               <Separator className="flex-1" />
//               <Text className="text-muted-foreground px-4 text-sm">hoặc</Text>
//               <Separator className="flex-1" />
//             </View>
//             <SocialConnections />
//           </CardContent>
//         </Card>
//       </View>
//     </>
//   );
// }
