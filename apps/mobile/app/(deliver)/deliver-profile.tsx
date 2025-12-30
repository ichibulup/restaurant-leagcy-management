import * as React from "react";
import { ScrollView, TouchableOpacity, View, Image } from 'react-native';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { router } from "expo-router";
import { Text } from "@/components/ui/text";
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
import { AvatarEdit, AvatarProfile } from "@/components/element/avatar";
import { useAuthContext } from "@/hooks/use-auth-context";
import { ActionTile } from "@/components/element/flat-scroll";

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
      <View className="flex-1 bg-background">
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24 }}
          onScroll={handleScroll}
          scrollEventThrottle={16}>
          <AvatarProfile text="Tài xế" icon={Motorbike}/>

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
