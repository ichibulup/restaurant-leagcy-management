"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search, MoreVertical } from "lucide-react"
import { useConversationList } from "@/hooks/use-realtime-chat"
import { useUser } from "@/hooks/use-user"
import { UserRole } from "@/lib/interfaces"
import {
  ConversationItem,
  type ConversationWithRelations,
  type UserLite,
} from "@/components/element/message"

export default function Message() {
  const router = useRouter()
  const { user } = useUser()
  const currentUserId = user?.id ?? ""
  const [searchQuery, setSearchQuery] = useState("")

  const {
    conversations,
    isLoading,
    error,
    refresh,
  } = useConversationList({
    userId: currentUserId || null,
    role: (user?.role as UserRole | null) ?? null,
  })


  const getUserDisplayName = (profile?: UserLite | null) => {
    if (!profile) return "Người dùng"
    const fullName =
      profile.fullName ||
      [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim() ||
      profile.email ||
      "Người dùng"
    return fullName
  }

  const getParticipant = (conversation: ConversationWithRelations) => {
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
      avatarUrl: null,
      isOnline: false,
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredConversations = useMemo(() => {
    if (!normalizedQuery) return conversations
    return conversations.filter((conv) => {
      const conversation = conv as ConversationWithRelations
      return getParticipant(conversation).name.toLowerCase().includes(normalizedQuery)
    })
  }, [conversations, currentUserId, normalizedQuery])

  const listContent = (
    <div className="flex h-full flex-col bg-white rounded-lg shadow-sm border overflow-hidden">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Tin nhắn</h2>
          <Button variant="ghost" size="icon">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Tìm kiếm cuộc trò chuyện..."
            className="pl-9"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="divide-y">
          {isLoading && filteredConversations.length === 0 ? (
            <div className="p-4 text-sm text-muted-foreground">
              Đang tải cuộc trò chuyện...
            </div>
          ) : error ? (
            <div className="p-4 space-y-2">
              <p className="text-sm text-destructive">{error}</p>
              <Button size="sm" variant="outline" onClick={refresh}>
                Thử lại
              </Button>
            </div>
          ) : filteredConversations.length > 0 ? (
            filteredConversations.map((conversation) => {
              const conv = conversation as ConversationWithRelations
              return (
                <ConversationItem
                  key={conv.id}
                  conversation={conv}
                  isActive={false}
                  action={() => router.push(`/message/${conv.id}`)}
                  currentUserId={currentUserId}
                />
              )
            })
          ) : (
            <div className="p-4 text-sm text-muted-foreground">
              Không có cuộc trò chuyện.
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )

  return (
    <div className="flex h-full flex-col">
      <main className="flex-grow p-0">
        <div className="flex h-full flex-col">
          <div className="md:hidden flex-1">{listContent}</div>
          <div className="hidden md:flex flex-1 items-center justify-center text-muted-foreground">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium">Chọn cuộc trò chuyện</h3>
              <p className="text-sm text-muted-foreground">
                Chọn từ danh sách bên trái để bắt đầu nhắn tin.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
