import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/element/confirm-dialog';
import { LogOut, } from 'lucide-react-native';
import { supabase } from "@/lib/supabase"
import axios from 'axios';
// import { callback } from '@/services/auth';
import { useCallbackMutation } from '@/state/api';

export function SignOutElement() {
  const [callback] = useCallbackMutation()
	const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await callback().unwrap();
      await supabase.auth.signOut();
      router.replace('/(tabs)/guest');
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback: redirect to home page anyway
      router.push('/');
    }
  };

	const logout = async () => {
		setIsLoading(true)

    // const apiUrl = process.env.EXPO_PUBLIC_API_SELF_URL;
    const apiUrl = process.env.EXPO_PUBLIC_API_CALLBACK_URL;

    try {
      // Get current session before signing out
      const { data: { session } } = await supabase.auth.getSession()
      
      // Optionally sync logout to backend if session exists
      if (session?.access_token) {
        // await callback(session)
      }

      // Sign out from Supabase
      await supabase.auth.signOut()
      
      // Navigate to sign-in
      router.replace('/(tabs)/guest')
      // router.replace('/(auth)/sign-in')
    } catch (error) {
      console.error('❌ Sign out error:', error)
    } finally {
      setIsLoading(false)
    }
  }

	return (
    <>
      <AlertDialog className="">
        <AlertDialogTrigger asChild>
          <Button
            // onPress={handleSignOut}
            disabled={isLoading}
            variant="default"
            className="flex items-center justify-center">
            <Icon as={LogOut} size={16} className="text-background" />
            <Text className="">Đăng xuất</Text>
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="min-w-full">
          <AlertDialogHeader>
            <AlertDialogTitle>Đăng xuất?</AlertDialogTitle>
            <AlertDialogDescription>
              Đăng xuất sẽ kết thúc phiên làm việc hiện tại của bạn.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-row gap-4">
            <AlertDialogCancel className="flex-1 text-center">
              <Text className="">Huỷ</Text>
            </AlertDialogCancel>
            <AlertDialogAction className="flex-1 text-center" onPress={handleLogout}>
              <Text>Xác nhận</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function SignOutButton() {
  async function onSignOutButtonPress() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Error signing out:', error)
    }
  }

  return (
		<Button onPress={onSignOutButtonPress} >
			{/* title="Sign out"  */}
			Đăng xuất
		</Button>
	)
}
