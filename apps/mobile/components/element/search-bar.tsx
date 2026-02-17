import React, { Ref } from 'react';
import { TouchableOpacity, ReturnKeyTypeOptions, TextInputProps } from 'react-native';
import { View } from 'react-native';
import { Input } from '@/components/ui/input';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { Search } from 'lucide-react-native';
import { useTypewriter } from '@/hooks/use-typewriter';

export interface SearchBarHolderProps {
  placeholder?: string;
  onPress?: () => void;
}

interface SearchBarProps extends TextInputProps {
  ref?: Ref<any>;
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  keyType?: ReturnKeyTypeOptions;
  disabled?: boolean;
  onSearchPress?: () => void;
}

export function SearchBar({
  ref,
  placeholder,
  value,
  onChangeText,
  keyType = "search",
  disabled = false,
  onSearchPress,
  ...props
}: SearchBarProps) {
  return (
    <View className="flex-1 relative">
      <Icon
        as={Search}
        className="absolute left-2.5 top-2.5 size-4 z-10 text-muted-foreground"
      />
      <Input
        ref={ref}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        className={`h-9 pl-8 border-muted-foreground ${onSearchPress ? 'pr-12' : ''}`}
        returnKeyType={keyType}
        editable={!disabled}
        {...props}
      />
      {/*{onSearchPress && (*/}
      {/*  <TouchableOpacity*/}
      {/*    onPress={onSearchPress}*/}
      {/*    className="absolute right-1 top-1 h-7 w-7 bg-primary rounded-md items-center justify-center"*/}
      {/*    activeOpacity={0.7}*/}
      {/*  >*/}
      {/*    <Icon*/}
      {/*      as={Search}*/}
      {/*      className="size-4 text-primary-foreground"*/}
      {/*    />*/}
      {/*  </TouchableOpacity>*/}
      {/*)}*/}
    </View>
  );
}

export function SearchBarHolder({
  placeholder = "Tìm kiếm...",
  onPress
}: SearchBarHolderProps) {
  const typed = useTypewriter(placeholder, {
    typeSpeed: 64,
    deleteSpeed: 48,
    startDelay: 128,
    endDelay: 512,
  });

  return (
    <TouchableOpacity
      className="flex-1 relative" // flex-row items-center gap-2 rounded-2xl bg-muted/60 px-3 py-3
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Icon
        as={Search}
        className="absolute left-2.5 top-2.5 size-4 z-10 text-muted-foreground"
      />
      {/*<Input*/}
      {/*  ref={ref}*/}
      {/*  placeholder={placeholder}*/}
      {/*  value={value}*/}
      {/*  onChangeText={onChangeText}*/}
      {/*  className={`h-9 pl-8 border-muted-foreground ${onSearchPress ? 'pr-12' : ''}`}*/}
      {/*  returnKeyType={keyType}*/}
      {/*  editable={!disabled}*/}
      {/*  {...props}*/}
      {/*/>*/}
      <View className="h-9 py-1 pl-8 bg-muted-foreground/30 relative justify-center rounded-md border border-muted-foreground">
        <Text className="text-muted-foreground">
          {placeholder}
          {/*{typed || ' '}*/}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
