import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useColorScheme } from 'nativewind';
import { Image, Platform, View } from 'react-native';

const SOCIAL_CONNECTION_STRATEGIES = [
  {
    type: 'oauth_apple',
    source: { uri: 'https://img.clerk.com/static/apple.png?width=160' },
    useTint: true,
  },
  {
    type: 'oauth_google',
    source: { uri: 'https://img.clerk.com/static/google.png?width=160' },
    useTint: false,
  },
  {
    type: 'oauth_facebook',
    source: { uri: 'https://img.clerk.com/static/facebook.png?width=160' },
    useTint: false,
  },
  // {
  //   type: 'oauth_microsoft',
  //   source: { uri: 'https://img.clerk.com/static/microsoft.png?width=160' },
  //   useTint: false,
  // },
  // {
  //   type: 'oauth_github',
  //   source: { uri: 'https://img.clerk.com/static/github.png?width=160' },
  //   useTint: true,
  // },
];

interface SocialConnectionsProps {
  onOAuthSignIn?: (provider: 'google' | 'facebook' | 'apple') => void;
  isLoading?: boolean;
}

export function SocialConnections() { // { onOAuthSignIn, isLoading = false }: SocialConnectionsProps
  const { colorScheme } = useColorScheme();

  const handlePress = (type: string) => {
    // if (onOAuthSignIn) {
    //   const provider = type.replace('oauth_', '') as 'google' | 'facebook' | 'apple';
    //   onOAuthSignIn(provider);
    // }
  };

  return (
    <View className="flex-row gap-2 justify-center items-center">
      {SOCIAL_CONNECTION_STRATEGIES.map((strategy) => {
        return (
          <Button
            key={strategy.type}
            variant="outline"
            size="sm"
            className="flex-1"
            onPress={() => handlePress(strategy.type)}
            // disabled={isLoading}
          >
            <Image
              className={cn('size-4', strategy.useTint && Platform.select({ web: 'dark:invert' }))}
              tintColor={Platform.select({
                native: strategy.useTint ? (colorScheme === 'dark' ? 'white' : 'black') : undefined,
              })}
              source={strategy.source}
            />
          </Button>
        );
      })}
    </View>
  );
}
