// import {
//   GoogleSignin,
//   GoogleSigninButton,
//   isSuccessResponse,
//   statusCodes,
// } from '@react-native-google-signin/google-signin';
// import { createClient } from '@/lib/supabase/client';
import { supabase } from '@/lib/supabase'
import { useEffect } from 'react';
import { TouchableOpacity } from 'react-native';
import { router } from 'expo-router';

import { expo } from '@/app.json';
import { Image } from 'expo-image';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import * as WebBrowser from "expo-web-browser";

WebBrowser.maybeCompleteAuthSession();

export function GoogleSignInButton() {
  function extractParamsFromUrl(url: string) {
    const parsedUrl = new URL(url);
    const hash = parsedUrl.hash.substring(1); // Remove the leading '#'
    const params = new URLSearchParams(hash);

    return {
      access_token: params.get("access_token"),
      expires_in: parseInt(params.get("expires_in") || "0"),
      refresh_token: params.get("refresh_token"),
      token_type: params.get("token_type"),
      provider_token: params.get("provider_token"),
      code: params.get("code"),
    };
  };

  async function onSignInButtonPress() {
    try {
      console.debug('onSignInButtonPress - start');
      const redirectUrl = `${expo.scheme}://`;
      console.debug('onSignInButtonPress - redirectUrl:', redirectUrl);
      
      const res = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUrl,
          skipBrowserRedirect: true,
        },
      });

      const googleOAuthUrl = res.data.url;

      if (!googleOAuthUrl) {
        console.error("no oauth url found!");
        return;
      }

      console.debug('onSignInButtonPress - googleOAuthUrl:', googleOAuthUrl);

      const result = await WebBrowser.openAuthSessionAsync(
        googleOAuthUrl,
        redirectUrl,
        { showInRecents: true },
      );

      console.debug('onSignInButtonPress - openAuthSessionAsync - result', { result });

      if (result?.type === "success" && result?.url) {
        console.debug('onSignInButtonPress - openAuthSessionAsync - success');
        const params = extractParamsFromUrl(result.url);
        console.debug('onSignInButtonPress - extracted params:', { params });

        if (params.access_token && params.refresh_token) {
          console.debug('onSignInButtonPress - setSession');
          const { data, error } = await supabase.auth.setSession({
            access_token: params.access_token,
            refresh_token: params.refresh_token,
          });
          
          if (error) {
            console.error('onSignInButtonPress - setSession - error:', error);
            return;
          }
          
          console.debug('onSignInButtonPress - setSession - success', { data });
          // Navigate to main app after successful login
          if (data?.user) {
            router.replace('/(main)/home');
          }
          return;
        } else {
          console.error('onSignInButtonPress - missing tokens:', { params });
        }
      } else if (result?.type === "cancel") {
        console.log('Google sign in canceled by user');
      } else {
        console.error('onSignInButtonPress - openAuthSessionAsync - failed:', result);
      }
    } catch (error) {
      console.error('onSignInButtonPress - catch error:', error);
    }
  }

  // to warm up the browser
  useEffect(() => {
    WebBrowser.warmUpAsync();

    return () => {
      WebBrowser.coolDownAsync();
    };
  }, []);

  return (
    <Button
      onPress={onSignInButtonPress}
      className="bg-white w-full border border-border active:bg-white/90"
      // style={{
      //   flexDirection: 'row',
      //   alignItems: 'center',
      //   backgroundColor: '#ffffff',
      //   borderWidth: 1,
      //   borderColor: '#dbdbdb',
      //   borderRadius: 4,
      //   paddingVertical: 10,
      //   paddingHorizontal: 15,
      //   justifyContent: 'center',
      //   shadowColor: '#000',
      //   shadowOffset: { width: 0, height: 1 },
      //   shadowOpacity: 0.1,
      //   shadowRadius: 2,
      //   elevation: 2, // For Android shadow
      // }}
      // activeOpacity={0.8}
    >
      <Image
        source={{ uri: 'https://developers.google.com/identity/images/g-logo.png' }}
        style={{ width: 24, height: 24, marginRight: 10 }}
      />
      <Text
        className="text-black"
        // style={{
        //   fontSize: 16,
        //   color: '#757575',
        //   fontFamily: 'Roboto-Regular', // Assuming Roboto is available; install via expo-google-fonts or similar if needed
        //   fontWeight: '500',
        // }}
      >
        Google
        {/* Sign in with  */}
      </Text>
    </Button>
  );
}

