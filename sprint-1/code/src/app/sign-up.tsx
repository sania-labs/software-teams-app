import { useState } from 'react';
import { router, Stack } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { isValidEmail, MIN_PASSWORD_LENGTH } from '../lib/validation';
import { useAuth } from '../context/AuthContext';
import { Button, Field, Message, RequiredNote, Screen, TextLink, Title, Wordmark } from '../components/ui';
import { W } from '../constants/wording';

export default function SignUp() {
  const { refreshRole } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    if (!email || !password || !confirmPassword) return setError(W.errors.fillEveryField);
    if (!isValidEmail(email)) return setError(W.errors.invalidEmail);
    if (password.length < MIN_PASSWORD_LENGTH) return setError(W.errors.weakPassword);
    if (password !== confirmPassword) return setError(W.errors.passwordsDoNotMatch);

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      // Every new account is a Team Member. Security Rules reject any other role here.
      await setDoc(doc(db, 'users', cred.user.uid), {
        email: cred.user.email,
        role: 'Team Member',
        createdAt: serverTimestamp(),
      });
      // FSM transition 8: Sign Up -> Team Member Dashboard. The new user stays signed in.
      await refreshRole();
      router.replace('/team-member-dashboard');
    } catch (e: any) {
      if (e?.code === 'auth/email-already-in-use') setError(W.errors.emailExists);
      else if (e?.code === 'auth/invalid-email') setError(W.errors.invalidEmail);
      else if (e?.code === 'auth/weak-password') setError(W.errors.weakPassword);
      else {
        console.error('Sign Up failed', e);
        setError(`${W.errors.generic} (${e?.code ?? e?.message})`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: W.screens.signUp }} />
      <Wordmark size={22} />
      <Title>{W.screens.signUp}</Title>
      <RequiredNote />
      {!!error && <Message tone="error" text={error} />}
      <Field label={W.fields.email} required value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" inputMode="email" />
      <Field label={W.fields.password} required secure value={password} onChangeText={setPassword} autoComplete="new-password" />
      <Field label={W.fields.confirmPassword} required secure value={confirmPassword} onChangeText={setConfirmPassword} autoComplete="new-password" onSubmitEditing={handleSubmit} />
      <Button label={W.buttons.submit} onPress={handleSubmit} loading={loading} />
      <TextLink label={W.buttons.back} onPress={() => router.replace({ pathname: '/', params: { ready: '1' } })} />
    </Screen>
  );
}
