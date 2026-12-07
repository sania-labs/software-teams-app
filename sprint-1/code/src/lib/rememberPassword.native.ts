// PHONE: Remember Me also keeps the password, encrypted in the phone's secure storage
// (iOS Keychain / Android Keystore). It never goes to the database.
import * as SecureStore from 'expo-secure-store';

const KEY = 'st.rememberedPassword';
const OPTIONS = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

export async function getRememberedPassword(email: string): Promise<string> {
  try {
    const saved = JSON.parse((await SecureStore.getItemAsync(KEY, OPTIONS)) ?? 'null');
    return saved && saved.email === email.trim().toLowerCase() ? String(saved.password ?? '') : '';
  } catch {
    return '';
  }
}

export async function saveRememberedPassword(remember: boolean, email: string, password: string) {
  try {
    if (remember) {
      await SecureStore.setItemAsync(KEY, JSON.stringify({ email: email.trim().toLowerCase(), password }), OPTIONS);
    } else {
      await SecureStore.deleteItemAsync(KEY, OPTIONS);
    }
  } catch (e) {
    console.warn('Remember Me: could not save the password on this phone', e);
  }
}
