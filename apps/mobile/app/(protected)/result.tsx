import { useRouter } from "expo-router";
import { HeaderStack } from "@/components/layout/header";
import { SearchBarHolder } from "@/components/element/search-bar";

export default function ResultScreen() {
  const router = useRouter();

  return (
    <>
      <HeaderStack>
        <SearchBarHolder
          placeholder="Tìm nhà hàng, món ăn..."
          onPress={() => router.replace('/(protected)/search')}
        />
      </HeaderStack>
    </>
  )
}