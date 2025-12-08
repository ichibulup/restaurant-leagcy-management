import React, { useEffect } from 'react';
import {
  Platform,
  View,
  TouchableOpacity,
} from 'react-native';
import { Stack, Tabs, useRouter } from 'expo-router';
import {
  DrawerContentScrollView,
  DrawerItemList
} from '@react-navigation/drawer';
import {
  useNavigation,
  DrawerActions
} from '@react-navigation/native';

import { Drawer } from '@/components/element/drawer';
import { HapticTab } from '@/components/element/haptic-tab';
import { HeaderStack } from '@/components/layout/header';
// import TabBarBackground from '@/components/element/tab-bar-background';
// import { IconSymbol } from '@/components/element/icon-symbol';
// import { useColorScheme } from '@/hooks/use-color-scheme';
// import { Colors } from '@/lib/color';
import { THEME } from "@/lib/color";
// import { THEME } from "@/lib/theme";
import { useColorScheme } from 'nativewind';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import { DrawerDeliveryContent } from '@/components/element/drawer-content';
import {
  Home,
  Bell,
  User,
  Menu,
  Search,
  Motorbike,
  ScrollText,
  MessageCircle,
  UtensilsCrossed,
} from "lucide-react-native";
import { NotificationProvider, useNotifications } from '@/hooks/notification-context';
import { useAuthContext } from '@/components/providers/auth';
import { useAuth } from '@/hooks/use-auth';
import { getUserRole, canAccessSection, getUnauthorizedRedirectPath } from '@/lib/auth-helpers';

export default function DeliverLayout() {
  const { user } = useAuth()
  const router = useRouter()
  
  // Role-based access control
  useEffect(() => {
    if (user) {
      const userRole = getUserRole(user)
      if (!canAccessSection(userRole, '(deliver)')) {
        const redirectPath = getUnauthorizedRedirectPath(userRole)
        console.log(`⚠️ User role ${userRole} cannot access (deliver), redirecting to ${redirectPath}`)
        router.replace(redirectPath as any)
      }
    }
  }, [user])

  return (
    <>
      <NotificationProvider>
        <Drawer.Navigator
          drawerContent={DrawerDeliveryContent}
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
      </NotificationProvider>
    </>
  );
}

function DrawerComponent() {
  const { colorScheme } = useColorScheme();
  const navigation = useNavigation();
  const { unreadCount } = useNotifications();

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
          animation: "shift",
          headerShown: false,
          tabBarButton: HapticTab,
          // tabBarBackground: TabBarBackground,
          tabBarStyle: {
            height: 88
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
          }
        }}>
        <Tabs.Screen
          name="delivery"
          options={{
            title: 'Trang chủ',
            tabBarIcon: ({ color }) => <Icon as={Home} color={color} size={24} />,
            // tabBarBadgeStyle: {
            //   // backgroundColor: 'red',
            //   color: 'white',
            // },
            tabBarBadge: 1,
          }}
        />
        <Tabs.Screen
          name="delivering"
          options={{
            title: 'Đang giao',
            tabBarIcon: ({ color }) => <Icon as={Motorbike} color={color} size={24} />,
          }}
        />
        <Tabs.Screen
          name="deliver-order"
          options={{
            title: 'Nhận đơn',
            tabBarIcon: ({ color }) => <Icon as={ScrollText} color={color} size={24} />,
          }}
        />
        <Tabs.Screen
          name="deliver-message"
          options={{
            title: 'Tin nhắn',
            tabBarIcon: ({ color }) => <Icon as={MessageCircle} color={color} size={24} />,
          }}
        />
        <Tabs.Screen
          name="deliver-notification"
          options={{
            title: 'Thông báo',
            tabBarIcon: ({ color }) => <Icon as={Bell} color={color} size={24} />,
            tabBarBadge: unreadCount > 0 ? unreadCount : undefined,          }}
        />
        <Tabs.Screen
          name="deliver-profile"
          options={{
            title: 'Cá nhân',
            headerShown: false,
            tabBarIcon: ({ color }) => <Icon as={User} color={color} size={24} />,
          }}
        />
      </Tabs>
    </>
  )
}

