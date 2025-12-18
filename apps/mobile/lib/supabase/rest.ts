import 'react-native-url-polyfill/auto'
// import 'react-native-get-random-values';
// import { createClient as createMobileClient } from '@supabase/supabase-js'
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from 'expo-secure-store';
// import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store';
// import * as aesjs from 'aes-js';
import { createServerClient } from '@supabase/ssr'
import { createClient, processLock } from '@supabase/supabase-js'

const AsyncSecureStoreAdapter = {
  getItem: (key: string) => {
    // console.debug("getItem", { key, getItemAsync })
    // return getItemAsync(key)
    return AsyncStorage.getItem(key)
    // return SecureStore.getItemAsync(key)
  },
  setItem: (key: string, value: string) => {
    // if (value.length > 2048) {
    //   console.warn('Value being stored in SecureStore is larger than 2048 bytes and it may not be stored successfully. In a future SDK version, this call may throw an error.')
    // }
    // SecureStore.setItemAsync(key, value)
    // return setItemAsync(key, value)
    return AsyncStorage.setItem(key, value)
  },
  removeItem: (key: string) => {
    // SecureStore.deleteItemAsync(key)
    // return deleteItemAsync(key)
    return AsyncStorage.removeItem(key)
  },
};

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: AsyncSecureStoreAdapter as any,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      // lock: processLock,
    },
  }
)

// export async function createServer(request: Request) {
//   const cookieStore = request.headers.get('Cookie') ?? '';

//   return createServerClient(
//     process.env.NEXT_PUBLIC_SUPABASE_URL!,
//     process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY!,
//     {
//       cookies: {
//         getAll() {
//           // return cookieStore.getAllKeys()
//           return cookieStore
//         },
//         setAll(cookiesToSet) {
//           try {
//             cookiesToSet.forEach(({ name, value, options }) =>
//               cookieStore.setItem(name, value, options)
//             )
//           } catch {
//             // The `setAll` method was called from a Server Component.
//             // This can be ignored if you have middleware refreshing
//             // user sessions.
//           }
//         },
//       },
//     }
//   )
// }

// export const supabase = createMobileClient(
// 	process.env.EXPO_PUBLIC_SUPABASE_URL!,
// 	process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!, {
// 	auth: {
// 		// storage: new LargeSecureStore(),
// 		storage: ExpoSecureStoreAdapter as any,
// 		// storage: AsyncStorage,
// 		autoRefreshToken: true,
// 		persistSession: true,
// 		detectSessionInUrl: false,
// 	},
// });

// import 'react-native-url-polyfill/auto'
// import { createClient as createMobileClient } from '@supabase/supabase-js'
// import * as SecureStore from 'expo-secure-store'

// const ExpoSecureStoreAdapter = {
//   getItem: (key: string) => {
//     return SecureStore.getItemAsync(key)
//   },
//   setItem: (key: string, value: string) => {
//     SecureStore.setItemAsync(key, value)
//   },
//   removeItem: (key: string) => {
//     SecureStore.deleteItemAsync(key)
//   },
// }

// export const supabase = createMobileClient(
//   process.env.EXPO_PUBLIC_SUPABASE_URL!,
//   process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
//   {
//     auth: {
//       storage: ExpoSecureStoreAdapter,
//       autoRefreshToken: true,
//       persistSession: true,
//       detectSessionInUrl: false,
//     },
//   }
// )