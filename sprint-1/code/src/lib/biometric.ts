// WEB version of Face ID / fingerprint sign-in (the phone version is biometric.native.ts).
// Uses passkeys (WebAuthn): the browser asks Windows Hello, Touch ID or the phone's
// fingerprint reader to confirm it's you. No password or fingerprint ever leaves the device;
// the server only stores a public key and checks a signature (Cloud Functions passkey*).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { platformAuthenticatorIsAvailable, startAuthentication, startRegistration } from '@simplewebauthn/browser';
import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase';
import { SignInResult } from './authApi';
import { W } from '../constants/wording';

const ENABLED_KEY = 'st.passkeyEnabled';

const registerOptionsFn = httpsCallable<void, any>(functions, 'passkeyRegisterOptions');
const registerVerifyFn = httpsCallable<{ response: any }, { ok: boolean }>(functions, 'passkeyRegisterVerify');
const loginOptionsFn = httpsCallable<void, { options: any; challengeId: string }>(functions, 'passkeyLoginOptions');
const loginVerifyFn = httpsCallable<{ challengeId: string; response: any }, SignInResult | { status: 'unknown' }>(
  functions,
  'passkeyLoginVerify',
);

/** The name to show ("Face ID / Fingerprint"), or null when this browser/computer can't do it. */
export async function getBiometricLabel(): Promise<string | null> {
  try {
    return (await platformAuthenticatorIsAvailable()) ? W.biometric.label : null;
  } catch {
    return null;
  }
}

export async function isBiometricEnabled(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(ENABLED_KEY)) === '1';
  } catch {
    return false;
  }
}

/** Call right after a successful password Sign In (the user must be signed in). */
export async function enableBiometric(_email: string, _password: string): Promise<void> {
  const { data: optionsJSON } = await registerOptionsFn();
  const response = await startRegistration({ optionsJSON });
  await registerVerifyFn({ response });
  await AsyncStorage.setItem(ENABLED_KEY, '1');
}

/** Shows the fingerprint prompt and signs in. Returns the same result shape as password Sign In. */
export async function biometricSignIn(): Promise<SignInResult> {
  const { data } = await loginOptionsFn();
  const response = await startAuthentication({ optionsJSON: data.options });
  const { data: result } = await loginVerifyFn({ challengeId: data.challengeId, response });
  if (result.status === 'unknown') {
    await disableBiometric();
    return { status: 'invalid' };
  }
  return result;
}

export async function disableBiometric(): Promise<void> {
  try {
    await AsyncStorage.removeItem(ENABLED_KEY);
  } catch {}
}
