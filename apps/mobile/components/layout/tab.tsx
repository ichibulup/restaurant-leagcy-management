import React, { ReactNode } from 'react';
import { Platform, View, TouchableOpacity } from 'react-native';
import { useRouter, Tabs } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { useNotification } from '@/hooks/use-notification';
import { THEME } from '@/lib/color';
import { HapticTab } from '@/components/element/haptic-tab';
import { Icon } from '@/components/ui/icon';
import {
  Bell,
  Building2,
  ClockFading,
  Home,
  Info,
  LucideIcon,
  MessageCircle,
  Motorbike,
  Newspaper,
  ReceiptText,
  ScrollText,
  User,
} from 'lucide-react-native';

interface TabConfig {
  name: string;
  title: string;
  icon: any;
  badge?: number | string;
  headerShown?: boolean;
}

export function TabCustomerContent() {
  const { unreadCount } = useNotification();

  const tabs: TabConfig[] = [
    {
      name: 'home',
      title: 'Trang chủ',
      icon: Home,
      headerShown: false,
    },
    {
      name: 'menu',
      title: 'Thực đơn',
      icon: Newspaper,
      headerShown: false,
    },
    {
      name: 'order',
      title: 'Đơn hàng',
      icon: ReceiptText,
      headerShown: false,
    },
    {
      name: 'message',
      title: 'Tin nhắn',
      icon: MessageCircle,
      badge: '9+',
      headerShown: false,
    },
    {
      name: 'notification',
      title: 'Thông báo',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : undefined,
      headerShown: false,
    },
    {
      name: 'profile',
      title: 'Cá nhân',
      icon: User,
      headerShown: false,
    },
  ];

  return (
    <>
      <TabBarStack>
        {tabs.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              headerShown: tab.headerShown,
              tabBarIcon: ({ color }) => <Icon as={tab.icon} color={color} size={24} />,
              tabBarBadge: tab.badge,
            }}
          />
        ))}
      </TabBarStack>
    </>
  );
}

export function TabDeliveryContent() {
  const { unreadCount } = useNotification();

  const tabs: TabConfig[] = [
    {
      name: 'delivery',
      title: 'Trang chủ',
      icon: Home,
      headerShown: false,
    },
    {
      name: 'delivering',
      title: 'Đang giao',
      icon: ClockFading,
      headerShown: false,
    },
    {
      name: 'deliver-order',
      title: 'Nhận đơn',
      icon: ReceiptText,
      headerShown: false,
    },
    {
      name: 'deliver-message',
      title: 'Tin nhắn',
      icon: MessageCircle,
      badge: '9+',
      headerShown: false,
    },
    {
      name: 'deliver-notification',
      title: 'Thông báo',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : undefined,
      headerShown: false,
    },
    {
      name: 'deliver-profile',
      title: 'Cá nhân',
      icon: User,
      headerShown: false,
    },
  ];

  return (
    <>
      <TabBarStack>
        {tabs.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              headerShown: tab.headerShown,
              tabBarIcon: ({ color }) => <Icon as={tab.icon} color={color} size={24} />,
              tabBarBadge: tab.badge,
            }}
          />
        ))}
      </TabBarStack>
    </>
  );
}

export function TabStaffContent() {
  const { unreadCount } = useNotification();

  const tabs: TabConfig[] = [
    {
      name: 'home',
      title: 'Trang chủ',
      icon: Home,
      headerShown: false,
    },
    {
      name: 'order',
      title: 'Đặt món',
      icon: ScrollText,
      headerShown: false,
    },
    {
      name: 'menu',
      title: 'Thực đơn',
      icon: Newspaper,
      headerShown: false,
    },
    {
      name: 'message',
      title: 'Tin nhắn',
      icon: MessageCircle,
      badge: '9+',
      headerShown: false,
    },
    {
      name: 'notification',
      title: 'Thông báo',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    {
      name: 'profile',
      title: 'Cá nhân',
      icon: User,
      headerShown: false,
    },
  ];

  return (
    <>
      <TabBarStack>
        {tabs.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              headerShown: tab.headerShown,
              tabBarIcon: ({ color }) => <Icon as={tab.icon} color={color} size={24} />,
              tabBarBadge: tab.badge,
            }}
          />
        ))}
      </TabBarStack>
    </>
  );
}

