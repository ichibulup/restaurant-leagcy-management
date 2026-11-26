import React from 'react';
import { NotificationProvider } from '@/components/provider/notification';
import { Drawer, DrawerGuestContent } from 'components/layout/drawer';
import { TabGuestContent } from '@/components/layout/tab';

export default function TabsLayout() {
  return (
    <>
      <NotificationProvider>
        <Drawer.Navigator
          drawerContent={DrawerGuestContent}
          screenOptions={{
            headerShown: false,
          }}>
          <Drawer.Screen name="pro" component={TabGuestContent} options={{}} />
        </Drawer.Navigator>
      </NotificationProvider>
    </>
  );
}
