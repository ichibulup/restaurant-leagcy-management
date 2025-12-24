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
} from '@/components/ui/alert-dialog';
import { LogOut, } from 'lucide-react-native';
import { supabase } from "@/lib/supabase"
import axios from 'axios';

export function SignOutElement() {
	const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

	const logout = async () => {
		// try {
		// 	setIsLoading(true)
		// 	const { error } = await supabase.auth.signOut()
		// 	if (error) {
		// 		console.error('Error signing out:', error)
		// 	} else {
		// 		router.replace('/(auth)/sign-in')
		// 	}
		// } catch (error) {
		// 	console.error('Error during sign out:', error)
		// } finally {
		// 	setIsLoading(false)
		// }

		// await supabase.auth.signOut()
    // // router.replace('/')
    // router.replace('/(auth)/sign-in')
		// try {
		// 	await axios.post('/api/auth/demo', {}, {
		// 		withCredentials: true,
		// 	});
		// 	console.log('✅ User synced to backend');
		// } catch (error) {
		// 	console.error('❌ Failed to sync user:', error);
		// }

		setIsLoading(true)

    // const apiUrl = process.env.EXPO_PUBLIC_API_SELF_URL || 'http://localhost:8081';
    const apiUrl = process.env.EXPO_PUBLIC_CALLBACK_URL;

    try {
      // Get current session before signing out
      const { data: { session } } = await supabase.auth.getSession()
      
      // Optionally sync logout to backend if session exists
      if (session?.access_token) {
        try {
          await axios.post(`${apiUrl}/api/auth/demo`, {}, {
            headers: {
              'Authorization': `Bearer ${session.access_token}`,
            },
            withCredentials: true,
          })
          console.log('✅ Logout synced to backend')
        } catch (error) {
          console.error('❌ Failed to sync logout:', error)
        }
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

	const handleLogout = async () => {
    // try {
    //   await supabase.auth.signOut();
    //   router.push("/sign-in");
    // } catch (error) {
    //   console.error("Logout error:", error);
    //   // Fallback: redirect to home page anyway
    //   router.push("/");
    // }
		setIsLoading(true)

    // const apiUrl = process.env.EXPO_PUBLIC_API_SELF_URL || 'http://localhost:8081';
    const apiUrl = 'http://192.168.1.4:8081';

    try {
			try {
				await axios.post(`${apiUrl}/api/auth/sync`, {}, {
					withCredentials: true,
				})
				console.log('✅ Logout synced to backend')
			} catch (error) {
				console.error('❌ Failed to sync logout:', error)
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
  };

	return (
		<>
			<AlertDialog className="pb-8">
				<AlertDialogTrigger asChild>
					<Button
						// onPress={handleSignOut}
						disabled={isLoading}
						variant="default"
						className="flex justify-center items-center"
					>
						<Icon
							as={LogOut}
							size={16}
							className="text-background"
						/>
						<Text className="">
							Đăng xuất
						</Text>
					</Button>
				</AlertDialogTrigger>
				<AlertDialogContent className="">
					<AlertDialogHeader>
						<AlertDialogTitle>Đăng xuất?</AlertDialogTitle>
						<AlertDialogDescription>
							Đăng xuất sẽ kết thúc phiên làm việc hiện tại của bạn.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter className="flex flex-row gap-4">
						<AlertDialogCancel
							className="flex-1 text-center"
						>
							<Text className="">Huỷ</Text>
						</AlertDialogCancel>
						<AlertDialogAction
							className="flex-1 text-center"
							onPress={logout}
						>
							<Text>Xác nhận</Text>
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	)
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
