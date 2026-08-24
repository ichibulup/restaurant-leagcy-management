import { useState } from 'react';
import { Image, Platform, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { createClient } from '@/lib/supabase/client';
import { supabase } from "@/lib/supabase";
import { cn } from '@/lib/utils';
import * as Linking from 'expo-linking';
import { GoogleButton } from '@/components/form/auth/google-button';
import { SafeAreaView } from 'react-native-safe-area-context';

const SOCIAL_CONNECTION_STRATEGIES: {
  type: string;
  provider: 'apple' | 'google' | 'facebook';
  source: { uri: string };
  useTint: boolean;
}[] = [
  // {
  //   type: 'oauth_apple',
  //   provider: 'apple',
  //   source: { uri: 'https://img.clerk.com/static/apple.png?width=160' },
  //   useTint: true,
  // },
  {
    type: 'oauth_google',
    provider: 'google',
    source: { uri: 'https://img.clerk.com/static/google.png?width=160' },
    useTint: false,
  },
  {
    type: 'oauth_facebook',
    provider: 'facebook',
    source: { uri: 'https://img.clerk.com/static/facebook.png?width=160' },
    useTint: false,
  },
  // {
  //   type: 'oauth_microsoft',
  //   provider: 'microsoft',
  //   source: { uri: 'https://img.clerk.com/static/microsoft.png?width=160' },
  //   useTint: false,
  // },
  // {
  //   type: 'oauth_github',
  //   provider: 'github',
  //   source: { uri: 'https://img.clerk.com/static/github.png?width=160' },
  //   useTint: true,
  // },
];

interface SocialConnectionsProps extends React.ComponentPropsWithoutRef<typeof View> {
  className?: string;
  isLoading?: boolean;
  setIsLoading?: React.Dispatch<React.SetStateAction<boolean>>;
}

export function SocialConnections({ className, isLoading, setIsLoading, ...props }: SocialConnectionsProps) {
  const [error, setError] = useState<string | null>(null);

  const handleSocialLogin = async (provider: "apple" | "google" | "facebook") => {
    // const supabase = createClient();
    if (setIsLoading) setIsLoading(true);
    setError(null);

    try {
      const redirectUrl = Linking.createURL('/auth/callback');
      
      const { error } = await supabase.auth.signInWithOAuth({
        // provider: 'github',
        provider,
        options: {
          redirectTo: redirectUrl,
        },
      });

      if (error) throw error;
      // Note: User will be redirected to OAuth provider, so no need to setIsLoading(false)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred');
      if (setIsLoading) setIsLoading(false);
    }
  };

  return (
    <SafeAreaView edges={["bottom"]} className={cn("flex-row gap-2 justify-center items-center", className)} {...props}>
      {SOCIAL_CONNECTION_STRATEGIES.map((strategy) => (
        <View
          key={strategy.type}
          className="flex-1"
        >
          {/* {strategy.provider === "google" ? (
            <GoogleButton/>
          ) : (
            <Button
              variant="outline"
              onPress={() => handleSocialLogin(strategy.provider)}
              disabled={isLoading}
            >
              <Image
                className="size-4"
                source={strategy.source}
                style={{ width: 16, height: 16 }}
              />
            </Button>
          )} */}
          <Button
            variant="outline"
            onPress={() => handleSocialLogin(strategy.provider)}
            disabled={isLoading}
          >
            <Image
              className="size-4"
              source={strategy.source}
              style={{ width: 16, height: 16 }}
            />
          </Button>
        </View>
      ))}
      {error && (
        <View className="absolute -top-6">
          <Text className="text-sm text-destructive">{error}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
