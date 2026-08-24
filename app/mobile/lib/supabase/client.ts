import 'react-native-url-polyfill/auto'
// import 'react-native-get-random-values';
import { createClient as createMobileClient } from '@supabase/supabase-js'
import AsyncStorage from "@react-native-async-storage/async-storage";
import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store';
// import * as aesjs from 'aes-js';

const ExpoSecureStoreAdapter = {
  getItem: (key: string) => {
    console.debug("getItem", { key, getItemAsync })
    return getItemAsync(key)
    // return AsyncStorage.getItem(key)
  },
  setItem: (key: string, value: string) => {
    if (value.length > 2048) {
      console.warn('Value being stored in SecureStore is larger than 2048 bytes and it may not be stored successfully. In a future SDK version, this call may throw an error.')
    }
    return setItemAsync(key, value)
    // return AsyncStorage.setItem(key, value)
  },
  removeItem: (key: string) => {
    return deleteItemAsync(key)
    // return AsyncStorage.removeItem(key)
  },
};

export function createClient() {
  return createMobileClient(
    process.env.EXPO_PUBLIC_SUPABASE_URL!,
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: {
      // storage: new LargeSecureStore(),
      storage: ExpoSecureStoreAdapter as any,
      // storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
}

// // As Expo's SecureStore does not support values larger than 2048
// // bytes, an AES-256 key is generated and stored in SecureStore, while
// // it is used to encrypt/decrypt values stored in AsyncStorage.
class LargeSecureStore {
  // private async _encrypt(key: string, value: string) {
  //   const encryptionKey = crypto.getRandomValues(new Uint8Array(256 / 8));
  //
  //   const cipher = new aesjs.ModeOfOperation.ctr(encryptionKey, new aesjs.Counter(1));
  //   const encryptedBytes = cipher.encrypt(aesjs.utils.utf8.toBytes(value));
  //
  //   await SecureStore.setItemAsync(key, aesjs.utils.hex.fromBytes(encryptionKey));
  //
  //   return aesjs.utils.hex.fromBytes(encryptedBytes);
  // }
  //
  // private async _decrypt(key: string, value: string) {
  //   const encryptionKeyHex = await SecureStore.getItemAsync(key);
  //   if (!encryptionKeyHex) {
  //     return encryptionKeyHex;
  //   }
  //
  //   const cipher = new aesjs.ModeOfOperation.ctr(aesjs.utils.hex.toBytes(encryptionKeyHex), new aesjs.Counter(1));
  //   const decryptedBytes = cipher.decrypt(aesjs.utils.hex.toBytes(value));
  //
  //   return aesjs.utils.utf8.fromBytes(decryptedBytes);
  // }
  //
  // async getItem(key: string) {
  //   const encrypted = await AsyncStorage.getItem(key);
  //   if (!encrypted) { return encrypted; }
  //
  //   return await this._decrypt(key, encrypted);
  // }
  //
  // async removeItem(key: string) {
  //   await AsyncStorage.removeItem(key);
  //   await SecureStore.deleteItemAsync(key);
  // }
  //
  // async setItem(key: string, value: string) {
  //   const encrypted = await this._encrypt(key, value);
  //
  //   await AsyncStorage.setItem(key, encrypted);
  // }
}
