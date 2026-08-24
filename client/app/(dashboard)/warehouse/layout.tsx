"use client"

import React, { useEffect, ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth";
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/element/sidebar"
import { appGlobal, warehouseSidebar } from "@/lib/constants"
import { Dashbar } from "@/components/layout/dashbar"
import { Copyright } from "@/components/layout/copyright"
import { useUser } from "@/hooks/use-user";

export default function DashboardLayout({ children }: { children: ReactNode } ) {
  const { isLoading } = useAuth()
  const { user } = useUser()
  const pathname = usePathname()
  const router = useRouter()
  const debug = typeof window !== 'undefined' && process.env.NEXT_PUBLIC_DEBUG_AUTH === 'true'
  
  // Redirect if not authenticated (but don't show loading to prevent hydration mismatch)
  useEffect(() => {
    if (!isLoading && !user && !debug) {
      // router.push('/sign-in')
    }
  }, [isLoading, user, debug])

  return (
    <SidebarProvider>
      <AppSidebar
        sidebar={warehouseSidebar}
        global={appGlobal}
        user={user}
      />
      <SidebarInset>
        <Dashbar>
          <SidebarTrigger className="" />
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
