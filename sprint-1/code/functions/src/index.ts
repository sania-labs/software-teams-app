import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineString } from 'firebase-functions/params';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { createHash } from 'crypto';
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from '@simplewebauthn/server';

initializeApp();

// Your Firebase Web API key (Project settings > General). Set it in functions/.env
const WEB_API_KEY = defineString('WEB_API_KEY');

// Websites allowed to use fingerprint (passkey) sign-in. Add your Hosting URL if it differs.
const PASSKEY_ORIGINS = defineString('PASSKEY_ORIGINS', {
  default: 'http://localhost:8081,https://software-teams-9b773.web.app,https://software-teams-9b773.firebaseapp.com',
});

const MAX_ATTEMPTS = 5;
const LOCK_MS = 5 * 60 * 1000;
const ROLES = ['Team Member', 'Manager', 'Admin'];

type SignInResult =
  | { status: 'ok'; token: string; role: string }
  | { status: 'invalid' }
  | { status: 'locked'; lockUntil: number };

/**
 * Sign In + Lock Account, enforced on the server.
 * 1. If the email is locked, refuse.
 * 2. Check the password with Firebase Auth.
 * 3. Wrong password: count it; the 5th failure locks the email for 5 minutes.
 * 4. Right password: clear the count, look up the role, return a sign-in token.
 */
export const signIn = onCall<{ email?: string; password?: string }>(async (request): Promise<SignInResult> => {
  const email = String(request.data?.email ?? '').trim().toLowerCase();
  const password = String(request.data?.password ?? '');
  if (!email || !password) return { status: 'invalid' };

  const db = getFirestore();
  // Attempts are tracked per email (hashed), so unknown emails are treated the same as real ones.
  const attemptsRef = db.collection('signInAttempts').doc(createHash('sha256').update(email).digest('hex'));
  const now = Date.now();
  const attempts = (await attemptsRef.get()).data() ?? {};
  const lockUntil: number = attempts.lockUntil ?? 0;

  if (lockUntil > now) return { status: 'locked', lockUntil };

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${WEB_API_KEY.value()}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  );
  const body: any = await res.json().catch(() => ({}));

  if (!res.ok) {
    const code: string = body?.error?.message ?? '';
    const wrongCredentials = /INVALID_LOGIN_CREDENTIALS|EMAIL_NOT_FOUND|INVALID_PASSWORD|INVALID_EMAIL|USER_DISABLED/.test(code);
    if (!wrongCredentials) throw new HttpsError('unavailable', 'Sign in is unavailable. Try again.');

    // An expired lock starts a fresh count.
    const previous = lockUntil && lockUntil <= now ? 0 : attempts.failedAttempts ?? 0;
    const failedAttempts = previous + 1;

    if (failedAttempts >= MAX_ATTEMPTS) {
      const until = now + LOCK_MS;
      await attemptsRef.set({ failedAttempts, lockUntil: until, updatedAt: FieldValue.serverTimestamp() });
      return { status: 'locked', lockUntil: until };
    }
    await attemptsRef.set({ failedAttempts, lockUntil: 0, updatedAt: FieldValue.serverTimestamp() });
    return { status: 'invalid' };
  }

  // Correct password: reset the count.
  await attemptsRef.delete();

  const uid: string = body.localId;
  const userRef = db.collection('users').doc(uid);
  const userSnap = await userRef.get();
  let role: string = userSnap.data()?.role;
  if (!ROLES.includes(role)) {
    // Safety net: an account without a profile becomes a Team Member.
    role = 'Team Member';
    await userRef.set({ email, role, createdAt: FieldValue.serverTimestamp() }, { merge: true });
  }

  const token = await getAuth().createCustomToken(uid);
  return { status: 'ok', token, role };
});


// ---------------------------------------------------------------------------
// Fingerprint sign-in on the web (passkeys / WebAuthn).
// The browser asks Windows Hello, Touch ID or Android to confirm it's you, then signs a
// one-time challenge. We store only the PUBLIC key and check the signature here.
// ---------------------------------------------------------------------------

const CHALLENGE_MS = 5 * 60 * 1000;
const b64url = {
  encode: (bytes: Uint8Array) => Buffer.from(bytes).toString('base64url'),
  decode: (text: string) => new Uint8Array(Buffer.from(text, 'base64url')),
};

function siteOf(request: { rawRequest: { headers: Record<string, any> } }) {
  const origin = String(request.rawRequest.headers.origin ?? '');
  const allowed = PASSKEY_ORIGINS.value().split(',').map((o) => o.trim());
  if (!allowed.includes(origin)) {
    throw new HttpsError('failed-precondition', 'Fingerprint sign-in is not set up for this website.');
  }
  return { origin, rpID: new URL(origin).hostname };
}

async function takeChallenge(id: string): Promise<string> {
  const ref = getFirestore().collection('passkeyChallenges').doc(id);
  const data = (await ref.get()).data();
  await ref.delete();
  if (!data || data.expiresAt < Date.now()) throw new HttpsError('deadline-exceeded', 'That took too long. Try again.');
  return data.challenge;
}

async function roleOf(uid: string, email = ''): Promise<string> {
  const ref = getFirestore().collection('users').doc(uid);
  let role: string = (await ref.get()).data()?.role;
  if (!ROLES.includes(role)) {
    role = 'Team Member';
    await ref.set({ email, role, createdAt: FieldValue.serverTimestamp() }, { merge: true });
  }
  return role;
}

