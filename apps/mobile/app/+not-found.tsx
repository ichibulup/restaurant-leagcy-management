import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, Stack } from 'expo-router';
import { View } from 'react-native';
import { Text } from '@/components/ui/text';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen
        options={{
          headerShown: false,
          title: 'Oops!'
        }}
      />
      <SafeAreaView>
        <Text>This screen does not exist.</Text>

        <Link href="/(auth)/sign-in">
          <Text>Go to home screen!</Text>
        </Link>
      </SafeAreaView>
    </>
  );
}
