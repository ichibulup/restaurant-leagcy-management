import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import axios from 'axios';
import { useAuthContext } from '@/hooks/use-auth-context';
import { supabase } from '@/lib/supabase';

export function ButtonClear() {
  const clearAllData = async () => {
    try {
      await AsyncStorage.clear();
      console.log('Đã xóa sạch bộ nhớ tạm.');
    } catch (e) {
      console.error('Lỗi khi xóa dữ liệu:', e);
    }
  };

  return (
    <Button onPress={clearAllData}>
      <Text>Clear Store</Text>
    </Button>
  )
}

export function ButtonReset() {
  const { user } = useAuthContext()
  // const apiUrl = process.env.EXPO_PUBLIC_CALLBACK_URL;
  const apiUrl = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:8080';

  const resetAllData = async () => {
    try {
      const result = await axios.post(`${apiUrl}/user/reset/${user?.id}`, {})
      console.log('✅ Reset success');
    } catch (e) {
      console.error('❌ Failed to reset logout:', e);
    }
  }

  return (
    <Button onPress={resetAllData}>
      <Text>Reset Meta Data</Text>
    </Button>
  )
}

export function ButtonSync() {
  // const apiUrl = process.env.EXPO_PUBLIC_CALLBACK_URL;
  const apiUrl = process.env.EXPO_PUBLIC_API_SELF_URL || 'http://localhost:8081';

  const syncAllData = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session?.access_token) {
      try {
        await axios.post(
          `${apiUrl}/api/auth/demo`,
          {},
          {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
            withCredentials: true,
          }
        );
        console.log('✅ Logout synced to backend');
      } catch (error) {
        console.error('❌ Failed to sync logout:', error);
      }
    }
  };

  return (
    <Button onPress={syncAllData}>
      <Text>Sync Meta Data</Text>
    </Button>
  );
}