/** Step 1 of turning on fingerprint sign-in (user must already be signed in). */
export const passkeyRegisterOptions = onCall(async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Sign In first.');
  const { rpID } = siteOf(request);
  const uid = request.auth.uid;
  const db = getFirestore();
  const existing = await db.collection('passkeys').where('uid', '==', uid).get();
  const email = String((await db.collection('users').doc(uid).get()).data()?.email ?? request.auth.token.email ?? uid);

  const options = await generateRegistrationOptions({
    rpName: 'Software Teams',
    rpID,
    userName: email,
    userID: new TextEncoder().encode(uid),
    attestationType: 'none',
    excludeCredentials: existing.docs.map((d) => ({ id: d.id, transports: d.data().transports })),
    authenticatorSelection: { residentKey: 'required', userVerification: 'required', authenticatorAttachment: 'platform' },
  });
  await db.collection('passkeyChallenges').doc(`reg_${uid}`).set({ challenge: options.challenge, expiresAt: Date.now() + CHALLENGE_MS });
  return options;
});

/** Step 2: check the new passkey and save its public key. */
export const passkeyRegisterVerify = onCall<{ response?: any }>(async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Sign In first.');
  const { origin, rpID } = siteOf(request);
  const uid = request.auth.uid;
  const expectedChallenge = await takeChallenge(`reg_${uid}`);

  const result = await verifyRegistrationResponse({
    response: request.data?.response,
    expectedChallenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    requireUserVerification: true,
  });
  if (!result.verified || !result.registrationInfo) throw new HttpsError('permission-denied', 'Could not verify. Try again.');

  const { credential } = result.registrationInfo;
  await getFirestore().collection('passkeys').doc(credential.id).set({
    uid,
    publicKey: b64url.encode(credential.publicKey),
    counter: credential.counter,
    transports: credential.transports ?? [],
    rpID,
    createdAt: FieldValue.serverTimestamp(),
  });
  return { ok: true };
});

/** Step 1 of fingerprint Sign In: a one-time challenge. */
export const passkeyLoginOptions = onCall(async (request) => {
  const { rpID } = siteOf(request);
  const options = await generateAuthenticationOptions({ rpID, userVerification: 'required' });
  const ref = await getFirestore()
    .collection('passkeyChallenges')
    .add({ challenge: options.challenge, expiresAt: Date.now() + CHALLENGE_MS });
  return { options, challengeId: ref.id };
});

/** Step 2: check the signature, then return a sign-in token and the role. */
export const passkeyLoginVerify = onCall<{ challengeId?: string; response?: any }>(async (request) => {
  const { origin, rpID } = siteOf(request);
  const challengeId = String(request.data?.challengeId ?? '');
  const response = request.data?.response;
  const credentialId = response?.id;
  if (!challengeId || typeof credentialId !== 'string') return { status: 'invalid' as const };

  const expectedChallenge = await takeChallenge(challengeId);
  const passkeyRef = getFirestore().collection('passkeys').doc(credentialId);
  const passkey = (await passkeyRef.get()).data();
  if (!passkey) return { status: 'unknown' as const };

  const result = await verifyAuthenticationResponse({
    response,
    expectedChallenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    requireUserVerification: true,
    credential: {
      id: credentialId,
      publicKey: b64url.decode(passkey.publicKey),
      counter: passkey.counter,
      transports: passkey.transports,
    },
  });
  if (!result.verified) return { status: 'invalid' as const };

  await passkeyRef.update({ counter: result.authenticationInfo.newCounter, lastUsedAt: FieldValue.serverTimestamp() });
  const role = await roleOf(passkey.uid);
  const token = await getAuth().createCustomToken(passkey.uid);
  return { status: 'ok' as const, token, role };
});


// ---------------------------------------------------------------------------
// Remember Me, saved in Firestore: rememberedDevices/{hash of Device ID} = { uid, email }.
// The Device ID is a random secret kept on the user's device. Only these functions
// can read or write the collection (see firestore.rules).
// ---------------------------------------------------------------------------

function deviceRef(deviceId: unknown) {
  const id = String(deviceId ?? '');
  if (!/^[a-f0-9]{32,128}$/.test(id)) throw new HttpsError('invalid-argument', 'Unknown device.');
  return getFirestore().collection('rememberedDevices').doc(createHash('sha256').update(id).digest('hex'));
}

/** Tick Remember Me: save this device's email. Untick: forget it. Signed-in users only. */
export const setRememberMe = onCall<{ deviceId?: string; remember?: boolean }>(async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Sign In first.');
  const ref = deviceRef(request.data?.deviceId);
  const uid = request.auth.uid;
  const db = getFirestore();
  if (request.data?.remember) {
    const email = String((await db.collection('users').doc(uid).get()).data()?.email ?? request.auth.token.email ?? '');
    await ref.set({ uid, email, updatedAt: FieldValue.serverTimestamp() });
  } else {
    await ref.delete();
  }
  return { ok: true };
});

/** Sign In screen: the email remembered for this device, or '' if none. */
export const getRememberedEmail = onCall<{ deviceId?: string }>(async (request) => {
  const saved = (await deviceRef(request.data?.deviceId).get()).data();
  if (!saved?.uid) return { email: '' };
  // Use the email currently on the account, in case it changed.
  const current = (await getFirestore().collection('users').doc(saved.uid).get()).data()?.email;
  return { email: String(current ?? saved.email ?? '') };
});
