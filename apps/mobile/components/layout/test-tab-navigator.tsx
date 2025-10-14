import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HapticTab } from '@/components/element/haptic-tab';
import { THEME } from "@/lib/theme";
import { useColorScheme } from 'nativewind';
import { Icon } from '@/components/ui/icon';
import {
  Home,
  UtensilsCrossed,
  Bell,
  MessageCircle,
  User,
} from "lucide-react-native";

// Import các screen components
import HomeScreen from '../../app/(test)/home';
import ReelScreen from '../../app/(test)/reel';
import GroupScreen from '../../app/(test)/group';
import FeedScreen from '../../app/(test)/feed';
import NotificationScreen from '../../app/(test)/notification';
import ProfileScreen from '../../app/(test)/profile';
import DemoScreen from '../../app/(test)/demo';
import CustomDemoScreen from '../../app/(test)/custom-demo';

const Tab = createBottomTabNavigator();

export default function TestTabNavigator() {
  const { colorScheme } = useColorScheme();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: THEME[colorScheme ?? 'light'].foreground,
        tabBarInactiveTintColor: THEME[colorScheme ?? 'light'].foreground,
        tabBarLabelStyle: {
          fontSize: 9,
          marginTop: 4,
        },
        tabBarIconStyle: {
          marginTop: 8,
        },
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tab.Screen
        name="custom-demo"
        component={CustomDemoScreen}
        options={{
          title: 'Custom',
          tabBarIcon: ({ color }) => <Icon as={Home} color={color} size={26} />,
        }}
      />
      <Tab.Screen
        name="demo"
        component={DemoScreen}
        options={{
          title: 'Demo',
          tabBarIcon: ({ color }) => <Icon as={Home} color={color} size={26} />,
        }}
      />
      <Tab.Screen
        name="home"
        component={HomeScreen}
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <Icon as={Home} color={color} size={26} />,
        }}
      />
      <Tab.Screen
        name="reel"
        component={ReelScreen}
        options={{
          title: 'Reels',
          tabBarIcon: ({ color }) => <Icon as={UtensilsCrossed} color={color} size={26} />,
        }}
      />
      <Tab.Screen
        name="group"
        component={GroupScreen}
        options={{
          title: 'Groups',
          tabBarIcon: ({ color }) => <Icon as={UtensilsCrossed} color={color} size={26} />,
        }}
      />
      <Tab.Screen
        name="feed"
        component={FeedScreen}
        options={{
          title: 'Feeds',
          tabBarIcon: ({ color }) => <Icon as={MessageCircle} color={color} size={26} />,
        }}
      />
      <Tab.Screen
        name="notification"
        component={NotificationScreen}
        options={{
          title: 'Notifications',
          tabBarIcon: ({ color }) => <Icon as={Bell} color={color} size={26} />,
        }}
      />
      <Tab.Screen
        name="profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <Icon as={User} color={color} size={26} />,
        }}
      />
    </Tab.Navigator>
  );
}
