import { signInWithCustomToken } from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { auth, functions } from './firebase';
import { Role } from '../constants/wording';

export type SignInResult =
  | { status: 'ok'; token: string; role: Role }
  | { status: 'invalid' }
  | { status: 'locked'; lockUntil: number };

// The password check and the 5-attempt lock both run on the server (Cloud Function "signIn").
export const serverSignIn = httpsCallable<{ email: string; password: string }, SignInResult>(functions, 'signIn');

export const finishSignIn = (token: string) => signInWithCustomToken(auth, token);
