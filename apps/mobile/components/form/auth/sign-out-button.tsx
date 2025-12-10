import React from 'react';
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
import { useAuthContext } from '@/components/providers/auth';
import { createClient } from '@/lib/supabase/client';
import { supabase } from "@/lib/supabase"

export function SignOutElement() {
  const router = useRouter()

	const logout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/(auth)/sign-in')
  }

	return (
		<>
			<AlertDialog className="pb-8">
				<AlertDialogTrigger asChild>
					<Button
						// onPress={handleSignOut}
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