"use client"

import React, { JSX, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { usePathname, useRouter } from "next/navigation";
import { createBreadcrumbs } from "@/lib/general/old/breadcrumb-utils";
import { appGlobal, administratorSidebar, } from "@/constants/constants";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/elements/sidebar";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { Dashbar } from "@/components/layout/dashbar";
import { Copyright } from "@/components/layout/copyright";
import { formatUserForUI, getUserRole } from "@/lib/auth/get-user-role";

export default function AdministratorLayout({
  children
}: {
  children: JSX.Element
}) {
  const { user, loading } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  // Redirect if not authenticated (using useEffect to prevent hydration mismatch)
  useEffect(() => {
    if (!loading && !user) {
      router.push('/sign-in')
    }
  }, [loading, user, router])

  const breadcrumbs = createBreadcrumbs(pathname, appGlobal.name)
  const userRole = getUserRole(user)

  return (
    <SidebarProvider>
      <AppSidebar
        sidebar={administratorSidebar}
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
