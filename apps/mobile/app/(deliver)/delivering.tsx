import React from 'react';
import { HeaderDrawer } from '@/components/layout/header';
import { Map } from 'lucide-react-native';

export default function Delivering() {
	return (
    <>
      <HeaderDrawer position="right" icon={Map} action={() => {}} title="Quản lý giao hàng" />
    </>
  );
}
