import { ReactNode, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, radius, space, type } from '../constants/theme';
import { W } from '../constants/wording';

export function Screen({ children, center = false }: { children: ReactNode; center?: boolean }) {
  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[s.scroll, center && s.center]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={s.column}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Two-tone wordmark matching the logo: violet "Software", blue "Teams".
export function Wordmark({ size = 36 }: { size?: number }) {
  return (
    <Text style={[s.wordmark, { fontSize: size, lineHeight: Math.round(size * 1.1) }]} accessibilityRole="header">
      <Text style={{ color: colors.violet }}>Software </Text>
      <Text style={{ color: colors.blue }}>Teams</Text>
    </Text>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <Text style={s.title} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Body({ children, muted = false, center = false }: { children: ReactNode; muted?: boolean; center?: boolean }) {
  return <Text style={[s.body, muted && { color: colors.muted }, center && { textAlign: 'center' }]}>{children}</Text>;
}

type FieldProps = { label: string; required?: boolean; secure?: boolean } & TextInputProps;

// Text field with an optional red * for required fields and an eye button for passwords.
export function Field({ label, required = false, secure = false, ...props }: FieldProps) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  return (
    <View style={s.field}>
      <Text style={s.label}>
        {label}
        {required && (
          <Text style={s.asterisk} accessibilityElementsHidden importantForAccessibility="no">
            {' *'}
          </Text>
        )}
      </Text>
      <View>
        <TextInput
          {...props}
          secureTextEntry={secure && !visible}
          accessibilityLabel={required ? `${label}, required` : label}
          placeholderTextColor={colors.muted}
          style={[s.input, focused && s.inputFocused, secure && s.inputWithIcon]}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {secure && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? W.hidePassword : W.showPassword}
            onPress={() => setVisible((v) => !v)}
            hitSlop={8}
            style={({ pressed }) => [s.eye, pressed && { opacity: 0.6 }]}
          >
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={22} color={colors.muted} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

export function RequiredNote() {
  return <Text style={s.requiredNote}>{W.requiredNote}</Text>;
}

export function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      onPress={() => onChange(!checked)}
      hitSlop={6}
      style={s.checkRow}
    >
      <View style={[s.checkBox, checked && s.checkBoxOn]}>
        {checked && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
      </View>
      <Text style={s.checkLabel}>{label}</Text>
    </Pressable>
  );
}

// The full Software Teams logo (mark + name) from assets/images/st-logo.png.
export function Logo({ width = 220 }: { width?: number }) {
  return (
    <Image
      source={require('../../assets/images/st-logo.png')}
      style={{ width, height: Math.round(width * (532 / 720)), alignSelf: 'center' }}
      resizeMode="contain"
      accessibilityRole="image"
      accessibilityLabel={W.appName}
    />
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  loading?: boolean;
  disabled?: boolean;
};

export function Button({ label, onPress, variant = 'primary', loading = false, disabled = false }: ButtonProps) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed, focused }: any) => [
        s.button,
        primary ? s.buttonPrimary : s.buttonSecondary,
        pressed && { opacity: 0.85 },
        focused && s.buttonFocused,
        (disabled || loading) && { opacity: 0.6 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={primary ? '#FFFFFF' : colors.violet} />
      ) : (
        <Text style={[s.buttonText, { color: primary ? '#FFFFFF' : colors.violet }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={label} onPress={onPress} hitSlop={8} style={s.link}>
      <Text style={s.linkText}>{label}</Text>
    </Pressable>
  );
}

// Plain text followed by a blue, underlined link, e.g. "Forgot Password? Click here".
export function InlineLink({ text, linkLabel, onPress }: { text: string; linkLabel: string; onPress: () => void }) {
  return (
    <Text style={[s.body, s.inlineLink]}>
      {text}{' '}
      <Text accessibilityRole="link" onPress={onPress} style={s.linkText} suppressHighlighting>
        {linkLabel}
      </Text>
    </Text>
  );
}

export function Message({ text, tone }: { text: string; tone: 'error' | 'notice' }) {
  const error = tone === 'error';
  return (
    <View
      style={[s.message, { backgroundColor: error ? colors.dangerBg : colors.noticeBg }]}
      accessibilityRole={error ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
    >
      <Text style={[s.messageText, { color: error ? colors.danger : colors.notice }]}>{text}</Text>
    </View>
  );
}

export function Loading() {
  return (
    <View style={[s.safe, s.center, s.flex]}>
      <ActivityIndicator color={colors.violet} size="large" />
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, padding: space.lg, alignItems: 'center' },
  center: { justifyContent: 'center' },
  column: { width: '100%', maxWidth: 440, gap: space.md },
  wordmark: { fontWeight: '800', letterSpacing: -0.5 },
  title: { fontSize: type.title, fontWeight: '700', color: colors.ink, letterSpacing: -0.3, marginBottom: space.xs },
  body: { fontSize: type.body, lineHeight: 24, color: colors.ink },
  field: { gap: space.xs },
  label: { fontSize: type.label, fontWeight: '600', color: colors.ink },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.field,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: type.body,
    color: colors.ink,
  },
  inputWithIcon: { paddingRight: 48 },
  eye: { position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' },
  asterisk: { color: colors.danger, fontWeight: '700' },
  requiredNote: { fontSize: type.small, color: colors.muted, marginTop: -space.sm },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'flex-start', paddingVertical: 2 },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.muted,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxOn: { backgroundColor: colors.violet, borderColor: colors.violet },
  checkLabel: { fontSize: type.body, color: colors.ink },
  inputFocused: { borderColor: colors.violet, borderWidth: 2, paddingHorizontal: 13, paddingVertical: 11 },
  button: { borderRadius: radius.button, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', minHeight: 50 },
  buttonPrimary: { backgroundColor: colors.violet },
  buttonSecondary: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.violet },
  buttonFocused: { outlineWidth: 3, outlineColor: colors.blue, outlineStyle: 'solid' } as any,
  buttonText: { fontSize: type.body, fontWeight: '700' },
  link: { alignSelf: 'center', paddingVertical: space.sm },
  inlineLink: { textAlign: 'center', paddingVertical: space.sm },
  linkText: { fontSize: type.body, color: colors.blue, fontWeight: '600', textDecorationLine: 'underline' },
  message: { borderRadius: radius.field, padding: space.md },
  messageText: { fontSize: type.label, fontWeight: '600', lineHeight: 20 },
});
