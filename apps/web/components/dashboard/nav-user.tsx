"use client"

import React, { JSX } from "react";
import Link from "next/link"
import { useRouter } from "next/navigation";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/elements/sidebar"
import { Button } from "@/components/ui/button";
import {
  BadgeCheck,
  Bell,
  ChevronsUpDown,
  CreditCard,
  LogOut,
  Sparkles,
  Bolt
} from "lucide-react"
import { AppSidebarUserProps } from "@/constants/interfaces"
import { useAuthContext } from "@/components/providers/auth";
// import { SignedIn, SignedOut, UserButton, useUser, useClerk } from "@clerk/nextjs";
// import { UserResource } from "@clerk/types";
import { User } from "@supabase/supabase-js"
import { createClient } from '@/lib/supabase/client'
import { useAuth } from "@/hooks/use-auth";
import { formatUserForUI } from "@/lib/auth/get-user-role";

interface NavUserDropdownProps {
  // user: {
  //   id?: string | null
  //   username?: string | null
  //   name?: string | null
  //   email?: string | null
  //   role?: string | null
  //   avatar?: string | null
  //   // fullName?: string
  //   // imageUrl?: string
  // } | null | undefined
  user: User | null | undefined
}

export function NavUserDropdown({
  user
}: NavUserDropdownProps): JSX.Element {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
      router.push('/sign-in')
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback: redirect to home page anyway
      router.push('/');
    }
  };

  return (
    <>
      <DropdownMenuLabel className="p-0 font-normal">
        <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
          <Avatar className="h-9 w-9 rounded-md">
            <AvatarImage
              src={user?.user_metadata?.avatar ?? undefined}
              alt={user?.user_metadata?.full_name ?? `${user?.user_metadata?.first_name ?? ''} ${user?.user_metadata?.last_name ?? ''}`}
            />
            <AvatarFallback className="rounded-md" suppressHydrationWarning>
              {(user?.user_metadata?.first_name?.charAt(0) ?? 'U').toUpperCase()}
              {(user?.user_metadata?.last_name?.charAt(0) ?? 'A').toUpperCase()}
            </AvatarFallback>
            {/* <AvatarImage src={user?.imageUrl} alt={`${user?.fullName}`} /> */}
            {/* <AvatarFallback className="rounded-md">JG</AvatarFallback> */}
            {/* <AvatarImage src={nullToUndefined(user?.avatar)} alt={nullToUndefined(user?.name)} /> */}
            {/* <AvatarFallback className="rounded-md">CN</AvatarFallback> */}
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium" suppressHydrationWarning>
              {user?.user_metadata?.full_name ?? `${user?.user_metadata?.first_name} ${user?.user_metadata?.last_name}`}
            </span>
            <span className="truncate text-xs" suppressHydrationWarning>
              {user?.email}
            </span>
            {/* <span className="truncate font-medium">{user?.username || user?.fullName}</span> */}
            {/* <span className="truncate text-xs">{user?.emailAddresses?.[0]?.emailAddress}</span> */}
            {/* <span className="truncate font-medium">{user?.name}</span> */}
            {/* <span className="truncate text-xs">{user?.email}</span> */}
          </div>
        </div>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem className="h-9 gap-3 p-2.5">
          <BadgeCheck className="h-4 w-4" />
          <Link href="/setting/information">Tài khoản</Link>
        </DropdownMenuItem>
        <DropdownMenuItem className="h-9 gap-3 p-2.5">
          <CreditCard className="h-4 w-4" />
          Thanh toán
        </DropdownMenuItem>
        <DropdownMenuItem className="h-9 gap-3 p-2.5">
          <Bell className="h-4 w-4" />
          Thông báo
        </DropdownMenuItem>
        <DropdownMenuItem className="h-9 gap-3 p-2.5">
          <Bolt className="h-4 w-4" />
          <Link href="/setting">Cài đặt</Link>
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem className="h-9 gap-3 p-2.5" onClick={handleLogout}>
        {/*   disabled={isLoggingOut} */}
        <LogOut className="h-4 w-4" />
        {/*{isLoggingOut ? 'Logging out...' : 'Log out'}*/}
        Đăng xuất
      </DropdownMenuItem>
    </>
  );
}

