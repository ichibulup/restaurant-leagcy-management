import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Drawer, DrawerDeliveryContent } from 'components/layout/drawer';
import { NotificationProvider } from '@/components/provider/notification';
import { useAuthContext } from '@/hooks/use-auth-context';
import { getUserRole, canAccessSection, getUnauthorizedRedirectPath } from '@/lib/utils/auth-helpers';
import { TabDeliveryContent } from '@/components/layout/tab';

export default function DeliverLayout() {
  const { user } = useAuthContext()
  const router = useRouter()
  
  // Role-based access control
  useEffect(() => {
    if (user) {
      const userRole = getUserRole(user)
      if (!canAccessSection(userRole, '(deliver)')) {
        const redirectPath = getUnauthorizedRedirectPath(userRole)
        console.log(`⚠️ User role ${userRole} cannot access (deliver), redirecting to ${redirectPath}`)
        router.replace(redirectPath as any)
      }
    }
  }, [router, user])

  return (
    <>
      <NotificationProvider>
        <Drawer.Navigator
          drawerContent={DrawerDeliveryContent}
          screenOptions={{
            // header: () => <DrawerContent />,
            headerShown: false,
            // swipeEnabled: true,
            // swipeEdgeWidth: 50,

            // drawerIcon: ({ color, size }) => (
            //   <Button>
            //     <Icon as={Home} color={color} size={size} />
            //   </Button>
            // ),
          }}>
          <Drawer.Screen name="pro" component={TabDeliveryContent} options={{}} />
        </Drawer.Navigator>
      </NotificationProvider>
    </>
  );
}
