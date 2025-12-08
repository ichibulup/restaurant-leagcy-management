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
import { DrawerMainContent } from '@/components/element/drawer-content';
import {
  Home,
  Bell,
  User,
  Menu,
  Search,
  Newspaper,
  ScrollText,
  MessageCircle,
  UtensilsCrossed,
} from "lucide-react-native";
import { NotificationProvider, useNotifications } from '@/hooks/notification-context';
import { useAuth } from '@/hooks/use-auth';
import { getUserRole, canAccessSection, getUnauthorizedRedirectPath } from '@/lib/auth-helpers';

export default function MainLayout() {
  const { user } = useAuth()
  const router = useRouter()
  
  // Role-based access control
  useEffect(() => {
    if (user) {
      const userRole = getUserRole(user)
      if (!canAccessSection(userRole, '(main)')) {
        const redirectPath = getUnauthorizedRedirectPath(userRole)
        console.log(`⚠️ User role ${userRole} cannot access (main), redirecting to ${redirectPath}`)
        router.replace(redirectPath as any)
      }
    }
  }, [user])

  return (
    <>
      <NotificationProvider>
        <Drawer.Navigator
          drawerContent={DrawerMainContent}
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
      {/*<View className="bg-background pt-16 pb-4 px-4 border-b border-border">*/}
      {/*  /!* <View className={`${backgroundColor} pt-16 pb-4 px-4 ${showBorder ? 'border-b border-border' : ''}`}> *!/*/}
      {/*  <View className="flex-row items-center gap-3">*/}
      {/*    /!*<TouchableOpacity*!/*/}
      {/*    /!*  onPress={toggleDrawer}*!/*/}
      {/*    /!*  // activeOpacity={0.7}*!/*/}
      {/*    /!*  // className=""*!/*/}
      {/*    /!*>*!/*/}
      {/*    /!*  <Icon as={Menu} color="white" size={24} />*!/*/}
      {/*    /!*</TouchableOpacity>*!/*/}
      {/*    <Button*/}
      {/*      onPress={toggleDrawer}*/}
      {/*      size="icon"*/}
      {/*      variant="ghost"*/}
      {/*      className="rounded-full p-4"*/}
      {/*    >*/}
      {/*      <Icon*/}
      {/*        as={Menu}*/}
      {/*        className="size-6"*/}
      {/*      />*/}
      {/*    </Button>*/}
      {/*    <View className='flex-1'>*/}
      {/*      /!*{children}*!/*/}
      {/*    </View>*/}
      {/*    <Button*/}
      {/*      // onPress={iconRightAction}*/}
      {/*      size="icon"*/}
      {/*      variant="ghost"*/}
      {/*      className="rounded-full p-4"*/}
      {/*    >*/}
      {/*      <Icon*/}
      {/*        as={Search}*/}
      {/*        className="size-6"*/}
      {/*      />*/}
      {/*    </Button>*/}
      {/*  </View>*/}
      {/*</View>*/}

      {/*<Stack.Screen*/}
      {/*  options={{*/}

      {/*  }}*/}
      {/*/>*/}
      {/*<HeaderStack*/}
      {/*  position="sides"*/}
      {/*  iconLeft={Menu}*/}
      {/*  iconLeftAction={toggleDrawer}*/}
      {/*  iconRight={Search}*/}
      {/*  iconRightAction={() => console.log('Search')}*/}
      {/*>*/}
      {/*  <View className="flex-1"></View>*/}
      {/*</HeaderStack>*/}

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
          // tabBarStyle: Platform.select({
          //   ios: {
          //     // Use a transparent background on iOS to show the blur effect
          //     // position: 'absolute',
          //     // paddingBottom: 34, // Add padding for iPhone home indicator
          //   },
          //   default: {
          //     // paddingBottom: 10,
          //   },
          // }),
        }}>
        <Tabs.Screen
          name="home"
          options={{
            title: 'Trang chủ',
            tabBarIcon: ({ color }) => <Icon as={Home} color={color} size={24} />,
            // tabBarBadgeStyle: {
            //   // backgroundColor: 'red',
            //   color: 'white',
            // },
            // tabBarBadge: 1,
          }}
        />
        <Tabs.Screen
          name="menu"
          options={{
            title: 'Thực đơn',
            tabBarIcon: ({ color }) => <Icon as={Newspaper} color={color} size={24} />,
          }}
        />
        <Tabs.Screen
          name="order"
          options={{
            title: 'Đặt món',
            tabBarIcon: ({ color }) => <Icon as={ScrollText} color={color} size={24} />,
          }}
        />
        <Tabs.Screen
          name="message"
          options={{
            title: 'Tin nhắn',
            tabBarIcon: ({ color }) => <Icon as={MessageCircle} color={color} size={24} />,
            tabBarBadge: "9+",
          }}
        />
        <Tabs.Screen
          name="notification"
          options={{
            title: 'Thông báo',
            tabBarIcon: ({ color }) => <Icon as={Bell} color={color} size={24} />,
            tabBarBadge: unreadCount > 0 ? unreadCount : undefined,          }}
        />
        <Tabs.Screen
          name="profile"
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
