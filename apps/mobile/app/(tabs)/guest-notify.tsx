import { ScrollView, View, TouchableOpacity } from "react-native";
import { Link, Stack, useRouter } from "expo-router";
import { Text } from "@/components/ui/text";
import { Card, CardContent } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { ArrowLeft, SquarePen, Settings, Check, X } from "lucide-react-native";
import { useState } from "react";
import { HeaderDrawer } from "@/components/layout/header";

export default function Notifications() {
  const router = useRouter();
  
  return (
    <>
      <HeaderDrawer
        title="Thông báo"
        position="right"
      />
      <View>
        <Text>Japtor</Text>
      </View>
    </>
  );
}