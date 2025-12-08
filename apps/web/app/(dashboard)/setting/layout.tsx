"use client"

import React, { ReactNode } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuthContext } from "@/components/providers/auth"
import { useAuth } from "@/hooks/use-auth"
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
import { formatUserForUI, getUserRole } from "@/lib/auth/get-user-role"

export default function SettingsLayout({ children }: { children: ReactNode } ) {
  const { user, loading } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  
  // Redirect if not authenticated (using useEffect to prevent hydration mismatch)
  React.useEffect(() => {
    if (!loading && !user) {
      router.push('/sign-in')
    }
  }, [loading, user, router])
  
  const breadcrumbs = createBreadcrumbs(pathname, appGlobal.name)
  const userRole = getUserRole(user)
  
  return (
    <SidebarProvider>
      <AppSidebar 
        sidebar={settingsSidebar} 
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
