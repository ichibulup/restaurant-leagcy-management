import * as React from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";
import { router } from "expo-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import {
  Settings,
  Calendar,
  Star,
  Bell,
  HelpCircle,
  Edit,
  Clock,
  Users,
  ChevronRight,
  HatGlasses,
  UserPlus,
  LogIn,
} from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { HeaderDrawer } from '@/components/layout/header';
import { AlertDialogModal, useAlertDialog } from "@/components/element/alert";
import { AvatarProfile } from '@/components/element/avatar';
import { formatCurrency } from '@/lib/utils/formatters';
import { Button } from '@/components/ui/button';

export default function ProfileScreen() {
  const alertDialog = useAlertDialog();

  return (
    <>
      <AlertDialogModal
        isOpen={alertDialog.isOpen}
        setIsOpen={alertDialog.setIsOpen}
        alert={alertDialog.alert}
      />
      <HeaderDrawer
        title="Tài khoản"
        icon={Settings}
        action={() => router.push('/(protected)/setting')}
      />
      <View className="flex-1 bg-background">
        <ScrollView className="flex-1">
          {/* Avatar guest */}
          <AvatarProfile text="Khách hàng" icon={HatGlasses} />
          <View className="flex-row p-4 gap-4">
            <Button
              onPress={() => router.push('/(auth)/sign-in')}
              className="flex-1">
              <Icon as={LogIn} size={24} className="text-background" />
              <Text className="font-semibold text-primary-foreground">Đăng nhập</Text>
            </Button>

            <Button
              onPress={() => router.push('/(auth)/sign-up')}
              className="flex-1">
              <Icon as={UserPlus} size={24} className="text-background" />
              <Text className="font-semibold">Đăng ký tài khoản</Text>
            </Button>
          </View>
        </ScrollView>
      </View>
    </>
  );
}
