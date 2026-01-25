import { useCallback, useRef } from 'react';
import { FlatList, ScrollView } from 'react-native';

export function useChatScroll() {
  const containerRef = useRef<FlatList>(null);

  const scrollToBottom = useCallback(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    container.scrollToEnd({
      // top: container.scrollHeight,
      // behavior: 'smooth',
      animated: true
    })
  }, [])

  return { containerRef, scrollToBottom }
}

export function useChatScrollCustom() {
  const flatListRef = useRef<FlatList>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressRef = useRef(0);

  const scrollToBottom = useCallback((animated = true) => {
    if (flatListRef.current) {
      flatListRef.current.scrollToEnd({ animated });
      return;
    }

    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated });
    }
  }, []);

  const suppressNextScroll = useCallback((count = 2) => {
    suppressRef.current = Math.max(suppressRef.current, count);
  }, []);

  const scheduleScrollToBottom = useCallback(
    (delay = 120) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => scrollToBottom(true), delay);
    },
    [scrollToBottom]
  );

  const handleContentSizeChange = useCallback(() => {
    if (suppressRef.current > 0) {
      suppressRef.current -= 1;
      return;
    }
    scrollToBottom(true);
  }, [scrollToBottom]);

  const handleLayout = useCallback(() => {
    if (suppressRef.current > 0) {
      suppressRef.current -= 1;
      return;
    }
    scrollToBottom(false);
  }, [scrollToBottom]);

  return {
    flatListRef,
    scrollViewRef,
    scrollToBottom,
    suppressNextScroll,
    scheduleScrollToBottom,
    handleContentSizeChange,
    handleLayout,
  };
}
