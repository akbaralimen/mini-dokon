// Kirish tokeni va server manzilini telefonda saqlash: iOS Keychain / Android Keystore (expo-secure-store).
// Veb ko‘rinishida (Expo web) SecureStore ishlamaydi — o‘rniga brauzer localStorage'i ishlatiladi.
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'mini-dokon-token';
const SERVER_KEY = 'mini-dokon-server';

// Token: o‘qish / saqlash / o‘chirish
export async function loadToken(): Promise<string | null> {
  try {
    return Platform.OS === 'web' ? window.localStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY);
  } catch {
    return null;
  }
}

export async function saveToken(token: string): Promise<void> {
  try {
    if (Platform.OS === 'web') window.localStorage.setItem(KEY, token);
    else await SecureStore.setItemAsync(KEY, token);
  } catch {
    /* saqlab bo‘lmasa, token faqat ilova ochiq turguncha ishlaydi */
  }
}

export async function clearToken(): Promise<void> {
  try {
    if (Platform.OS === 'web') window.localStorage.removeItem(KEY);
    else await SecureStore.deleteItemAsync(KEY);
  } catch {
    /* e'tibor berilmaydi */
  }
}

// Qo‘lda kiritilgan server manzili (bo‘lmasa — standart manzil ishlatiladi)
export async function loadServerUrl(): Promise<string | null> {
  try {
    return Platform.OS === 'web' ? window.localStorage.getItem(SERVER_KEY) : await SecureStore.getItemAsync(SERVER_KEY);
  } catch {
    return null;
  }
}

export async function saveServerUrl(url: string): Promise<void> {
  try {
    if (Platform.OS === 'web') window.localStorage.setItem(SERVER_KEY, url);
    else await SecureStore.setItemAsync(SERVER_KEY, url);
  } catch {
    /* saqlab bo‘lmasa, manzil faqat ilova ochiq turguncha ishlaydi */
  }
}

export async function clearServerUrl(): Promise<void> {
  try {
    if (Platform.OS === 'web') window.localStorage.removeItem(SERVER_KEY);
    else await SecureStore.deleteItemAsync(SERVER_KEY);
  } catch {
    /* e'tibor berilmaydi */
  }
}
