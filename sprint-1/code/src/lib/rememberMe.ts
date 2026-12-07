// Remember Me, saved in the Firestore database.
// Each device gets a random Device ID (kept on the device). When Remember Me is ticked,
// the Cloud Function "setRememberMe" saves { uid, email } for this device in Firestore
// (collection rememberedDevices). The Sign In screen asks the Cloud Function
// "getRememberedEmail" for this device's email and fills it in.
// A copy of the email is also kept on the device, so it still fills in when offline.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase';

const DEVICE_KEY = 'st.deviceId';
const CACHE_KEY = 'st.rememberedEmail';

const setRememberMeFn = httpsCallable<{ deviceId: string; remember: boolean }, { ok: boolean }>(functions, 'setRememberMe');
const getRememberedEmailFn = httpsCallable<{ deviceId: string }, { email: string }>(functions, 'getRememberedEmail');

function randomId() {
  const bytes = new Uint8Array(24);
  const c: any = (globalThis as any).crypto;
  if (c?.getRandomValues) c.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function deviceId(): Promise<string> {
  let id = await AsyncStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = randomId();
    await AsyncStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

/** The remembered email for this device, read from the database (falls back to the device copy). */
export async function getRememberedEmail(): Promise<string> {
  try {
    const { data } = await getRememberedEmailFn({ deviceId: await deviceId() });
    const email = data?.email ?? '';
    if (email) await AsyncStorage.setItem(CACHE_KEY, email);
    else await AsyncStorage.removeItem(CACHE_KEY);
    return email;
  } catch (e) {
    console.warn('Remember Me: could not reach the database, using the device copy', e);
    try {
      return (await AsyncStorage.getItem(CACHE_KEY)) ?? '';
    } catch {
      return '';
    }
  }
}

/** Call right after a successful Sign In or Sign Up (the user must be signed in). */
export async function saveRememberMe(remember: boolean, email: string) {
  try {
    if (remember) await AsyncStorage.setItem(CACHE_KEY, email.trim());
    else await AsyncStorage.removeItem(CACHE_KEY);
    await setRememberMeFn({ deviceId: await deviceId(), remember });
  } catch (e) {
    // Remember Me is a convenience; never block Sign In because of it.
    console.warn('Remember Me: could not save to the database', e);
  }
}
