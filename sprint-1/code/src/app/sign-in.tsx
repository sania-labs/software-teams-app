import { useEffect, useState } from 'react';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { finishSignIn, serverSignIn, SignInResult } from '../lib/authApi';
import { biometricSignIn, enableBiometric, getBiometricLabel, isBiometricEnabled } from '../lib/biometric';
import { getRememberedEmail, saveRememberMe } from '../lib/rememberMe';
import { getRememberedPassword, saveRememberedPassword } from '../lib/rememberPassword';
import { fill } from '../lib/method';
import { dashboardPath } from '../lib/roles';
import { useAuth } from '../context/AuthContext';
import { Button, Checkbox, Field, InlineLink, Message, RequiredNote, Screen, TextLink, Title, Wordmark } from '../components/ui';
import { W } from '../constants/wording';

export default function SignIn() {
  const { notice } = useLocalSearchParams<{ notice?: string }>();
  const { user, role } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [awaitingRole, setAwaitingRole] = useState(false);

  // Face ID / fingerprint: label is null when this device can't do it.
  const [method, setMethod] = useState<string | null>(null);
  const [methodOn, setMethodOn] = useState(false);
  const [useMethodNextTime, setUseMethodNextTime] = useState(false);
  const [methodLoading, setMethodLoading] = useState(false);

  useEffect(() => {
    // Remember Me: email from the database, password from this device's secure storage.
    getRememberedEmail().then(async (saved) => {
      if (!saved) return;
      setEmail((current) => current || saved);
      setRememberMe(true);
      const savedPassword = await getRememberedPassword(saved);
      if (savedPassword) setPassword((current) => current || savedPassword);
    });
    getBiometricLabel().then(setMethod);
    isBiometricEnabled().then(setMethodOn);
  }, []);

  // After a valid Sign In, wait until the session and role are loaded, then go to the
  // matching dashboard (FSM transitions 15-18: role check).
  useEffect(() => {
    if (awaitingRole && user && role) router.replace(dashboardPath(role));
  }, [awaitingRole, user, role]);

  const noticeText =
    notice === 'created' ? W.notices.accountCreated : notice === 'reset' ? W.notices.passwordUpdated : '';

  // Shared by password Sign In and Face ID / fingerprint Sign In.
  const handleResult = async (data: SignInResult) => {
    if (data.status === 'locked') {
      // FSM transition 11: Sign In -> Locked
      router.replace({ pathname: '/locked', params: { until: String(data.lockUntil) } });
      return false;
    }
    if (data.status === 'invalid') {
      // FSM transition 6: stay on Sign In with the error
      setError(W.errors.invalidCredentials);
      return false;
    }
    await finishSignIn(data.token);
    return true;
  };

  const handleSubmit = async () => {
    setError('');
    if (!email || !password) return setError(W.errors.fillEveryField);

    setLoading(true);
    try {
      const { data } = await serverSignIn({ email: email.trim(), password });
      if (!(await handleResult(data))) return;
      await saveRememberMe(rememberMe, email);
      await saveRememberedPassword(rememberMe, email, password);
      if (method && useMethodNextTime) {
        try {
          await enableBiometric(email.trim(), password);
        } catch (e) {
          console.warn('Biometric setup skipped', e);
        }
      }
      setAwaitingRole(true);
    } catch (e: any) {
      console.error('Sign In failed', e);
      setError(`${W.errors.generic} (${e?.code ?? e?.message})`);
    } finally {
      setLoading(false);
    }
  };

  const handleBiometric = async () => {
    if (!method) return;
    setError('');
    setMethodLoading(true);
    try {
      const data = await biometricSignIn();
      if (data.status === 'invalid') {
        setMethodOn(await isBiometricEnabled());
        setError(fill(W.biometric.notRecognized, method));
        return;
      }
      if (await handleResult(data)) setAwaitingRole(true);
    } catch (e: any) {
      // Cancelled prompt or unavailable sensor: just let them use the password.
      console.warn('Biometric sign-in failed', e);
      setError(fill(W.biometric.notRecognized, method));
    } finally {
      setMethodLoading(false);
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: W.screens.signIn }} />
      <Wordmark size={22} />
      <Title>{W.screens.signIn}</Title>
      <RequiredNote />
      {!!noticeText && !error && <Message tone="notice" text={noticeText} />}
      {!!error && <Message tone="error" text={error} />}
      {method && methodOn && (
        <Button
          label={fill(W.biometric.signInWith, method)}
          variant="secondary"
          onPress={handleBiometric}
          loading={methodLoading}
          disabled={loading || awaitingRole}
        />
      )}
      <Field label={W.fields.email} required value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" inputMode="email" />
      <Field label={W.fields.password} required secure value={password} onChangeText={setPassword} autoComplete="current-password" onSubmitEditing={handleSubmit} />
      <Checkbox label={W.buttons.rememberMe} checked={rememberMe} onChange={setRememberMe} />
      {method && !methodOn && (
        <Checkbox label={fill(W.biometric.useNextTime, method)} checked={useMethodNextTime} onChange={setUseMethodNextTime} />
      )}
      <Button label={W.buttons.submit} onPress={handleSubmit} loading={loading || awaitingRole} />
      <InlineLink text={W.buttons.forgotPassword} linkLabel={W.buttons.clickHere} onPress={() => router.push('/reset-password')} />
      <TextLink label={W.buttons.back} onPress={() => router.replace({ pathname: '/', params: { ready: '1' } })} />
    </Screen>
  );
}
