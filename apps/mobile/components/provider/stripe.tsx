import React, { ReactElement, ReactNode, useEffect, useState } from 'react';
import { StripeProvider as StripeRNProvider } from '@stripe/stripe-react-native';
import { SplashScreenController } from '@/components/element/splash-screen-controller';

export function StripeProvider({
  children
}: {
  children: ReactElement
}): ReactElement {
  const [publishableKey, setPublishableKey] = useState<string>('');
  // Navigation is now handled by AuthProvider and individual page components
  // No need for duplicate auth state management here
  const fetchPublishableKey = async () => {
    // const key = await fetchKey()
    const key = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY!;
    setPublishableKey(key);
  };

  useEffect(() => {
    fetchPublishableKey();
  }, []);

  return (
    <StripeRNProvider
      publishableKey={publishableKey}
      // merchantIdentifier={} // required for Apple Pay
      // urlScheme={} // required for 3D Secure and bank redirects
    >
      {children}
    </StripeRNProvider>
  );
}
