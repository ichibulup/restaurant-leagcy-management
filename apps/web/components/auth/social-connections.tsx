"use client";

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';

interface SocialConnectionsProps {
  onOAuthSignIn?: (provider: 'google' | 'facebook' | 'apple') => void;
  onOAuthSignUp?: (provider: 'google' | 'facebook' | 'apple') => void;
  isLoading?: boolean;
  showSeparator?: boolean;
  className?: string;
}

const SOCIAL_CONNECTION_STRATEGIES: {
  type: string;
  provider: 'apple' | 'google' | 'facebook';
  source: string;
  useTint: boolean;
}[] = [
  {
    type: 'oauth_apple',
    provider: 'apple',
    // source: 'https://img.clerk.com/static/apple.png?width=160',
    source: '/logos/Apple.png',
    useTint: true,
  },
  {
    type: 'oauth_google',
    provider: 'google',
    // source: 'https://img.clerk.com/static/google.png?width=160',
    source: '/logos/Google.png',
    useTint: false,
  },
  {
    type: 'oauth_facebook',
    provider: 'facebook',
    // source: 'https://img.clerk.com/static/facebook.png?width=160',
    source: '/logos/Facebook.png',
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

export function SocialConnections({ 
  onOAuthSignIn,
  onOAuthSignUp, 
  isLoading = false, 
  showSeparator = true,
  className 
}: SocialConnectionsProps) {
  const handleOAuthAction = (provider: 'google' | 'facebook' | 'apple') => {
    if (onOAuthSignIn) {
      onOAuthSignIn(provider);
    } else if (onOAuthSignUp) {
      onOAuthSignUp(provider);
    }
  };

  return (
    <div className={cn("flex flex-row gap-2 justify-center items-center", className)}>
      {/* {showSeparator && (
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <Separator className="w-full" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Hoặc tiếp tục với
            </span>
          </div>
        </div>
      )} */}

      {/* <div className="grid grid-cols-2 gap-3"> */}
      {SOCIAL_CONNECTION_STRATEGIES.map((strategy) => (
        <Button
          key={strategy.type}
          type="button"
          variant="outline"
          onClick={() => handleOAuthAction(strategy.provider)}
          disabled={isLoading}
          className="flex-1"
        >
          <Image
            className="h-4"
            src={strategy.source}
            alt={strategy.provider}
            width={strategy.provider === 'apple' ? 14 : 16}
            height={16}
          />
        </Button>
      ))}
      {/* </div> */}
    </div>
  );
}