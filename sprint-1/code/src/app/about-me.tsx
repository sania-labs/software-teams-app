// About Me: logo, tagline, what the app is, who it's for, what works today, what's next, credits.
import { router, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Body, Button, Logo, Screen, Title } from '../components/ui';
import { colors, radius, space, type } from '../constants/theme';
import { W } from '../constants/wording';

export default function AboutMe() {
  return (
    <Screen>
      <Stack.Screen options={{ title: W.screens.aboutMe }} />
      <Logo width={180} />
      <Text style={s.tagline}>{W.tagline}</Text>
      <Title>{W.screens.aboutMe}</Title>
      <Body>{W.aboutMe.intro}</Body>

      {W.aboutMe.sections.map((section) => (
        <View key={section.heading} style={s.card}>
          <Text style={s.heading} accessibilityRole="header">
            {section.heading}
          </Text>
          {section.lines.map((line) =>
            section.lines.length > 1 ? (
              <View key={line} style={s.row}>
                <Text style={s.dot}>{'•'}</Text>
                <Text style={s.line}>{line}</Text>
              </View>
            ) : (
              <Text key={line} style={s.line}>
                {line}
              </Text>
            ),
          )}
        </View>
      ))}

      <View style={s.credits}>
        {W.aboutMe.credits.map((line, i) => (
          <Text key={line} style={[s.credit, i === 0 && s.creditStrong]}>
            {line}
          </Text>
        ))}
      </View>

      <Button label={W.buttons.back} variant="secondary" onPress={() => router.replace({ pathname: '/', params: { ready: '1' } })} />
    </Screen>
  );
}

const s = StyleSheet.create({
  tagline: { fontSize: type.body, lineHeight: 22, color: colors.muted, textAlign: 'center' },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.button,
    padding: space.md,
    gap: space.sm,
  },
  heading: { fontSize: type.body + 1, fontWeight: '700', color: colors.violet },
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  dot: { fontSize: type.body, lineHeight: 22, color: colors.blue },
  line: { flex: 1, fontSize: type.body - 1, lineHeight: 22, color: colors.ink },
  credits: { alignItems: 'center', gap: 2, paddingVertical: space.sm },
  credit: { fontSize: type.small, color: colors.muted, textAlign: 'center' },
  creditStrong: { fontSize: type.label, fontWeight: '700', color: colors.ink },
});
