import React, { useState } from 'react';
import {
  DrawerContentScrollView,
  DrawerItemList,
  DrawerItem,
} from '@react-navigation/drawer';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native';
import { THEME } from "@/lib/theme";
import { useColorScheme } from 'nativewind';
import { Icon } from '@/components/ui/icon';
import { 
  Settings, 
  HelpCircle, 
  LogOut, 
  User, 
  Moon, 
  Sun, 
  Bell,
  Shield,
  CreditCard,
  ChevronRight,
  Star
} from 'lucide-react-native';

export default function CustomDrawerContent(props: any) {
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const theme = THEME[colorScheme ?? 'light'];
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất?',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Đăng xuất', style: 'destructive', onPress: () => console.log('Logout confirmed') }
      ]
    );
  };

  const CustomMenuItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    showChevron = false,
    rightElement = null 
  }: {
    icon: any;
    title: string;
    subtitle?: string;
    onPress: () => void;
    showChevron?: boolean;
    rightElement?: React.ReactNode;
  }) => (
    <TouchableOpacity 
      style={[styles.customMenuItem, { borderBottomColor: theme.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.menuIconContainer, { backgroundColor: theme.primary + '20' }]}>
        <Icon as={icon} color={theme.primary} size={20} />
      </View>
      <View style={styles.menuTextContainer}>
        <Text style={[styles.menuTitle, { color: theme.foreground }]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.menuSubtitle, { color: theme.muted?.foreground || '#666' }]}>
            {subtitle}
          </Text>
        )}
      </View>
      <View style={styles.menuRight}>
        {rightElement}
        {showChevron && (
          <Icon as={ChevronRight} color={theme.muted?.foreground || '#666'} size={16} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <DrawerContentScrollView 
      {...props}
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      {/* User Profile Header */}
      <View style={[styles.userHeader, { backgroundColor: theme.primary }]}>
        <View style={styles.userAvatar}>
          <Icon as={User} color="white" size={32} />
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>Nguyễn Văn A</Text>
          <Text style={styles.userRole}>Quản lý chuỗi</Text>
        </View>
        <TouchableOpacity style={styles.editButton}>
          <Text style={styles.editButtonText}>Sửa</Text>
        </TouchableOpacity>
      </View>

      {/* Navigation Items */}
      <DrawerItemList {...props} />

      {/* Custom Menu Items */}
      <View style={styles.customMenuSection}>
        <Text style={[styles.sectionTitle, { color: theme.muted?.foreground || '#666' }]}>
          Tùy chỉnh
        </Text>
        
        <CustomMenuItem
          icon={Bell}
          title="Thông báo"
          subtitle="Quản lý thông báo"
          rightElement={
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: theme.muted?.background || '#f0f0f0', true: theme.primary + '40' }}
              thumbColor={notificationsEnabled ? theme.primary : theme.muted?.foreground || '#666'}
            />
          }
          onPress={() => {}}
        />

        <CustomMenuItem
          icon={colorScheme === 'dark' ? Sun : Moon}
          title="Chế độ tối"
          subtitle={colorScheme === 'dark' ? 'Đang bật' : 'Đang tắt'}
          rightElement={
            <Switch
              value={colorScheme === 'dark'}
              onValueChange={toggleColorScheme}
              trackColor={{ false: theme.muted?.background || '#f0f0f0', true: theme.primary + '40' }}
              thumbColor={colorScheme === 'dark' ? theme.primary : theme.muted?.foreground || '#666'}
            />
          }
          onPress={() => {}}
        />

        <CustomMenuItem
          icon={Shield}
          title="Bảo mật"
          subtitle="Cài đặt bảo mật"
          showChevron
          onPress={() => console.log('Security pressed')}
        />

        <CustomMenuItem
          icon={CreditCard}
          title="Thanh toán"
          subtitle="Quản lý thanh toán"
          showChevron
          onPress={() => console.log('Payment pressed')}
        />
      </View>

      {/* Additional Menu Items */}
      <View style={[styles.separator, { backgroundColor: theme.border }]} />
      
      <CustomMenuItem
        icon={Settings}
        title="Cài đặt"
        subtitle="Cài đặt ứng dụng"
        showChevron
        onPress={() => console.log('Settings pressed')}
      />
      
      <CustomMenuItem
        icon={HelpCircle}
        title="Trợ giúp"
        subtitle="Hỗ trợ khách hàng"
        showChevron
        onPress={() => console.log('Help pressed')}
      />

      <CustomMenuItem
        icon={Star}
        title="Đánh giá ứng dụng"
        subtitle="Đánh giá trên App Store"
        showChevron
        onPress={() => console.log('Rate app pressed')}
      />
      
      <View style={[styles.separator, { backgroundColor: theme.border }]} />
      
      <CustomMenuItem
        icon={LogOut}
        title="Đăng xuất"
        subtitle="Thoát khỏi tài khoản"
        onPress={handleLogout}
      />
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    marginBottom: 10,
  },
  userAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  userRole: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
  },
  editButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  editButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  customMenuSection: {
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginHorizontal: 16,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  customMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  menuIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 12,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  separator: {
    height: 1,
    marginVertical: 10,
    marginHorizontal: 16,
  },
  drawerItemLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
});
