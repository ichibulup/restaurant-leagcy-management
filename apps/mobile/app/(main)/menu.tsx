import React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Text } from '@/components/ui/text';

export default function MenuTabScreen() {
  useEffect(() => {
    // Redirect to the restaurant menu page
    // router.replace('/(restaurant)/menu');
  }, []);

  return (
    <>
      <SafeAreaView className="flex-1 bg-background">
        <Text>
          Japtor
        </Text>
      </SafeAreaView>
    </>
  );
}
