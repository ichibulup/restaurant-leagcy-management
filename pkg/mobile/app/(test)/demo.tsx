import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { DrawerActions } from '@react-navigation/native';
import { THEME } from "@/lib/theme";
import { useColorScheme } from 'nativewind';
import { Icon } from '@/components/ui/icon';
import { Menu, Home, UtensilsCrossed, Bell, MessageCircle, User } from 'lucide-react-native';

export default function DemoScreen() {
  const navigation = useNavigation();
  const { colorScheme } = useColorScheme();
  const theme = THEME[colorScheme ?? 'light'];

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const menuItems = [
    { icon: Home, title: 'Home', description: 'Main dashboard' },
    { icon: UtensilsCrossed, title: 'Restaurants', description: 'Manage restaurant locations' },
    { icon: Bell, title: 'Notifications', description: 'View alerts and updates' },
    { icon: MessageCircle, title: 'Messages', description: 'Customer communications' },
    { icon: User, title: 'Profile', description: 'Account settings' },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.primary }]}>
        <TouchableOpacity onPress={openDrawer} style={styles.menuButton}>
          <Icon as={Menu} color="white" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Restaurant Chain Management</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.foreground }]}>
          Welcome to the Demo Screen
        </Text>
        
        <Text style={[styles.subtitle, { color: theme.muted.foreground }]}>
          This screen demonstrates the drawer and tab navigation setup.
        </Text>

        {/* Feature Cards */}
        <View style={styles.featuresContainer}>
          {menuItems.map((item, index) => (
            <View 
              key={index} 
              style={[styles.featureCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <View style={[styles.iconContainer, { backgroundColor: theme.primary + '20' }]}>
                <Icon as={item.icon} color={theme.primary} size={24} />
              </View>
              <View style={styles.textContainer}>
                <Text style={[styles.featureTitle, { color: theme.foreground }]}>
                  {item.title}
                </Text>
                <Text style={[styles.featureDescription, { color: theme.muted.foreground }]}>
                  {item.description}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Instructions */}
        <View style={[styles.instructionsCard, { backgroundColor: theme.muted.background, borderColor: theme.border }]}>
          <Text style={[styles.instructionsTitle, { color: theme.foreground }]}>
            How to Use
          </Text>
          <Text style={[styles.instructionsText, { color: theme.muted.foreground }]}>
            • Tap the menu icon in the header to open the drawer{'\n'}
            • Swipe from the left edge to open the drawer{'\n'}
            • Use the bottom tabs to navigate between screens{'\n'}
            • The drawer will push the content to the right when opened
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 50, // Account for status bar
  },
  menuButton: {
    marginRight: 16,
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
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
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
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