export function GoogleSignInButtonOld() {
  function extractParamsFromUrl(url: string) {
    const parsedUrl = new URL(url);
    const hash = parsedUrl.hash.substring(1); // Remove the leading '#'
    const params = new URLSearchParams(hash);

    return {
      access_token: params.get("access_token"),
      expires_in: parseInt(params.get("expires_in") || "0"),
      refresh_token: params.get("refresh_token"),
      token_type: params.get("token_type"),
      provider_token: params.get("provider_token"),
      code: params.get("code"),
    };
  };

  async function onSignInButtonPress() {
    console.debug('onSignInButtonPress - start');
    const res = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${expo.scheme}://google-auth`,
        queryParams: { prompt: "consent" },
        skipBrowserRedirect: true,
      },
    });

    const googleOAuthUrl = res.data.url;

    if (!googleOAuthUrl) {
      console.error("no oauth url found!");
      return;
    }

    const result = await WebBrowser.openAuthSessionAsync(
      googleOAuthUrl,
      `${expo.scheme}://google-auth`,
      { showInRecents: true },
    ).catch((err) => {
      console.error('onSignInButtonPress - openAuthSessionAsync - error', { err });
      console.log(err);
    });

    console.debug('onSignInButtonPress - openAuthSessionAsync - result', { result });

    if (result && result.type === "success") {
      console.debug('onSignInButtonPress - openAuthSessionAsync - success');
      const params = extractParamsFromUrl(result.url);
      console.debug('onSignInButtonPress - openAuthSessionAsync - success', { params });

      if (params.access_token && params.refresh_token) {
        console.debug('onSignInButtonPress - setSession');
        const { data, error } = await supabase.auth.setSession({
          access_token: params.access_token,
          refresh_token: params.refresh_token,
        });
        console.debug('onSignInButtonPress - setSession - success', { data, error });
        return;
      } else {
        console.error('onSignInButtonPress - setSession - failed');
        // sign in/up failed
      }
    } else {
      console.error('onSignInButtonPress - openAuthSessionAsync - failed');
    }
  }

  // to warm up the browser
  useEffect(() => {
    WebBrowser.warmUpAsync();

    return () => {
      WebBrowser.coolDownAsync();
    };
  }, []);

  return (
    <Button
      onPress={onSignInButtonPress}
      // style={{
      //   flexDirection: 'row',
      //   alignItems: 'center',
      //   backgroundColor: '#ffffff',
      //   borderWidth: 1,
      //   borderColor: '#dbdbdb',
      //   borderRadius: 4,
      //   paddingVertical: 10,
      //   paddingHorizontal: 15,
      //   justifyContent: 'center',
      //   shadowColor: '#000',
      //   shadowOffset: { width: 0, height: 1 },
      //   shadowOpacity: 0.1,
      //   shadowRadius: 2,
      //   elevation: 2, // For Android shadow
      // }}
      // activeOpacity={0.8}
    >
      <Image
        source={{ uri: 'https://developers.google.com/identity/images/g-logo.png' }}
        style={{ width: 24, height: 24, marginRight: 10 }}
      />
      <Text
        // style={{
        //   fontSize: 16,
        //   color: '#757575',
        //   fontFamily: 'Roboto-Regular', // Assuming Roboto is available; install via expo-google-fonts or similar if needed
        //   fontWeight: '500',
        // }}
      >
        Google
        {/* Sign in with  */}
      </Text>
    </Button>
  );
}

export function GoogleButton() {
  // GoogleSignin.configure({
  //   webClientId: 'YOUR CLIENT ID FROM GOOGLE CONSOLE',
  // })

  return (
    <>
      {/* <GoogleSigninButton
        size={GoogleSigninButton.Size.Wide}
        color={GoogleSigninButton.Color.Dark}
        onPress={async () => {
          try {
            await GoogleSignin.hasPlayServices()
            const response = await GoogleSignin.signIn()
            if (isSuccessResponse(response)) {
              const { data, error } = await supabase.auth.signInWithIdToken({
                provider: 'google',
                token: response.data.idToken!,
              })
              console.log(error, data)
            }
          } catch (error: any) {
            if (error.code === statusCodes.IN_PROGRESS) {
            // operation (e.g. sign in) is in progress already
            } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
            // play services not available or outdated
            } else {
            // some other error happened
            }
          }
        }}
      /> */}
    </>
  )
}
