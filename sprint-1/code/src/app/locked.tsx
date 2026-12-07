// Locked: shown after the 5th failed Sign In. Returns to Sign In when 5 minutes pass
// (FSM transition 12) or lets the user Reset Password (FSM transition 13).
import { useEffect, useState } from 'react';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Body, InlineLink, Message, Screen, Title, Wordmark } from '../components/ui';
import { W } from '../constants/wording';

const LOCK_MS = 5 * 60 * 1000;

export default function Locked() {
  const { until } = useLocalSearchParams<{ until?: string }>();
  const [lockUntil] = useState(() => Number(until) || Date.now() + LOCK_MS);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const remaining = Math.max(0, lockUntil - now);

  useEffect(() => {
    if (remaining === 0) router.replace('/sign-in');
  }, [remaining]);

  const minutes = Math.floor(remaining / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000).toString().padStart(2, '0');

  return (
    <Screen center>
      <Stack.Screen options={{ title: W.screens.locked }} />
      <Wordmark size={22} />
      <Title>{W.screens.locked}</Title>
      <Message tone="error" text={W.errors.accountLocked} />
      <Body muted>
        {minutes}:{seconds}
      </Body>
      <InlineLink text={W.buttons.forgotPassword} linkLabel={W.buttons.clickHere} onPress={() => router.replace('/reset-password')} />
    </Screen>
  );
}
