// Password reset has two steps, both on this route:
// 1. Verify Email: enter Email -> Firebase emails a secure reset link.
// 2. Reset Password: the link opens this route with ?oobCode=... -> enter New Password + Confirm New Password.
// The emailed link proves the person owns the account, so nobody can reset someone else's password.
import { useState } from 'react';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { confirmPasswordReset, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { isValidEmail, MIN_PASSWORD_LENGTH } from '../lib/validation';
import { Button, Field, Message, RequiredNote, Screen, TextLink, Title, Wordmark } from '../components/ui';
import { W } from '../constants/wording';

export default function ResetPassword() {
  const { oobCode } = useLocalSearchParams<{ oobCode?: string }>();
  return oobCode ? <SetNewPassword oobCode={oobCode} /> : <RequestReset />;
}

function RequestReset() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    if (!email) return setError(W.errors.fillEveryField);
    if (!isValidEmail(email)) return setError(W.errors.invalidEmail);
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch {
      // Ignore "user not found" so the screen never reveals which emails have accounts.
    } finally {
      setLoading(false);
      setSent(true);
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: W.screens.verifyEmail }} />
      <Wordmark size={22} />
      <Title>{W.screens.verifyEmail}</Title>
      <RequiredNote />
      {sent && <Message tone="notice" text={W.notices.resetEmailSent} />}
      {!!error && <Message tone="error" text={error} />}
      <Field label={W.fields.email} required value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" inputMode="email" onSubmitEditing={handleSubmit} />
      <Button label={W.buttons.submit} onPress={handleSubmit} loading={loading} />
      <TextLink label={W.buttons.back} onPress={() => router.replace('/sign-in')} />
    </Screen>
  );
}

function SetNewPassword({ oobCode }: { oobCode: string }) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    if (!newPassword || !confirmNewPassword) return setError(W.errors.fillEveryField);
    if (newPassword.length < MIN_PASSWORD_LENGTH) return setError(W.errors.weakPassword);
    // FSM transition 14: stay on Reset Password with the error
    if (newPassword !== confirmNewPassword) return setError(W.errors.passwordsDoNotMatch);

    setLoading(true);
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      // FSM transition 10: Reset Password -> Sign In
      router.replace({ pathname: '/sign-in', params: { notice: 'reset' } });
    } catch (e: any) {
      if (e?.code === 'auth/expired-action-code' || e?.code === 'auth/invalid-action-code') {
        setError(W.errors.resetLinkExpired);
      } else if (e?.code === 'auth/weak-password') {
        setError(W.errors.weakPassword);
      } else {
        console.error('Reset Password failed', e);
        setError(`${W.errors.generic} (${e?.code ?? e?.message})`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: W.screens.resetPassword }} />
      <Wordmark size={22} />
      <Title>{W.screens.resetPassword}</Title>
      <RequiredNote />
      {!!error && <Message tone="error" text={error} />}
      <Field label={W.fields.newPassword} required secure value={newPassword} onChangeText={setNewPassword} autoComplete="new-password" />
      <Field label={W.fields.confirmNewPassword} required secure value={confirmNewPassword} onChangeText={setConfirmNewPassword} autoComplete="new-password" onSubmitEditing={handleSubmit} />
      <Button label={W.buttons.submit} onPress={handleSubmit} loading={loading} />
    </Screen>
  );
}
