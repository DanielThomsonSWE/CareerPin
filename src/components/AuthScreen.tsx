import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useCanGoBack } from 'expo-router';

import { supabase } from '../services/supabase';
import { radii, spacing, typeScale } from '../utils/design';
import { useAppTheme } from '../utils/theme';
import { useViewportLayout } from '../utils/useViewportLayout';

type AuthMode = 'login' | 'signup';

export function AuthScreen({ mode }: { mode: AuthMode }) {
  const { colors } = useAppTheme();
  const canGoBack = useCanGoBack();
  const { height, width, onLayout } = useViewportLayout();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isEventOrganizer, setIsEventOrganizer] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const isSignup = mode === 'signup';
  const isDesktopWeb = Platform.OS === 'web' && width > 600;
  const desktopHeight = height > 0 ? Math.min(height - 48, 720) : 720;

  const submit = async () => {
    setError('');
    setMessage('');
    if (!supabase) {
      setError('Connect Supabase by setting EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in your .env file.');
      return;
    }
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }

    setBusy(true);
    try {
      if (isSignup) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { is_event_organizer: isEventOrganizer } },
        });
        if (signUpError) throw signUpError;
        if (data.session) {
          router.replace('/');
        } else {
          setMessage('Account created. Check your email to confirm your account, then log in.');
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (signInError) throw signInError;
        router.replace('/');
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Authentication failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View onLayout={onLayout} style={[styles.root, { backgroundColor: isDesktopWeb ? colors.surfaceMuted : colors.background }, isDesktopWeb && styles.desktopRoot]}>
      <View style={[styles.shell, isDesktopWeb && styles.desktopShell, isDesktopWeb && { borderColor: colors.border, height: desktopHeight, width: 420 }]}>
        <SafeAreaView edges={[]} style={[styles.screen, { backgroundColor: colors.background }]}>
          <View style={styles.header}>
            <Pressable accessibilityLabel="Go back" onPress={() => {
              if (canGoBack) router.back();
              else if (isSignup) router.replace('/login');
            }} style={styles.backButton}>
              <Text style={[styles.backArrow, { color: colors.text }]}>‹</Text>
            </Pressable>
            <Text style={[styles.headerTitle, { color: colors.text }]}>{isSignup ? 'Create account' : 'Log in'}</Text>
            <View style={styles.backButton} />
          </View>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text style={[styles.eyebrow, { color: colors.accent }]}>CAREERPIN ACCOUNT</Text>
              <Text style={[styles.title, { color: colors.text }]}>{isSignup ? 'Join CareerPin' : 'Welcome back'}</Text>
              <Text style={[styles.intro, { color: colors.textSecondary }]}>
                {isSignup ? 'Sign up to save your activity and share recruiting events.' : 'Log in to continue to CareerPin.'}
              </Text>

              <Text style={[styles.label, { color: colors.text }]}>Email</Text>
              <TextInput
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                keyboardType="email-address"
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                value={email}
              />

              <Text style={[styles.label, styles.passwordLabel, { color: colors.text }]}>Password</Text>
              <TextInput
                autoCapitalize="none"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                onChangeText={setPassword}
                onSubmitEditing={() => void submit()}
                placeholder="Password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                value={password}
              />

              {isSignup ? (
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isEventOrganizer }}
                  onPress={() => setIsEventOrganizer((checked) => !checked)}
                  style={styles.checkboxRow}
                >
                  <View style={[styles.checkbox, { borderColor: isEventOrganizer ? colors.accent : colors.border, backgroundColor: isEventOrganizer ? colors.accent : colors.surface }]}>
                    {isEventOrganizer ? <Text style={styles.checkmark}>✓</Text> : null}
                  </View>
                  <Text style={[styles.checkboxLabel, { color: colors.text }]}>I’m an event organizer</Text>
                </Pressable>
              ) : null}

              {error ? <Text accessibilityLiveRegion="polite" style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
              {message ? <Text accessibilityLiveRegion="polite" style={[styles.message, { color: colors.textSecondary }]}>{message}</Text> : null}

              <Pressable accessibilityRole="button" disabled={busy} onPress={() => void submit()} style={({ pressed }) => [styles.submitButton, { backgroundColor: colors.accent }, pressed && styles.pressed, busy && styles.disabled]}>
                {busy ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.submitText}>{isSignup ? 'Create account' : 'Log in'}</Text>}
              </Pressable>

              <View style={styles.switchRow}>
                <Text style={[styles.switchText, { color: colors.textMuted }]}>{isSignup ? 'Already have an account?' : 'New to CareerPin?'}</Text>
                <Pressable onPress={() => router.replace(isSignup ? '/login' : '/signup')}>
                  <Text style={[styles.switchAction, { color: colors.accent }]}>{isSignup ? 'Log in' : 'Sign up'}</Text>
                </Pressable>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  desktopRoot: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  shell: { flex: 1, width: '100%' },
  desktopShell: { borderRadius: 28, borderWidth: 1, flexBasis: 'auto', flexGrow: 0, flexShrink: 0, overflow: 'hidden' },
  screen: { flex: 1 },
  flex: { flex: 1 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 44 },
  backButton: { alignItems: 'flex-start', justifyContent: 'center', height: 44, width: 44 },
  backArrow: { fontSize: 36, fontWeight: '300', lineHeight: 40 },
  headerTitle: { fontSize: 19, fontWeight: '800' },
  content: { padding: spacing.xl, paddingBottom: 36 },
  eyebrow: { fontSize: typeScale.caption, fontWeight: '800', letterSpacing: 0.7, marginBottom: spacing.sm },
  title: { fontSize: typeScale.display, fontWeight: '800' },
  intro: { fontSize: typeScale.body, lineHeight: 21, marginBottom: spacing.xl, marginTop: spacing.sm },
  label: { fontSize: typeScale.bodySmall, fontWeight: '800', marginBottom: spacing.xs },
  passwordLabel: { marginTop: spacing.md },
  input: { borderRadius: radii.md, borderWidth: 1, fontSize: typeScale.body, minHeight: 48, paddingHorizontal: spacing.md },
  checkboxRow: { alignItems: 'center', flexDirection: 'row', marginTop: spacing.lg, minHeight: 44 },
  checkbox: { alignItems: 'center', borderRadius: 5, borderWidth: 1, height: 22, justifyContent: 'center', marginRight: spacing.sm, width: 22 },
  checkmark: { color: '#FFFFFF', fontSize: 15, fontWeight: '900', lineHeight: 18 },
  checkboxLabel: { fontSize: typeScale.body, fontWeight: '600' },
  error: { fontSize: typeScale.bodySmall, lineHeight: 18, marginTop: spacing.md },
  message: { fontSize: typeScale.bodySmall, lineHeight: 18, marginTop: spacing.md },
  submitButton: { alignItems: 'center', borderRadius: radii.md, justifyContent: 'center', marginTop: spacing.xl, minHeight: 50, paddingHorizontal: spacing.md },
  submitText: { color: '#FFFFFF', fontSize: typeScale.body, fontWeight: '800' },
  switchRow: { alignItems: 'center', flexDirection: 'row', gap: spacing.xs, justifyContent: 'center', marginTop: spacing.lg },
  switchText: { fontSize: typeScale.bodySmall },
  switchAction: { fontSize: typeScale.bodySmall, fontWeight: '800' },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.65 },
});
