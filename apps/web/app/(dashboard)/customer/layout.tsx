"use client"

import React, { ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { appGlobal, customerSidebar } from "@/constants/constants"
import { createBreadcrumbs } from "@/lib/general/old/breadcrumb-utils"
import { Dashbar } from "@/components/layout/dashbar"
import { Copyright } from "@/components/layout/copyright"

export default function CustomerLayout({ children }: { children: ReactNode } ) {
  const { user, loading } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  
  const breadcrumbs = createBreadcrumbs(pathname, appGlobal.name)
  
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
  
  return (
    <SidebarProvider>
      <AppSidebar 
        sidebar={customerSidebar} 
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