export function TabGuestContent() {
  const { unreadCount } = useNotification();

  const tabs: TabConfig[] = [
    {
      name: 'guest',
      title: 'Trang chủ',
      icon: Home,
      headerShown: false,
    },
    {
      name: 'overview',
      title: 'Giới thiệu',
      icon: Info,
      headerShown: false,
    },
    {
      name: 'menu-list',
      title: 'Thực đơn',
      icon: Newspaper,
      headerShown: false,
    },
    {
      name: 'restaurant-list',
      title: 'Nhà hàng',
      icon: Building2,
      badge: '9+',
      headerShown: false,
    },
    {
      name: 'guest-notify',
      title: 'Thông báo',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : undefined,
      headerShown: false,
    },
    {
      name: 'guest-profile',
      title: 'Cá nhân',
      icon: User,
      headerShown: false,
    },
  ];

  return (
    <>
      <TabBarStack>
        {tabs.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              headerShown: tab.headerShown,
              tabBarIcon: ({ color }) => <Icon as={tab.icon} color={color} size={24} />,
              tabBarBadge: tab.badge,
            }}
          />
        ))}
      </TabBarStack>
    </>
  );
}

export function TabBarStack({ children }: { children: ReactNode }) {
  const { colorScheme } = useColorScheme();
  const navigation = useNavigation();

  const toggleDrawer = () => {
    navigation.dispatch(DrawerActions.toggleDrawer());
  };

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
        {children}
      </Tabs>
    </>
  );
}

interface TabElementProps {
  screen: string;
  title: string;
  icon: LucideIcon;
  badge?: number
}

export function TabElement({
  screen,
  title,
  icon,
  badge,
}: TabElementProps) {
  return (
    <Tabs.Screen
      name={screen}
      options={{
        title,
        tabBarIcon: ({ color }) => (
          <Icon as={icon} color={color} size={24} />
        ),
        // tabBarBadgeStyle: {
        //   // backgroundColor: 'red',
        //   color: 'white',
        // },
        tabBarBadge: badge,
      }}
    />
  )
}

function CustomerDrawerComponent() {
  const { colorScheme } = useColorScheme();
  const navigation = useNavigation();
  const { unreadCount } = useNotification();

  const toggleDrawer = () => {
    navigation.dispatch(DrawerActions.toggleDrawer());
  };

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
          name="order"
          options={{
            title: 'Đặt món',
            tabBarIcon: ({ color }) => <Icon as={ScrollText} color={color} size={24} />,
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
          name="message"
          options={{
            title: 'Tin nhắn',
            tabBarIcon: ({ color }) => <Icon as={MessageCircle} color={color} size={24} />,
            tabBarBadge: '9+',
          }}
        />
        <Tabs.Screen
          name="notification"
          options={{
            title: 'Thông báo',
            tabBarIcon: ({ color }) => <Icon as={Bell} color={color} size={24} />,
            tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          }}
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
  );
}

function DeliveryDrawerComponent() {
  const { colorScheme } = useColorScheme();
  const navigation = useNavigation();
  const { unreadCount } = useNotification();

  const toggleDrawer = () => {
    navigation.dispatch(DrawerActions.toggleDrawer());
  };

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
          name="deliver-order"
          options={{
            title: 'Nhận đơn',
            tabBarIcon: ({ color }) => <Icon as={ScrollText} color={color} size={24} />,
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
            tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          }}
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
  );
}

function TabsDrawerComponent() {
  const { colorScheme } = useColorScheme();
  const navigation = useNavigation();
  // const { unreadCount } = useNotifications();

  const toggleDrawer = () => {
    navigation.dispatch(DrawerActions.toggleDrawer());
  };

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

