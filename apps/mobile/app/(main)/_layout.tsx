import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Drawer, DrawerMainContent } from 'components/layout/drawer';
import { NotificationProvider } from '@/components/provider/notification';
import { useAuthContext } from '@/hooks/use-auth-context';
import { getUserRole, canAccessSection, getUnauthorizedRedirectPath } from '@/lib/utils/auth-helpers';
import { TabCustomerContent } from '@/components/layout/tab';

export default function MainLayout() {
  const { user } = useAuthContext();
  const router = useRouter()
  
  // Role-based access control
  useEffect(() => {
    if (user) {
      const userRole = getUserRole(user)
      if (!canAccessSection(userRole, '(main)')) {
        const redirectPath = getUnauthorizedRedirectPath(userRole)
        console.log(`⚠️ User role ${userRole} cannot access (main), redirecting to ${redirectPath}`)
        router.replace(redirectPath as any)
      }
    }
  }, [router, user])

  return (
    <>
      <NotificationProvider>
        <Drawer.Navigator
          drawerContent={DrawerMainContent}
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
          <Drawer.Screen name="pro" component={TabCustomerContent} options={{}} />
        </Drawer.Navigator>
      </NotificationProvider>
    </>
  );
}
