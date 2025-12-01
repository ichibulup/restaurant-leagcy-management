import { useCallback, useRef } from 'react'
import { FlatList, ScrollView } from 'react-native'

export function useChatScroll() {
  const flatListRef = useRef<FlatList>(null)
  const scrollViewRef = useRef<ScrollView>(null)

  const scrollToBottom = useCallback(() => {
    if (flatListRef.current) {
      flatListRef.current.scrollToEnd({ animated: true })
    } else if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true })
    }
  }, [])

  return { flatListRef, scrollViewRef, scrollToBottom }
}

