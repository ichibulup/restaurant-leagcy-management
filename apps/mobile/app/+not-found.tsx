import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, Stack } from 'expo-router';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';
import { Blank } from '@/components/layout/indicator';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen
        options={{
          headerShown: false,
          title: 'Oops!',
        }}
      />
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center px-6">
          <Blank
            icon={Search}
            title="Không tìm thấy trang"
            description="Trang bạn đang tìm không tồn tại hoặc đã bị di chuyển."
            className="flex-none h-auto w-auto"
          />
          <Link href="/" asChild>
            <Button className="mt-6">
              <Text>Về trang chủ</Text>
            </Button>
          </Link>
        </View>
      </SafeAreaView>
    </>
  );
}
