import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Label } from '@/components/ui/label';
import { ChevronRight, LucideIcon } from 'lucide-react-native';
import { cn } from '@/lib/utils';

export const ActionTile = ({
	icon,
	label,
	onPress
}: {
	icon: LucideIcon;
	label: string;
	onPress?: () => void
}) => (
	<TouchableOpacity
    onPress={onPress}
    className="w-1/4 p-2 aspect-square rounded-md items-center justify-start bg-destructive active:opacity-90"
  >
		<View className="w-9 h-9 rounded-full bg-secondary items-center justify-center">
			<Icon as={icon} className="size-6 text-primary" />
		</View>
		<Text className="text-xs text-center" numberOfLines={2}>{label}</Text>
	</TouchableOpacity>
);

export const SettingAction = ({
	icon,
	title,
	onPress,
	rightElement
}: {
	icon?: LucideIcon;
	title: string;
	onPress?: () => void;
	rightElement?: React.ReactNode;
}) => (
	<>
		<TouchableOpacity
			className="flex-row justify-between w-full py-2 items-center"
			onPress={onPress}
			disabled={!onPress}
		>
			<View className="flex-row items-center gap-2">
				{icon && (
					<View className={cn("justify-center items-center h-9 w-9 rounded-full", true ? "border border-border bg-background" : "bg-secondary")}>
						<Icon as={icon} size={24} />
					</View>
				)}
				<Text>{title}</Text>
			</View>
			{rightElement ? rightElement : <Icon as={ChevronRight} size={24} className="text-muted-foreground" />}
		</TouchableOpacity>
	</>
)

export const SettingSwitch = ({
	icon,
	label,
	checked,
	onCheckedChange,
}: {
	icon: React.ReactNode;
	label: string;
	checked: boolean;
	onCheckedChange: (checked: boolean) => void;
}) => (
	<>
		<View
			className="flex-row justify-between items-center w-full py-2"
		// variant="ghost"
		>
			<Label
				nativeID="japtor"
				htmlFor="japtor"
			// onPress={onPress}
			>
				{label}
			</Label>
			<Switch
				id="japtor"
				nativeID="japtor"
				checked={checked}
				onCheckedChange={onCheckedChange}
			// className="border-foreground"
			/>
		</View>
	</>
)