export function NavUser({
  user,
  type,
  size = "icon",
  side = "bottom",
  align = "end"
}: AppSidebarUserProps) {
  const { isMobile } = useSidebar();
  // const { user } = useUser();
  // const { user } = {
  //   user: {
  //     id: "usr_123",
  //     username: "johndoe",
  //     fullName: "",
  //     emailAddresses: [
  //       {
  //         id: "eml_123",
  //         emailAddress: "",
  //       },
  //     ],
  //     imageUrl: "https://example.com/avatar.jpg",
  //   }
  // };
  console.log("NavUser user:", user);

  // Helper function để chuyển đổi null thành undefined
  const nullToUndefined = (value: string | null | undefined): string | undefined => {
    return value === null ? undefined : value
  }

  return (
    <>
      {type === "navbar" ? (
        <>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 p-0 cursor-pointer"
              >
                <Avatar className="h-9 w-9 rounded-md">
                  <AvatarImage
                    src={user?.user_metadata?.avatar ?? undefined}
                    alt={user?.user_metadata?.full_name ?? `${user?.user_metadata?.first_name ?? ''} ${user?.user_metadata?.last_name ?? ''}`}
                  />
                  <AvatarFallback className="rounded-md" suppressHydrationWarning>
                    {(user?.user_metadata?.first_name?.charAt(0) ?? 'U').toUpperCase()}
                  </AvatarFallback>
                  {/* <AvatarImage src={user?.imageUrl} alt={`${user?.fullName}`} /> */}
                  {/* <AvatarImage src={user?.avatar!} alt={`${user?.name}`} /> */}
                  {/* <AvatarFallback className="rounded-md">JG</AvatarFallback> */}
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
              side={isMobile ? "bottom" : "right"}
              align={align}
              sideOffset={4}
            >
              <NavUserDropdown user={user} />
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      ) : type === "sidebar" ? (
        <>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  {size === "lg" ? (
                    <SidebarMenuButton
                      size="lg"
                      className="h-14 data-[active=true]:bg-professional-main/24 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                    >
                      <Avatar className="h-9 w-9 rounded-md">
                        <AvatarImage
                          src={user?.user_metadata?.avatar ?? undefined}
                          alt={user?.user_metadata?.full_name ?? `${user?.user_metadata?.first_name ?? ''} ${user?.user_metadata?.last_name ?? ''}`}
                        />
                        <AvatarFallback className="bg-professional-main rounded-md" suppressHydrationWarning>
                          {(user?.user_metadata?.first_name?.charAt(0) ?? 'U').toUpperCase()}
                        </AvatarFallback>
                        {/* <AvatarImage src={user?.imageUrl} alt={`${user?.fullName}`} /> */}
                        {/* <AvatarImage src={user?.avatar!} alt={`${user?.name}`} /> */}
                        {/* <AvatarFallback className="bg-professional-main rounded-md">JG</AvatarFallback> */}
                        {/* <AvatarImage src={nullToUndefined(user?.avatar)} alt={nullToUndefined(user?.name)} /> */}
                        {/* <AvatarFallback className="rounded-lg">WD</AvatarFallback> */}
                      </Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-medium" suppressHydrationWarning>
                          {user?.user_metadata?.full_name ?? `${user?.user_metadata?.first_name} ${user?.user_metadata?.last_name}`}
                        </span>
                        <span className="truncate text-xs" suppressHydrationWarning>{user?.email}</span>
                        {/* <span className="truncate font-medium">{user?.username || user?.fullName}</span> */}
                        {/* <span className="truncate text-xs">{user?.emailAddresses?.[0]?.emailAddress}</span> */}
                        {/* <span className="truncate font-medium">{user?.name}</span> */}
                        {/* <span className="truncate text-xs">{user?.email}</span> */}
                      </div>
                      <ChevronsUpDown className="ml-auto size-4" />
                    </SidebarMenuButton>
                  ) : size === "icon" ? (
                    <SidebarMenuButton
                      size="default"
                      className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground h-9 md:p-0"
                    >
                      <Avatar className="h-9 w-9 rounded-md">
                        <AvatarImage
                          src={user?.user_metadata?.avatar ?? undefined}
                          alt={user?.user_metadata?.full_name ?? `${user?.user_metadata?.first_name ?? ''} ${user?.user_metadata?.last_name ?? ''}`}
                        />
                        <AvatarFallback className="bg-professional-main rounded-md" suppressHydrationWarning>
                          {(user?.user_metadata?.first_name?.charAt(0) ?? 'U').toUpperCase()}
                        </AvatarFallback>
                        {/* <AvatarImage src={user?.imageUrl} alt={`${user?.fullName}`} /> */}
                        {/* <AvatarFallback className="rounded-md">JG</AvatarFallback> */}
                        {/* <AvatarImage src={nullToUndefined(user?.avatar)} alt={nullToUndefined(user?.name)} /> */}
                        {/* <AvatarFallback className="rounded-lg">WD</AvatarFallback> */}
                      </Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-medium" suppressHydrationWarning>{user?.user_metadata?.first_name} {user?.user_metadata?.last_name}</span>
                        <span className="truncate text-xs" suppressHydrationWarning>{user?.email}</span>
                        {/* <span className="truncate font-medium">{user?.username || user?.fullName}</span> */}
                        {/* <span className="truncate text-xs">{user?.emailAddresses?.[0]?.emailAddress}</span> */}
                        {/* <span className="truncate font-medium">{user?.name}</span> */}
                        {/* <span className="truncate text-xs">{user?.email}</span> */}
                      </div>
                      <ChevronsUpDown className="ml-auto size-4" />
                    </SidebarMenuButton>
                  ) : (
                    <>
                      <SidebarMenuButton
                        className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground h-9 md:p-0"
                      >
                        <Avatar className="h-9 w-9 rounded-md">
                          <AvatarImage
                            src={user?.user_metadata?.avatar ?? undefined}
                            alt={user?.user_metadata?.full_name ?? `${user?.user_metadata?.first_name ?? ''} ${user?.user_metadata?.last_name ?? ''}`}
                          />
                          <AvatarFallback className="rounded-md" suppressHydrationWarning>
                            {(user?.user_metadata?.first_name?.charAt(0) ?? 'U').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="grid flex-1 text-left text-sm leading-tight">
                          <span className="truncate font-medium" suppressHydrationWarning>{user?.user_metadata?.first_name} {user?.user_metadata?.last_name}</span>
                          <span className="truncate text-xs" suppressHydrationWarning>{user?.email}</span>
                        </div>
                        <ChevronsUpDown className="ml-auto size-4" />
                      </SidebarMenuButton>
                      {/* <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 p-0 cursor-pointer"
                      >
                        <Avatar className="h-9 w-9 rounded-md">
                          <AvatarImage src={user?.imageUrl} alt={`${user?.fullName}`} />
                          <AvatarFallback className="rounded-md">JG</AvatarFallback>
                        </Avatar>
                      </Button> */}
                    </>
                  )}
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                  // side={isMobile ? "bottom" : "right"}
                  side={isMobile ? "bottom" : side}
                  align={align}
                  sideOffset={4}
                >
                  <NavUserDropdown user={user} />
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </>
      ) : (
        <></>
      )}
    </>
  )
}
