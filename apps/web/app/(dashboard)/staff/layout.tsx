"use client"

import React, { ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/elements/sidebar"
import { appGlobal, staffSidebar } from "@/constants/constants"
import { createBreadcrumbs } from "@/utils/breadcrumb-utils"
import { Dashbar } from "@/components/layout/dashbar"
import { Copyright } from "@/components/layout/copyright"

export default function StaffLayout({ children }: { children: ReactNode } ) {
  const { user } = {
    user: {
      fullName: "Dashboard",
      emailAddresses: [
        {
          emailAddress: "Email",
        }
      ],
      imageUrl: "/images/logo.png",
    }
  }
  const pathname = usePathname()
  const router = useRouter()
  
  const breadcrumbs = createBreadcrumbs(pathname, appGlobal.name)
  
  return (
    <SidebarProvider>
      <AppSidebar 
        sidebar={staffSidebar} 
        global={appGlobal} 
        user={{
          name: user?.fullName,
          email: user?.emailAddresses[0]?.emailAddress,
          avatar: user?.imageUrl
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
