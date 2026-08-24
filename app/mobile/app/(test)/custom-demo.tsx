import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerActions } from '@react-navigation/native';
import { THEME } from "@/lib/theme";
import { useColorScheme } from 'nativewind';
import { Icon } from '@/components/ui/icon';
import { AlertDialogModal, useAlertDialog } from '@/components/element/alert';
import { 
  Settings, 
  Bell, 
  Search, 
  User, 
  Moon, 
  Sun,
  Shield,
  CreditCard,
  Star,
  HelpCircle,
  LogOut,
  ChevronRight
} from 'lucide-react-native';

export default function CustomDemoScreen() {
  const navigation = useNavigation();
  const { colorScheme } = useColorScheme();
  const theme = THEME[colorScheme ?? 'light'];
  const alertDialog = useAlertDialog();

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const closeDrawer = () => {
    navigation.dispatch(DrawerActions.closeDrawer());
  };

  const toggleDrawer = () => {
    navigation.dispatch(DrawerActions.toggleDrawer());
  };

  const showAlert = (title: string, message: string) => {
    alertDialog.showAlert({ title, description: message });
  };

  const features = [
    {
      icon: Settings,
      title: 'Custom Header',
      description: 'Header với trigger button tùy chỉnh',
      onPress: () => showAlert('Custom Header', 'Header được tùy chỉnh hoàn toàn với các button actions')
    },
    {
      icon: Bell,
      title: 'Rich Drawer Content',
      description: 'Drawer với user profile và menu items',
      onPress: () => showAlert('Rich Drawer', 'Drawer có user profile, switches, và custom menu items')
    },
    {
      icon: User,
      title: 'User Profile Section',
      description: 'Hiển thị thông tin user trong drawer',
      onPress: () => showAlert('User Profile', 'Profile section với avatar và edit button')
    },
    {
      icon: Moon,
      title: 'Dark Mode Toggle',
      description: 'Chuyển đổi light/dark mode trong drawer',
      onPress: () => showAlert('Dark Mode', 'Toggle dark mode trực tiếp từ drawer')
    },
    {
      icon: Shield,
      title: 'Custom Menu Items',
      description: 'Menu items với icons, subtitles và chevrons',
      onPress: () => showAlert('Custom Menu', 'Menu items được style đẹp với nhiều thông tin')
    },
    {
      icon: Star,
      title: 'Interactive Elements',
      description: 'Switches, buttons và interactive components',
      onPress: () => showAlert('Interactive', 'Các element có thể tương tác như switches và buttons')
    }
  ];

  const actions = [
    {
      title: 'Mở Drawer',
      action: openDrawer,
      icon: '→',
      color: theme.primary
    },
    {
      title: 'Đóng Drawer',
      action: closeDrawer,
      icon: '←',
      color: '#10b981'
    },
    {
      title: 'Toggle Drawer',
      action: toggleDrawer,
      icon: '↔',
      color: '#f59e0b'
    }
  ];

  return (
    <>
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.primary }]}>
        <Text style={styles.headerTitle}>Custom Drawer Demo</Text>
        <Text style={styles.headerSubtitle}>Test các tính năng custom</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.foreground }]}>
          🎨 Custom Drawer & Header
        </Text>
        
        <Text style={[styles.subtitle, { color: theme.muted.foreground }]}>
          Layout này sử dụng custom trigger và drawer content với nhiều tính năng nâng cao.
        </Text>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <Text style={[styles.sectionTitle, { color: theme.foreground }]}>
            🎮 Drawer Controls
          </Text>
          {actions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.actionButton, { backgroundColor: action.color }]}
              onPress={action.action}
              activeOpacity={0.8}
            >
              <Text style={styles.actionIcon}>{action.icon}</Text>
              <Text style={styles.actionText}>{action.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Features List */}
        <View style={styles.featuresContainer}>
          <Text style={[styles.sectionTitle, { color: theme.foreground }]}>
            ✨ Tính năng Custom
          </Text>
          {features.map((feature, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.featureCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={feature.onPress}
              activeOpacity={0.7}
            >
              <View style={[styles.featureIcon, { backgroundColor: theme.primary + '20' }]}>
                <Icon as={feature.icon} color={theme.primary} size={24} />
              </View>
              <View style={styles.featureContent}>
                <Text style={[styles.featureTitle, { color: theme.foreground }]}>
                  {feature.title}
                </Text>
                <Text style={[styles.featureDescription, { color: theme.muted.foreground }]}>
                  {feature.description}
                </Text>
              </View>
              <Icon as={ChevronRight} color={theme.muted.foreground} size={16} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Instructions */}
        <View style={[styles.instructionsCard, { backgroundColor: theme.muted.background, borderColor: theme.border }]}>
          <Text style={[styles.instructionsTitle, { color: theme.foreground }]}>
            📋 Hướng dẫn sử dụng
          </Text>
          <Text style={[styles.instructionsText, { color: theme.muted.foreground }]}>
            • <Text style={{ fontWeight: 'bold' }}>Custom Header:</Text> Header hoàn toàn tùy chỉnh với trigger button{'\n'}
            • <Text style={{ fontWeight: 'bold' }}>Rich Drawer:</Text> User profile, settings, và interactive elements{'\n'}
            • <Text style={{ fontWeight: 'bold' }}>Swipe Gesture:</Text> Vuốt từ cạnh trái để mở drawer{'\n'}
            • <Text style={{ fontWeight: 'bold' }}>Dark Mode:</Text> Toggle trong drawer menu{'\n'}
            • <Text style={{ fontWeight: 'bold' }}>Custom Styling:</Text> Màu sắc và layout theo theme
          </Text>
        </View>
      </View>
    </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 50,
  },
  headerTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  actionsContainer: {
    marginBottom: 30,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  actionIcon: {
    fontSize: 20,
    marginRight: 12,
    color: 'white',
  },
  actionText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  featuresContainer: {
    marginBottom: 30,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    lineHeight: 18,
  },
  instructionsCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  instructionsText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
