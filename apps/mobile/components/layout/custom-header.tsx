import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerActions } from '@react-navigation/native';
import { THEME } from "@/lib/theme";
import { useColorScheme } from 'nativewind';
import { Icon } from '@/components/ui/icon';
import { Menu, Bell, Search } from 'lucide-react-native';

interface CustomHeaderProps {
  title?: string;
  showDrawerToggle?: boolean;
  showNotifications?: boolean;
  showSearch?: boolean;
  onNotificationPress?: () => void;
  onSearchPress?: () => void;
}

export default function CustomHeader({
  title = 'Restaurant Chain',
  showDrawerToggle = true,
  showNotifications = true,
  showSearch = true,
  onNotificationPress,
  onSearchPress,
}: CustomHeaderProps) {
  const navigation = useNavigation();
  const { colorScheme } = useColorScheme();
  const theme = THEME[colorScheme ?? 'light'];

  const toggleDrawer = () => {
    navigation.dispatch(DrawerActions.toggleDrawer());
  };

  const handleNotificationPress = () => {
    if (onNotificationPress) {
      onNotificationPress();
    } else {
      // Default behavior - navigate to notifications
      console.log('Navigate to notifications');
    }
  };

  const handleSearchPress = () => {
    if (onSearchPress) {
      onSearchPress();
    } else {
      // Default behavior - open search
      console.log('Open search');
    }
  };

  return (
    <>
      <StatusBar 
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} 
        backgroundColor={theme.primary}
      />
      <View style={[styles.container, { backgroundColor: theme.primary }]}>
        {/* Left side - Drawer toggle */}
        <View style={styles.leftSection}>
          {showDrawerToggle && (
            <TouchableOpacity 
              onPress={toggleDrawer}
              style={[styles.iconButton, styles.drawerButton]}
              activeOpacity={0.7}
            >
              <Icon as={Menu} color="#FF00AA" size={24} />
            </TouchableOpacity>
          )}
        </View>

        {/* Center - Title */}
        <View style={styles.centerSection}>
          <Text style={styles.title}>{title}</Text>
        </View>

        {/* Right side - Action buttons */}
        <View style={styles.rightSection}>
          {showSearch && (
            <TouchableOpacity 
              onPress={handleSearchPress}
              style={styles.iconButton}
              activeOpacity={0.7}
            >
              <Icon as={Search} color="white" size={22} />
            </TouchableOpacity>
          )}
          
          {showNotifications && (
            <TouchableOpacity 
              onPress={handleNotificationPress}
              style={[styles.iconButton, styles.notificationButton]}
              activeOpacity={0.7}
            >
              <Icon as={Bell} color="white" size={22} />
              {/* Notification badge */}
              <View style={[styles.badge, { backgroundColor: '#ff4444' }]} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 50, // Account for status bar
    minHeight: 80,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  leftSection: {
    flex: 0,
    alignItems: 'flex-start',
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
  },
  rightSection: {
    flex: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  drawerButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  notificationButton: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
