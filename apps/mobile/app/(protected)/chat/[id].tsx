import React, { useEffect, useState } from 'react';
import { View, FlatList, KeyboardAvoidingView, Platform, ImageBackground, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { HeaderStack } from '@/components/layout/header';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Phone, Send, Paperclip, Smile, SendHorizonal, Info } from 'lucide-react-native';
import { useChatScroll } from '@/hooks/use-chat-scroll';
import { useRealtimeChat, ChatMessage } from '@/hooks/use-realtime-chat';
import { cn } from '@/lib/utils';

export default function ChatRoom() {
	const { id } = useLocalSearchParams<{ id: string, name: string, avatar: string }>();
	const router = useRouter();
	const [inputText, setInputText] = useState('');

	return (
		<KeyboardAvoidingView
			style={{ flex: 1 }}
			behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
			keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
		>
			{/* <HeaderStack
				// title={chatPartner.name}
				title={""}
				position="sides"
				iconLeft={ArrowLeft}
				actionLeft={() => router.back()}
				iconRight={Phone}
				actionRight={() => { }}
			/> */}
			<View className="pt-16 pb-4 px-4 border-b border-border">
				<View className="flex-row items-center justify-between gap-3">
					<Button
						onPress={() => router.back()}
						size="icon"
						variant="ghost"
						className="bg-transparent active:bg-transparent hover:bg-transparent rounded-full p-4"
					>
						<Icon
							as={ArrowLeft}
							size={24}
							// className="size-6"
						/>
					</Button>
					<TouchableOpacity
            className="flex-1 flex-row gap-2 justify-start items-center text-start"
            onPress={() => {}}
          >
						<Avatar
							alt={"otherPartyName"}
							className='w-10 h-10 rounded-full'
						>
							{/* <AvatarImage source={{ uri: otherPartyAvatar }} /> */}
							<AvatarFallback>
								<Text>{"otherPartyName".substring(0, 2).toUpperCase()}</Text>
							</AvatarFallback>
						</Avatar>
						<Text className="text-xl font-semibold text-foreground">
							Thông tin cá nhân
						</Text>
					</TouchableOpacity>
					<View className="flex-row gap-2">
						<Button
							variant="ghost"
							size="icon"
							onPress={() => router.push("/(settings)/general-setting")}
							className="w-10 h-10 rounded-full items-center justify-center"
						>
							<Icon as={Phone} className="size-6" />
						</Button>
						<Button
							variant="ghost"
							size="icon"
							onPress={() => router.push("/(settings)/general-setting")}
							className="w-10 h-10 rounded-full items-center justify-center"
						>
							<Icon as={Info} className="size-6" />
						</Button>
					</View>
				</View>
			</View>
			<Text>Chat Room {id}</Text>
			<View className="flex-1"></View>
			<SafeAreaView edges={['bottom']} className="flex-row bg-background p-4 pb-0 gap-4 border-t border-border">
				<View className="items-center justify-between gap-4">
					<Button
						size="icon"
						variant="ghost"
						className=""
						// onPress={onSubmit}
					>
						<Icon as={Paperclip}
							size={24}
							className=""
						/>
					</Button>
					{/*<View className="flex-1 justify-center items-center">*/}
					{/*  <Text className="text-lg font-semibold text-foreground">Tin nhắn</Text>*/}
					{/*</View>*/}
				</View>
				<View className="flex-1 items-center gap-4 rounded-md border-border">
					<Input
						value={inputText}
						keyboardType="email-address"
						textContentType="emailAddress"
						autoComplete="email"
						placeholder="Nhập tin nhắn..."
						onChangeText={setInputText}
						className="flex-1 h-9 border-muted-foreground"
						onSubmitEditing={() => { }}
					/>
					{/* <TouchableOpacity 
						onPress={() => setQuantity(Math.max(1, quantity - 1))}
						className="w-8 h-8 items-center justify-center"
					>
						<Icon as={Minus} size={20} className="text-foreground" />
					</TouchableOpacity>
					
					<Text className="text-lg font-semibold w-6 text-center">{quantity}</Text>
					
					<TouchableOpacity 
						onPress={() => setQuantity(quantity + 1)}
						className="w-8 h-8 items-center justify-center"
					>
						<Icon as={Plus} size={20} className="text-foreground" />
					</TouchableOpacity> */}
				</View>
				<View className="items-center justify-between gap-3">
					<Button
						size="icon"
						className=""
						// onPress={onSubmit}
					>
						<Icon as={SendHorizonal}
							size={24}
							className="text-background"
						/>
					</Button>
					{/*<View className="flex-1 justify-center items-center">*/}
					{/*  <Text className="text-lg font-semibold text-foreground">Tin nhắn</Text>*/}
					{/*</View>*/}
				</View>
			</SafeAreaView>
		</KeyboardAvoidingView>
	);
}

