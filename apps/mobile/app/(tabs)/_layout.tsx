import React from 'react';
import {
  Platform,
  View,
  TouchableOpacity,
} from 'react-native';
import { Stack, Tabs } from 'expo-router';
import {
  DrawerContentScrollView,
  DrawerItemList
} from '@react-navigation/drawer';
import {
  useNavigation,
  DrawerActions
} from '@react-navigation/native';

import { Drawer, DrawerGuestContent } from 'components/layout/drawer';
import { HapticTab } from '@/components/element/haptic-tab';
import { HeaderStack } from '@/components/layout/header';
// import TabBarBackground from '@/components/element/tab-bar-background';
// import { IconSymbol } from '@/components/element/icon-symbol';
// import { Colors } from '@/lib/color';
// import { useColorScheme } from '@/hooks/use-color-scheme';
import { THEME } from '@/lib/color';
// import { THEME } from '@/lib/theme';
import { useColorScheme } from 'nativewind';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import {
  Home,
  Menu,
  MessageCircle,
  User,
  Info,
  Building2,
  Bell,
  Newspaper,
} from 'lucide-react-native';
// import { useNotifications } from '@/hooks/notification-context';

export default function TabsLayout() {
  return (
    <>
      <Drawer.Navigator
        drawerContent={DrawerGuestContent}
        screenOptions={{
          // header: () => <DrawerContent />,
          headerShown: false,
          // swipeEnabled: true,
          // swipeEdgeWidth: 50,

          // drawerIcon: ({ color, size }) => (
          //   <Button>
          //     <Icon as={Home} color={color} size={size} />
          //   </Button>
          // ),
        }}
      >
        <Drawer.Screen
          name="pro"
          component={DrawerComponent}
          options={{

          }}
        />
      </Drawer.Navigator>
    </>
  );
}

function DrawerComponent() {
  const { colorScheme } = useColorScheme();
  const navigation = useNavigation();
  // const { unreadCount } = useNotifications();

  const toggleDrawer = () => {
    navigation.dispatch(DrawerActions.toggleDrawer());
  }

  return (
    <>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: THEME[colorScheme ?? 'light'].professionalMain,
          tabBarInactiveTintColor: THEME[colorScheme ?? 'light'].foreground,
          // tabBarShowLabel: false,
          animation: 'shift',
          headerShown: false,
          tabBarButton: HapticTab,
          // tabBarBackground: TabBarBackground,
          tabBarStyle: {
            height: 88,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            // fontWeight: 500,
            marginTop: 4,
          },
          tabBarIconStyle: {
            marginTop: 4,
          },
          tabBarBadgeStyle: {
            fontSize: 10,
          },
          tabBarItemStyle: {
            // padding: 10
            // marginBottom: 16
          },
        }}>
        <Tabs.Screen
          name="guest"
          options={{
            title: 'Trang chủ',
            tabBarIcon: ({ color }) => <Icon as={Home} color={color} size={24} />,
            tabBarBadgeStyle: {
              // backgroundColor: 'red',
              color: 'white',
            },
            // tabBarBadge: 1,
          }}
        />
        <Tabs.Screen
          name="overview"
          options={{
            title: 'Giới thiệu',
            tabBarIcon: ({ color }) => <Icon as={Info} color={color} size={24} />,
          }}
        />
        <Tabs.Screen
          name="menu-list"
          options={{
            title: 'Thực đơn',
            tabBarIcon: ({ color }) => <Icon as={Newspaper} color={color} size={24} />,
          }}
        />
        <Tabs.Screen
          name="restaurant-list"
          options={{
            title: 'Nhà hàng',
            tabBarIcon: ({ color }) => <Icon as={Building2} color={color} size={24} />,
          }}
        />
        <Tabs.Screen
          name="guest-notify"
          options={{
            title: 'Thông báo',
            tabBarIcon: ({ color }) => <Icon as={Bell} color={color} size={24} />,
            // tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          }}
        />
        <Tabs.Screen
          name="guest-profile"
          options={{
            title: 'Cá nhân',
            headerShown: false,
            tabBarIcon: ({ color }) => <Icon as={User} color={color} size={24} />,
          }}
        />
      </Tabs>
    </>
  );
}
