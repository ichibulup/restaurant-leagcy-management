"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import { ModeToggle } from "@/components/element/mode-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  Avatar,
  AvatarFallback,
  AvatarImage
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useConversationChat } from "@/hooks/use-realtime-chat";
import { useChatScroll } from "@/hooks/use-chat-scroll";
import { useUser } from "@/hooks/use-user";
import { formatMessageTime } from "@/lib/utils/formatters";
import {
  type ConversationWithRelations,
  type UserLite,
} from "@/components/element/message";
import {
  BellOff,
  EllipsisVertical,
  MessageCircleQuestion,
  MessageCircleWarning,
  MessageCircleX,
  Phone,
  Send,
  User,
  Video
} from "lucide-react";
import { AvatarDefault, AvatarDetail } from "@/components/element/avatar";

export default function MessageDetailPage() {
  const { containerRef, scrollToBottom } = useChatScroll()
  const params = useParams()
  const rawId = params.id as string | string[] | undefined
  const id = Array.isArray(rawId) ? rawId[0] : rawId ?? ""
  const { user } = useUser()
  const currentUserId = user?.id ?? ""
  const [inputText, setInputText] = useState("")


  const getUserDisplayName = (profile?: UserLite | null) => {
    if (!profile) return "Người dùng"
    const fullName =
      profile.fullName ||
      [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim() ||
      profile.email ||
      "Người dùng"
    return fullName
  }

  const getParticipant = (conversation?: ConversationWithRelations | null) => {
    if (!conversation) {
      return {
        name: "Cuộc trò chuyện",
        avatarUrl: "/avatar/waddles.jpeg",
        isOnline: false,
      }
    }

    const isCustomer = conversation.customerId === currentUserId

    if (isCustomer) {
      if (conversation.staff) {
        return {
          name: getUserDisplayName(conversation.staff),
          avatarUrl: conversation.staff.avatarUrl ?? null,
          isOnline: conversation.staff.isOnline,
        }
      }
      if (conversation.restaurant) {
        return {
          name: conversation.restaurant.name || "Nhà hàng",
          avatarUrl: conversation.restaurant.logoUrl ?? null,
          isOnline: true,
        }
      }
    } else {
      if (conversation.customer) {
        return {
          name: getUserDisplayName(conversation.customer),
          avatarUrl: conversation.customer.avatarUrl ?? null,
          isOnline: conversation.customer.isOnline,
        }
      }
      if (conversation.staff) {
        return {
          name: getUserDisplayName(conversation.staff),
          avatarUrl: conversation.staff.avatarUrl ?? null,
          isOnline: conversation.staff.isOnline,
        }
      }
    }

    return {
      name: conversation.title || "Cuộc trò chuyện",
      avatarUrl: "/avatar/waddles.jpeg",
      isOnline: false,
    }
  }


  const {
    conversation,
    messages,
    isLoading,
    error,
    isSending,
    sendMessage,
    refresh,
  } = useConversationChat({
    conversationId: id || null,
    userId: currentUserId || null,
  })

  useEffect(() => {
    // Scroll to bottom whenever messages change
    scrollToBottom()
  }, [messages, scrollToBottom])

  const displayData = useMemo(
    () => getParticipant(conversation as ConversationWithRelations | null),
    [conversation, currentUserId]
  )
  
  // Get initials for avatar fallback
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const handleSend = useCallback(async () => {
    const content = inputText.trim()
    if (!content || !id) return
    const success = await sendMessage(content)
    if (success) {
      setInputText("")
    }
  }, [id, inputText, sendMessage])

  const canSend = inputText.trim().length > 0 && Boolean(id) && !isSending

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-14 shrink-0 border-b items-center gap-2 ease-linear">
        <div className="flex flex-1 items-center justify-between gap-3 px-6">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 p-0 relative cursor-pointer"
          >
            <AvatarDefault title={getInitials(displayData.name)} image={displayData.avatarUrl}/>

            {/*<Avatar className="h-9 w-9 rounded-md">*/}
            {/*  <AvatarImage src={displayData.avatarUrl || undefined} alt={getInitials(displayData.name)} />*/}
            {/*  <AvatarFallback className="rounded-md">{getInitials(displayData.name)}</AvatarFallback>*/}
            {/*</Avatar>*/}
            {displayData.isOnline ? (
              <div className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-background bg-green-500"></div>
            ) : null}
          </Button>
          <AvatarDetail title={displayData.name} description={displayData.isOnline ? "Hoạt động" : "Ngoại tuyến"}/>

          {/* <div className={`flex gap-2 mb-4 ${isOwn ? 'justify-end' : 'justify-start'}`}>
            {!isOwn && (
              <Avatar className="w-8 h-8 mt-1">
                <AvatarImage src={user?.avatar} alt={user?.name} />
                <AvatarFallback>{user?.name.charAt(0)}</AvatarFallback>
              </Avatar>
            )}

            <div className={`max-w-xs lg:max-w-md ${isOwn ? 'order-1' : 'order-2'}`}>
              <div
                className={`px-4 py-2 rounded-2xl ${isOwn
                    ? 'bg-blue-500 text-white rounded-br-md'
                    : 'bg-gray-100 text-gray-900 rounded-bl-md'
                  }`}
              >
                <p className="text-sm">{message.content}</p>
              </div>
              <div className={`flex items-center gap-2 mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                <span className="text-xs text-gray-500">
                  {formatMessageTime(message.timestamp)}
                </span>
                {isOwn && (
                  <div className="flex">
                    <div className="w-4 h-4 text-blue-500">
                      <svg viewBox="0 0 16 16" fill="currentColor">
                        <path d="M10.97 4.97a.235.235 0 0 0-.02.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-1.071-1.05z" />
                      </svg>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {isOwn && (
              <Avatar className="w-8 h-8 mt-1 order-2">
                <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
              </Avatar>
            )}
          </div> */}

          {/* <View className="flex-1">
            <View className="mb-1 flex-row items-start justify-between">
              <View className="flex-row items-center">
                <Text
                  className="mr-2 font-semibold text-foreground"
                  numberOfLines={1}
                >
                  {chat.name}
                </Text>
              </View>
            </View>


            <View className="flex-row justify-between items-center gap-2">
              <Text
                className="text-sm text-muted-foreground flex-1"
                numberOfLines={1}
              >
                {chat.lastMessage}
              </Text>
              <View className="flex-row items-center">
                <Icon
                  as={Dot}
                  className="h-4 w-4"
                />
                <Text
                  className="text-sm text-muted-foreground"
                  numberOfLines={1}
                >
                  {chat.time}
                </Text>
              </View>
            </View>
          </View>
          <View>
            {chat.unreadCount > 0 ? (
              <Badge className="bg-background size-10 p-0 rounded-full">
                <View
                  className="bg-destructive h-4 w-4 rounded-full border-2 border-background"
                />
              </Badge>
            ) : (
              <Badge className="bg-background size-10 p-0 rounded-full">
                
                <Text
                  className="bg-background h-4 w-4 rounded-full border-background"
                >
                  <Icon
                    as={BellOff}
                    className="w-4 h-4 text-foreground"
                  />
                </Text>
              </Badge>
            )}
          </View> */}

          <div className="items-center">
            <div className="ml-auto flex items-center space-x-2">
              <Button variant="ghost" size="icon" className="relative">
                <Phone className="h-6 w-6" />
              </Button>
              <Button variant="ghost" size="icon" className="relative">
                <Video className="h-6 w-6" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative">
                    <EllipsisVertical className="h-6 w-6" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="">
                  {/* <DropdownMenuLabel>Thông báo</DropdownMenuLabel> */}
                  <DropdownMenuGroup>
                    <DropdownMenuItem>
                      <User className="mr-2 h-4 w-4" />
                      Xem tài khoản
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <BellOff className="mr-2 h-4 w-4" />
                      Tắt thông báo
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <MessageCircleX className="mr-2 h-4 w-4" />
                      Chặn người dùng
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <MessageCircleQuestion className="mr-2 h-4 w-4" />
                      Xoá đoạn chat
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <MessageCircleWarning className="mr-2 h-4 w-4" />
                      Báo cáo
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-grow p-0">
        <div className="flex h-[calc(100vh-173px)] flex-col">
          <div ref={containerRef} className="flex-1 overflow-y-auto p-6">
            {!id ? (
              <div className="text-center text-sm text-muted-foreground">
                Không tìm thấy cuộc trò chuyện.
              </div>
            ) : isLoading && messages.length === 0 ? (
              <div className="text-center text-sm text-muted-foreground">
                Đang tải tin nhắn...
              </div>
            ) : error ? (
              <div className="flex flex-col items-center gap-2 text-sm text-destructive">
                <p>{error}</p>
                <Button size="sm" variant="outline" onClick={refresh}>
                  Thử lại
                </Button>
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center text-sm text-muted-foreground">
                Chưa có tin nhắn. Hãy bắt đầu cuộc trò chuyện!
              </div>
            ) : (
              <div className="space-y-1">
                {messages.map((message) => {
                  const isOwn = message.senderId === currentUserId
                  return (
                    <div
                      key={message.id}
                      className={`flex gap-2 mb-4 ${isOwn ? "justify-end" : "justify-start"}`}
                    >
                      {!isOwn && (
                        <AvatarDefault title={getInitials(displayData.name)} image={displayData.avatarUrl}/>
                      )}

                      <div className={`max-w-xs lg:max-w-md ${isOwn ? "order-1" : "order-2"}`}>
                        <div
                          className={`px-4 py-2 rounded-2xl ${
                            isOwn
                              ? "bg-professional-main text-white rounded-br-md"
                              : "bg-foreground text-background rounded-bl-md"
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                        </div>
                        <div className={`flex items-center gap-2 mt-1 ${isOwn ? "justify-end" : "justify-start"}`}>
                          <span className="text-xs text-gray-500">
                            {formatMessageTime(message.createdAt)}
                          </span>
                        </div>
                      </div>

                      {isOwn && (
                        <AvatarDefault title={getInitials(user?.fullName!)} image={user?.avatarUrl} className="order-2"/>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="border-t px-6 py-2">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Input
                  value={inputText}
                  onChange={(event) => setInputText(event.target.value)}
                  placeholder="Nhập tin nhắn..."
                  disabled={!id || isSending}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault()
                      void handleSend()
                    }
                  }}
                />
              </div>
              <Button onClick={() => void handleSend()} disabled={!canSend}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
