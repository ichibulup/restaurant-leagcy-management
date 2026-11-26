import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { THEME } from "@/lib/theme";
import { useColorScheme } from 'nativewind';
import { Icon } from '@/components/ui/icon';
import { Home } from "lucide-react-native";
import { Stack } from 'expo-router';

// import TestTabNavigator from '@/components/layout/test-tab-navigator';
// import CustomDrawerContent from '@/components/layout/custom-drawer-content';
// import CustomHeader from '@/components/layout/custom-header';

export default function Layout() {
  return <Stack/>
}

// const Drawer = createDrawerNavigator();
//
// export default function TestLayout() {
//   const { colorScheme } = useColorScheme();
//   const theme = THEME[colorScheme ?? 'light'];
//
//   return (
//     <Drawer.Navigator
//       drawerContent={(props) => <CustomDrawerContent {...props} />}
//       screenOptions={{
//         headerShown: false, // Ẩn header mặc định để sử dụng custom header
//         drawerStyle: {
//           backgroundColor: theme.background,
//           // width: 320, // Tăng width để chứa nội dung phong phú hơn
//         },
//         drawerActiveTintColor: theme.primary,
//         drawerInactiveTintColor: theme.mutedForeground,
//         drawerLabelStyle: {
//           fontSize: 16,
//           fontWeight: '500',
//         },
//         // Cấu hình để drawer đẩy content sang phải
//         // drawerType: 'front',
//         overlayColor: 'rgba(0, 0, 0, 0.5)',
//         // Cho phép swipe gesture
//         swipeEnabled: true,
//         swipeEdgeWidth: 50,
//         // Cấu hình animation
//         drawerHideStatusBarOnOpen: false,
//         swipeMinDistance: 20,
//       }}
//     >
//       <Drawer.Screen
//         name="MainTabs"
//         component={TestTabNavigatorWithHeader}
//         options={{
//           drawerIcon: ({ color, size }) => (
//             <Icon as={Home} color={color} size={size} />
//           ),
//           drawerLabel: 'Trang chủ',
//         }}
//       />
//     </Drawer.Navigator>
//   );
// }
//
// // Component wrapper để thêm custom header vào tab navigator
// function TestTabNavigatorWithHeader() {
//   return (
//     <>
//       <CustomHeader
//         title="Restaurant Chain Management"
//         showDrawerToggle={true}
//         showNotifications={true}
//         showSearch={true}
//         onNotificationPress={() => console.log('Notification pressed')}
//         onSearchPress={() => console.log('Search pressed')}
//       />
//       <TestTabNavigator />
//     </>
//   );
// }
