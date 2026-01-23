"use client"

import React from "react"
import { useParams, useRouter } from "next/navigation"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/element/pill-tabs"
import {
  BillingSettingsPanel,
  ConnectionsSettingsPanel,
  InformationForm,
  NotificationsSettingsPanel,
  SecuritySettingsPanel,
} from "@/components/form/mock/user"
import { Bell, CreditCard, Link2, Shield, User } from "lucide-react"

export default function InformationPage() {
  const router = useRouter()
  const params = useParams()
  const informationParam = params?.information as string | string[] | undefined
  const activeTab = Array.isArray(informationParam) ? informationParam[0] : informationParam
  const mounted = true

  const tabs = [
    { value: "account", label: "Tài khoản", icon: User },
    { value: "security", label: "Bảo mật", icon: Shield },
    { value: "billing", label: "Thanh toán", icon: CreditCard },
    { value: "notification", label: "Thông báo", icon: Bell },
    { value: "connection", label: "Kết nối", icon: Link2 },
  ]

  const currentTab = tabs.some((tab) => tab.value === activeTab) ? activeTab : "account"

  const handleTabChange = (value: string) => {
    const nextPath = value === "account" ? "/setting/information" : `/setting/information/${value}`
    router.push(nextPath)
  }

  return (
    <div className="w-full">
      {mounted ? (
        <Tabs value={currentTab} onValueChange={handleTabChange} className="space-y-6">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-2 p-1">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <TabsTrigger key={tab.value} value={tab.value} className="flex-none gap-2 px-4 py-2">
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </TabsTrigger>
              )
            })}
          </TabsList>

          <TabsContent value="account" className="space-y-6">
            <InformationForm />
          </TabsContent>
          <TabsContent value="security" className="space-y-6">
            <SecuritySettingsPanel />
          </TabsContent>
          <TabsContent value="billing" className="space-y-6">
            <BillingSettingsPanel />
          </TabsContent>
          <TabsContent value="notification" className="space-y-6">
            <NotificationsSettingsPanel />
          </TabsContent>
          <TabsContent value="connection" className="space-y-6">
            <ConnectionsSettingsPanel />
          </TabsContent>
        {/*  <UserProfile*/}
        {/*    path="/settings/information"*/}
        {/*    routing="path"*/}
        {/*    appearance={{*/}
        {/*      baseTheme: clerkBaseTheme,*/}
        {/*      elements: {*/}
        {/*        rootBox: {*/}
        {/*          display: "flex",*/}
        {/*          width: "100%",*/}
        {/*        },*/}
        {/*        cardBox: {*/}
        {/*          display: "flex",*/}
        {/*          width: "100%",*/}
        {/*          height: "calc(100vh - 116px - 48px - 1px)", // 56px (navbar) + 60px (footer) + 32px (padding`) + 1px (border)*/}
        {/*          background: "transparent",*/}
        {/*          border: "0",*/}
        {/*          padding: "0",*/}
        {/*        },*/}
        {/*      },*/}
        {/*    }}*/}
        {/*  >*/}
        {/*    /!* Custom page rendered at /settings/information/custom *!/*/}
        {/*    /!* <UserProfile.Page label="Information" labelIcon={<Dot />} url="custom">*/}
        {/*      <div className="space-y-4">*/}
        {/*        <h2 className="text-lg font-medium">Your information</h2>*/}
        {/*        <p className="text-sm text-muted-foreground">*/}
        {/*          Manage your custom profile information here.*/}
        {/*        </p>*/}
        {/*        <div className="rounded-md border p-4">*/}
        {/*          <p className="text-sm">This is a custom profile page content area.</p>*/}
        {/*        </div>*/}
        {/*      </div>*/}
        {/*    </UserProfile.Page> *!/*/}
        {/*  </UserProfile>*/}
        </Tabs>
      ) : (
        <>
          <div className="animate-pulse">
            <Skeleton className="w-full h-[(100vh - 116px - 48px - 1px)] bg-gray-200 rounded-lg"/>
          </div>
        </>
      )}
    </div>
  );
}
