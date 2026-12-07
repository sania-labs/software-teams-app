// Welcome: the logo fades in and a thin bar fills over 5 seconds. After 5 seconds the bar
// is replaced by Sign In, Sign Up and About Me on this same screen (FSM: "After 5 seconds").
// Coming back here (Back, Sign Out, Submit) opens Welcome with the buttons already showing.
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, Logo, TextLink } from '../components/ui';
import { colors, space, type } from '../constants/theme';
import { W } from '../constants/wording';

const WELCOME_MS = 5_000;
const BAR_WIDTH = 160;

export default function Welcome() {
  const params = useLocalSearchParams<{ ready?: string }>();
  const startReady = params.ready === '1';
  const [ready, setReady] = useState(startReady);
  const { width } = useWindowDimensions();
  const logoSize = Math.min(width * 0.72, ready ? 260 : 340);

  const appear = useRef(new Animated.Value(startReady ? 1 : 0)).current;
  const tagline = useRef(new Animated.Value(startReady ? 1 : 0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const buttons = useRef(new Animated.Value(startReady ? 1 : 0)).current;

  useEffect(() => {
    if (startReady) return;
    const done = setTimeout(() => {
      setReady(true);
      Animated.timing(buttons, { toValue: 1, duration: 500, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    }, WELCOME_MS);
    let entrance: Animated.CompositeAnimation | undefined;

    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduceMotion) => {
        if (reduceMotion) {
          appear.setValue(1);
          tagline.setValue(1);
        } else {
          entrance = Animated.sequence([
            Animated.timing(appear, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
            Animated.timing(tagline, { toValue: 1, duration: 600, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          ]);
          entrance.start();
        }
        Animated.timing(progress, { toValue: 1, duration: WELCOME_MS, easing: Easing.linear, useNativeDriver: true }).start();
      });

    return () => {
      clearTimeout(done);
      entrance?.stop();
      progress.stopAnimation();
    };
  }, [startReady, appear, tagline, progress, buttons]);

  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: W.screens.welcome }} />
      <Animated.View
        style={{
          opacity: appear,
          transform: [{ scale: appear.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
        }}
      >
        <Logo width={logoSize} />
      </Animated.View>

      <Animated.View
        style={{
          opacity: tagline,
          transform: [{ translateY: tagline.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
        }}
      >
        <Text style={s.tagline}>{W.tagline}</Text>
      </Animated.View>

      {ready ? (
        <Animated.View style={[s.actions, { opacity: buttons }]}>
          <Button label={W.buttons.signIn} onPress={() => router.push('/sign-in')} />
          <Button label={W.buttons.signUp} variant="secondary" onPress={() => router.push('/sign-up')} />
          <TextLink label={W.buttons.aboutMe} onPress={() => router.push('/about-me')} />
        </Animated.View>
      ) : (
        <View style={s.track} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Animated.View
            style={[
              s.fill,
              { transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-BAR_WIDTH, 0] }) }] },
            ]}
          />
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
    gap: space.lg,
  },
  tagline: { fontSize: type.body + 1, lineHeight: 24, color: colors.muted, textAlign: 'center', maxWidth: 320 },
  actions: { width: '100%', maxWidth: 400, gap: space.md, alignItems: 'stretch' },
  track: {
    position: 'absolute',
    bottom: 64,
    width: BAR_WIDTH,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.line,
    overflow: 'hidden',
  },
  fill: { width: BAR_WIDTH, height: 4, borderRadius: 2, backgroundColor: colors.violet },
});
