import React from 'react';
import { View, ScrollView } from 'react-native';
import { Text } from '@/components/ui/text';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TermsScreen() {
  return (
    <ScrollView 
      contentContainerClassName="p-4"
      showsVerticalScrollIndicator={false}
    >
        <Card>
          <CardHeader>
            <CardTitle>Điều khoản sử dụng</CardTitle>
          </CardHeader>
          <CardContent>
            <Text className="text-sm text-muted-foreground leading-6">
              {/* Nội dung điều khoản sử dụng - bạn tự soạn */}
              Đây là nội dung điều khoản sử dụng...
            </Text>
          </CardContent>
        </Card>
      </ScrollView>
  );
}
