import { Stack } from 'expo-router';

export default function SignUpLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_bottom',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="verify-email" />
      <Stack.Screen
        name="terms"
        options={{
          presentation: 'modal',
          headerShown: false,
          title: 'Điều khoản sử dụng',
        }}
      />
      <Stack.Screen
        name="privacy"
        options={{
          presentation: 'modal',
          headerShown: false,
          title: 'Chính sách bảo mật',
        }}
      />
    </Stack>
  );
}
