import React from 'react';
import { View, ScrollView } from 'react-native';
import { Text } from '@/components/ui/text';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function PrivacyScreen() {
  return (
    <ScrollView 
      contentContainerClassName="p-4"
      showsVerticalScrollIndicator={false}
    >
        <Card>
          <CardHeader>
            <CardTitle>Chính sách bảo mật</CardTitle>
          </CardHeader>
          <CardContent>
            <Text className="text-sm text-muted-foreground leading-6">
              {/* Nội dung chính sách bảo mật - bạn tự soạn */}
              Đây là nội dung chính sách bảo mật...
            </Text>
          </CardContent>
        </Card>
      </ScrollView>
  );
}
