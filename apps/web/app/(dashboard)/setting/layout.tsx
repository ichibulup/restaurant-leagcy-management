"use client"

import React, { ReactNode } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuthContext } from "@/components/providers/auth"
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/elements/sidebar"
import { ModeToggle } from "@/components/elements/mode-toggle"
import { appGlobal, settingsSidebar } from "@/constants/constants"
import { createBreadcrumbs } from "@/lib/general/old/breadcrumb-utils"
import { Dashbar } from "@/components/layout/dashbar"
import { Copyright } from "@/components/layout/copyright"
import { useAuth } from "@/hooks/use-auth"

export default function SettingsLayout({ children }: { children: ReactNode } ) {
  const { user, loading } = useAuthContext()
  const pathname = usePathname()
  const router = useRouter()
  
  // Show loading while checking auth
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    )
  }
  
  // Redirect if not authenticated
  if (!user) {
    router.push('/sign-in')
    return null
  }
  
  const breadcrumbs = createBreadcrumbs(pathname, appGlobal.name)
  
  return (
    <SidebarProvider>
      <AppSidebar 
        sidebar={settingsSidebar} 
        global={appGlobal} 
        user={{
          name: user.user_metadata?.full_name || user.email,
          email: user.email,
          avatar: user.user_metadata?.avatar_url || user.user_metadata?.picture
        }} 
      />
      <SidebarInset>
        <Dashbar>
          <SidebarTrigger className="-ml-1" />
        </Dashbar>
        <main className="flex flex-1 flex-col">
          <div className="container mx-auto p-6">
            {children}
          </div>
        </main>
        <Copyright />
      </SidebarInset>
    </SidebarProvider>
  )
}
