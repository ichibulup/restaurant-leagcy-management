import React, { useEffect, useRef } from 'react';
import { useRouter, Stack } from 'expo-router';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft, Home, Menu, SquarePen } from 'lucide-react-native';
import { useAuthContext } from '@/components/provider/auth';
import { getUserRole, getDefaultPathForRole } from '@/lib/utils/auth-helpers';
import { HeaderBack } from '@/components/layout/header';

export default function AuthLayout() {
  const router = useRouter();

  return (
    <>
      <HeaderBack />
    </>
  )
}