export function ChatRoomX() {
	const { id, name, avatar } = useLocalSearchParams<{ id: string, name: string, avatar: string }>();
	const router = useRouter();
	const [inputText, setInputText] = useState('');

	// Mock user info - in a real app, fetch this based on id
	const chatPartner = {
		name: name || "Stevano Clirover",
		avatar: avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
		isOnline: true
	};

	const currentUser = {
		name: "Me",
		username: "user-1"
	};

	const { messages, sendMessage, isConnected } = useRealtimeChat({
		roomName: `chat-${id}`,
		username: currentUser.name
	});

	const { flatListRef, scrollToBottom } = useChatScroll();

	// Scroll to bottom when new messages arrive
	useEffect(() => {
		if (messages.length > 0) {
			setTimeout(scrollToBottom, 100);
		}
	}, [messages, scrollToBottom]);

	const handleSend = async () => {
		if (!inputText.trim()) return;
		await sendMessage(inputText);
		setInputText('');
	};

	const renderMessage = ({ item }: { item: ChatMessage }) => {
		const isMe = item.user.name === currentUser.name;

		return (
			<View className={cn("flex-row mb-4 px-4", isMe ? "justify-end" : "justify-start")}>
				{!isMe && (
					<Avatar className="w-8 h-8 mr-2 mt-1" alt={chatPartner.name}>
						<AvatarImage source={{ uri: chatPartner.avatar }} />
						<AvatarFallback><Text>{chatPartner.name[0]}</Text></AvatarFallback>
					</Avatar>
				)}

				<View className={cn(
					"max-w-[75%] rounded-2xl px-4 py-3",
					isMe ? "bg-primary rounded-tr-none" : "bg-secondary rounded-tl-none"
				)}>
					{!isMe && (
						<Text className="text-xs font-semibold mb-1 text-foreground">{chatPartner.name}</Text>
					)}
					<Text className={cn("text-sm", isMe ? "text-primary-foreground" : "text-foreground")}>
						{item.content}
					</Text>
					<Text className={cn(
						"text-[10px] mt-1 self-end",
						isMe ? "text-primary-foreground/70" : "text-muted-foreground"
					)}>
						{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
					</Text>
				</View>
			</View>
		);
	};

	return (
		<View className="flex-1 bg-background">
			<HeaderStack
				// title={chatPartner.name}
				title={""}
				position="sides"
				iconLeft={ArrowLeft}
				actionLeft={() => router.back()}
				iconRight={Phone}
				actionRight={() => { }}
			/>

			{/* <ImageBackground 
        source={{ uri: "https://i.pinimg.com/736x/8c/98/99/8c98994518b575bfd8c949e91d20548b.jpg" }} 
        className="flex-1"
        resizeMode="cover"
        imageStyle={{ opacity: 0.05 }}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={{ paddingVertical: 16 }}
          onContentSizeChange={scrollToBottom}
          onLayout={scrollToBottom}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
          className="p-4 bg-background border-t border-border"
        >
          <View className="flex-row items-center gap-2">
            <Button variant="ghost" size="icon" className="rounded-full">
              <Icon as={Smile} size={24} className="text-muted-foreground" />
            </Button>
            
            <View className="flex-1 relative">
              <Input
                value={inputText}
                onChangeText={setInputText}
                placeholder="Type something..."
                className="pr-10 rounded-full bg-secondary border-0 h-12"
                onSubmitEditing={handleSend}
              />
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute right-1 top-1 rounded-full h-10 w-10"
              >
                <Icon as={Paperclip} size={20} className="text-muted-foreground" />
              </Button>
            </View>

            <Button 
              onPress={handleSend}
              className="rounded-xl h-12 w-12 bg-orange-500 hover:bg-orange-600"
              size="icon"
            >
              <Icon as={Send} size={20} className="text-white ml-0.5" />
            </Button>
          </View>
        </KeyboardAvoidingView>
      </ImageBackground> */}
		</View>
	);
}
