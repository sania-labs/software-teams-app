import { useEffect, useState } from 'react';
import { router, Stack } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { disableBiometric, getBiometricLabel, isBiometricEnabled } from '../lib/biometric';
import { fill } from '../lib/method';
import { W } from '../constants/wording';
import { Body, Button, Screen, TextLink, Title, Wordmark } from './ui';

export function DashboardScreen({ title, description }: { title: string; description: string }) {
  const { user, role, signOut } = useAuth();
  const [method, setMethod] = useState<string | null>(null);
  const [methodOn, setMethodOn] = useState(false);

  useEffect(() => {
    getBiometricLabel().then(setMethod);
    isBiometricEnabled().then(setMethodOn);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    router.replace({ pathname: '/', params: { ready: '1' } });
  };

  const turnOffMethod = async () => {
    await disableBiometric();
    setMethodOn(false);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title }} />
      <Wordmark size={22} />
      <Title>{title}</Title>
      <Body muted>
        {W.dashboards.signedInAs} {user?.email} ({role})
      </Body>
      <Body>{description}</Body>
      <Button label={W.buttons.signOut} variant="secondary" onPress={handleSignOut} />
      {method && methodOn && <TextLink label={fill(W.biometric.turnOff, method)} onPress={turnOffMethod} />}
    </Screen>
  );
}
