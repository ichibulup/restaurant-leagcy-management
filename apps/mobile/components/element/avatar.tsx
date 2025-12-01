import { ScrollView, TouchableOpacity, View, Alert, Image } from 'react-native';
import { useRouter } from "expo-router";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Text } from "@/components/ui/text";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Pencil, Camera, LucideIcon } from 'lucide-react-native';
import { cn } from '@/lib/utils';

export function AvatarEdit({
  outline,
  type,
  badge,
  className
}: {
  outline?: "border-muted-foreground" | "border-background";
  type?: "edit" | "upload";
  badge?: {
    color?: string;
    text: string;
    icon?: LucideIcon;
  };
  className?: string;
}) {
  const router = useRouter();

  return (
    <View className={cn("p-4 px-0", className,
      badge
      ? "flex-row justify-between items-end"
      : "flex justify-center items-center"
    )}>
      <View className="">
        <Avatar
          alt="Ichibulup de Gortheia's Avatar"
          className={cn('w-24 h-24 border-2 rounded-full', outline)}
        >
          <AvatarImage source={{ uri: "https://avatars.githubusercontent.com/u/95116413?v=4" }} />
          <AvatarFallback>
            <Text>RS</Text>
          </AvatarFallback>
        </Avatar>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => {
            if (type === 'edit') {
              router.push("/(settings)/information-setting")
            } else if (type === 'upload') {
              Alert.alert('Upload Avatar', 'Chức năng tải lên avatar chưa được triển khai.');
            } else {
              // Do nothing
            }
          }}
        >
          <View className={cn("flex justify-center items-center aspect-square w-8 h-8 absolute bottom-0 right-0 border-4 rounded-full", outline,
            outline === "border-muted-foreground" ? "bg-muted" : "bg-muted-foreground"
          )}>
            {type === 'edit' ? (
              <Icon as={Pencil} size={16} className="text-foreground" />
            ) : type === 'upload' ? (
              <Icon as={Camera} size={16} className="text-background" />
            ) : null}
          </View>
        </TouchableOpacity>
      </View>
      {badge && (
        <View className="">
          <Text className="text-xl font-bold text-foreground">
            {/*{user?.firstName ? `${user.firstName} ${user.lastName || ''}` : user?.emailAddresses[0]?.emailAddress}*/}
          </Text>
          <Badge variant="secondary" className="h-9 self-end">
            <Icon as={badge?.icon || Pencil} className="w-4 h-4" />
            <Text className="text-xs">{badge?.text}</Text>
          </Badge>
          {/* <Text className="text-sm text-muted self-end">Thành viên từ tháng 3/2024</Text> */}
        </View>
      )}
    </View>
  )
}