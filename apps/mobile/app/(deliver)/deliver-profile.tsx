import * as React from "react";
import { ScrollView, TouchableOpacity, View, Alert, Image } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { router } from "expo-router";
import { BlurView } from 'expo-blur';
import * as SecureStore from 'expo-secure-store';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Icon } from "@/components/ui/icon";
import {
  Settings,
  Star,
  Bell,
  Users,
  Calendar,
  Clock,
  ChevronRight,
  Heart,
  Gift,
  CreditCard,
  MapPin,
  Receipt,
  Award,
  Edit,
  HelpCircle,
  Menu,
  CheckCheck,
  Camera,
  Pen,
  Pencil,
	Motorbike,
} from 'lucide-react-native';
import { HeaderDrawer } from '@/components/layout/header';
import { AvatarEdit } from "@/components/element/avatar";
import { useAuthContext } from "@/hooks/use-auth-context";
import { ActionTile } from "@/lib/utils/renderers";
import { useColorScheme } from "nativewind";
import { cn } from "@/lib/utils";

export default function DeliverProfile() {
  const { user, isLoading } = useAuthContext();
  const navigation = useNavigation();
  const [isScrolled, setIsScrolled] = React.useState(false);

  const handleScroll = (event: any) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    setIsScrolled(scrollY > 50);
  };

	const toggleDrawer = () => {
		navigation.dispatch(DrawerActions.toggleDrawer());
	}

  return (
    <>
      <HeaderDrawer
        position="right"
        title={user?.user_metadata.name}
        icon={Settings}
        action={() => router.push('/(settings)/general-setting')}
      />
      {/*<View*/}
      {/*	className={cn(*/}
      {/*		"absolute top-0 left-0 right-0 z-50 pt-16 pb-4 px-4 border-b transition-colors duration-200",*/}
      {/*		isScrolled ? "bg-background border-border" : "bg-transparent border-transparent"*/}
      {/*	)}*/}
      {/*>*/}
      {/*	<View className="flex-row items-center justify-between gap-3">*/}
      {/*		<Button*/}
      {/*			onPress={toggleDrawer}*/}
      {/*			size="icon"*/}
      {/*			variant="ghost"*/}
      {/*			className="bg-transparent active:bg-transparent hover:bg-transparent rounded-full p-4"*/}
      {/*		>*/}
      {/*			<Icon*/}
      {/*				as={Menu}*/}
      {/*				size={24}*/}
      {/*				// className="size-6"*/}
      {/*			/>*/}
      {/*		</Button>*/}
      {/*		<View className="flex-1 justify-center items-center overflow-hidden h-10">*/}
      {/*			<Text */}
      {/*				className={cn(*/}
      {/*					"text-lg font-semibold text-foreground transition-opacity duration-200",*/}
      {/*					isScrolled ? "opacity-100" : "opacity-0"*/}
      {/*				)}*/}
      {/*				numberOfLines={1}*/}
      {/*			>*/}
      {/*				{user?.user_metadata?.first_name ? `${user.user_metadata.first_name} ${user.user_metadata.last_name || ''}` : user?.email || 'Tài khoản'}*/}
      {/*			</Text>*/}
      {/*		</View>*/}
      {/*		<Button*/}
      {/*			variant="ghost"*/}
      {/*			size="icon"*/}
      {/*			onPress={() => router.push("/(settings)/general-setting")}*/}
      {/*			// className="w-10 h-10 rounded-full items-center justify-center"*/}
      {/*			className="bg-transparent active:bg-transparent hover:bg-transparent rounded-full"*/}
      {/*		>*/}
      {/*			<Icon as={Settings} className="size-6" />*/}
      {/*		</Button>*/}
      {/*	</View>*/}
      {/*</View>*/}

      <View className="flex-1 bg-background">
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24 }}
          onScroll={handleScroll}
          scrollEventThrottle={16}>
          {/* ===== Hero (Shopee-like) ===== */}
          <View className="bg-muted-foreground px-4">
            <View className="overflow-hidden rounded-3xl">
              <AvatarEdit
                className="pt-[136px]"
                type="edit"
                outline="border-muted-foreground"
                badge={{
                  text: 'Tài xế',
                  icon: Motorbike,
                  // color: 'text-yellow-400',
                }}
              />

              {/* Quick wallet / voucher strip */}
              <View className="flex-row justify-between bg-card px-4 py-3">
                <View className="items-center">
                  {/* <Text className="text-sm font-semibold">{userStats.totalBookings}</Text> */}
                  <Text className="mt-0.5 text-xs text-muted-foreground">Đặt bàn</Text>
                </View>
                <View className="items-center">
                  {/* <Text className="text-sm font-semibold">{userStats.favoriteRestaurants}</Text> */}
                  <Text className="mt-0.5 text-xs text-muted-foreground">Yêu thích</Text>
                </View>
                <View className="items-center">
                  {/* <Text className="text-sm font-semibold">{userStats.loyaltyPoints}</Text> */}
                  <Text className="mt-0.5 text-xs text-muted-foreground">Điểm</Text>
                </View>
                <View className="items-center">
                  {/* <Text className="text-sm font-semibold">{formatCurrency(userStats.totalSpent)}</Text> */}
                  <Text className="mt-0.5 text-xs text-muted-foreground">Đã chi</Text>
                </View>
              </View>
            </View>
          </View>

          {/* ===== Action Grid (mua sắm style) ===== */}
          <View className="p-4">
            {/* <SectionHeader title="Tiện ích nhanh" /> */}
            <View className="w-full flex-row flex-wrap justify-between gap-y-4">
              {/* <TouchableOpacity
								// onPress={onPress}
								className="w-1/4 p-2 aspect-square rounded-md items-center justify-start bg-destructive active:opacity-90"
							>
								<View className="w-9 h-9 rounded-full bg-secondary items-center justify-center">
									<Icon as={Heart} className="size-6 text-primary" />
								</View>
								<Text className="text-xs text-center" numberOfLines={2}>{"JP"}</Text>
							</TouchableOpacity> */}
              <ActionTile icon={Heart} label="Yêu thích" onPress={() => {}} />
              <ActionTile icon={Gift} label="Ưu đãi" onPress={() => {}} />
              <ActionTile icon={CreditCard} label="Thanh toán" onPress={() => {}} />
              <ActionTile icon={MapPin} label="Địa chỉ" onPress={() => {}} />
              <ActionTile icon={Receipt} label="Hóa đơn" onPress={() => {}} />
              <ActionTile icon={Bell} label="Thông báo" onPress={() => {}} />
              <ActionTile icon={Calendar} label="Đặt bàn" onPress={() => {}} />
              <ActionTile
                icon={Settings}
                label="Cài đặt"
                onPress={() => router.push('/(settings)/general-setting')}
              />
            </View>
          </View>
        </ScrollView>
      </View>
    </>
  );
}
