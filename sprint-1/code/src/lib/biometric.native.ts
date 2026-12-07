// PHONE version of Face ID / fingerprint sign-in (the web version is biometric.ts).
// When turned on, the Email and Password are saved in the phone's secure storage
// (iOS Keychain / Android Keystore). They are only read after Face ID or fingerprint
// succeeds, then sent through the normal server Sign In, so Lock Account still applies.
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { serverSignIn, SignInResult } from './authApi';
import { W } from '../constants/wording';

const CREDS_KEY = 'st.biometricCredentials';
const STORE_OPTIONS = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

/** "Face ID / Fingerprint", or null when the phone has none set up. */
export async function getBiometricLabel(): Promise<string | null> {
  try {
    if (!(await LocalAuthentication.hasHardwareAsync())) return null;
    if (!(await LocalAuthentication.isEnrolledAsync())) return null;
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      return W.biometric.label;
    }
    return W.biometric.label;
  } catch {
    return null;
  }
}

export async function isBiometricEnabled(): Promise<boolean> {
  try {
    return !!(await SecureStore.getItemAsync(CREDS_KEY));
  } catch {
    return false;
  }
}

async function confirmItsYou() {
  const result = await LocalAuthentication.authenticateAsync({ promptMessage: W.biometric.prompt });
  if (!result.success) throw new Error('biometric-cancelled');
}

/** Call right after a successful password Sign In. */
export async function enableBiometric(email: string, password: string): Promise<void> {
  await confirmItsYou();
  await SecureStore.setItemAsync(CREDS_KEY, JSON.stringify({ email, password }), STORE_OPTIONS);
}

/** Shows Face ID / fingerprint and signs in. Returns the same result shape as password Sign In. */
export async function biometricSignIn(): Promise<SignInResult> {
  await confirmItsYou();
  const saved = await SecureStore.getItemAsync(CREDS_KEY);
  if (!saved) return { status: 'invalid' };
  const { email, password } = JSON.parse(saved);
  const { data } = await serverSignIn({ email, password });
  // Password changed since it was saved: forget it so the user signs in with the new one.
  if (data.status === 'invalid') await disableBiometric();
  return data;
}

export async function disableBiometric(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(CREDS_KEY);
  } catch {}
}
