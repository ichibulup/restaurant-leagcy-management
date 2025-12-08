"use client"

import React, { useEffect, ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/elements/sidebar"
import { appGlobal, customerSidebar } from "@/constants/constants"
import { createBreadcrumbs } from "@/lib/general/old/breadcrumb-utils"
import { Dashbar } from "@/components/layout/dashbar"
import { Copyright } from "@/components/layout/copyright"
import { formatUserForUI, getUserRole } from "@/lib/auth/get-user-role"

export default function CustomerLayout({ children }: { children: ReactNode } ) {
  const { user, loading } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  
  const breadcrumbs = createBreadcrumbs(pathname, appGlobal.name)
  const userRole = getUserRole(user)
  
  // Redirect if not authenticated (using useEffect to prevent hydration mismatch)
  useEffect(() => {
    if (!loading && !user) {
      router.push('/sign-in')
    }
  }, [loading, user, router])
  
  return (
    <SidebarProvider>
      <AppSidebar 
        sidebar={customerSidebar} 
        global={appGlobal} 
        user={formatUserForUI(user)}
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
