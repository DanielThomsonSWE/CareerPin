import { Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';

import { supabase } from '../services/supabase';
import { radii, spacing, typeScale } from '../utils/design';
import { useAppTheme } from '../utils/theme';
import { useViewportLayout } from '../utils/useViewportLayout';
import { useAttendanceExperiment } from '../utils/experiments';

const CAREERPIN_OPS_URL = 'https://danielthomsonswe.github.io/CareerPin-Ops/';

export default function SettingsScreen() {
  const { colors, mode, setMode } = useAppTheme();
  const { attendanceVariant, setAttendanceVariant } = useAttendanceExperiment();
  const { height, width, onLayout } = useViewportLayout();
  const isDesktopWeb = Platform.OS === 'web' && width > 600;
  const desktopHeight = height > 0 ? Math.min(height - 48, 876) : 876;
  const [session, setSession] = useState<Session | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const comingSoon = (label: string) => Alert.alert(label, 'This setting will be available in a future update.');

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    if (!supabase) return;
    setSigningOut(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) Alert.alert('Could not log out', error.message);
    } catch (error) {
      Alert.alert('Could not log out', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <View onLayout={onLayout} style={[styles.root, { backgroundColor: isDesktopWeb ? colors.surfaceMuted : colors.background }, isDesktopWeb && styles.desktopRoot]}>
      <View style={[styles.shell, isDesktopWeb && styles.desktopShell, isDesktopWeb && { borderColor: colors.border, height: desktopHeight, width: 400 }]}>
        <SafeAreaView edges={[]} style={[styles.screen, { backgroundColor: colors.background }]}>
          <View style={styles.header}>
            <Pressable accessibilityLabel="Go back" onPress={() => router.back()} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
              <Text style={[styles.backArrow, { color: colors.text }]}>‹</Text>
            </Pressable>
            <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
            <View style={styles.backButton} />
          </View>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <SettingsSection colors={colors} title="Account & Profile">
              {session ? (
                <>
                  <SettingRow colors={colors} label={session.user.email ?? 'Signed in'} detail="Your CareerPin account" onPress={() => comingSoon('Account & Profile')} />
                  <SettingRow colors={colors} label={signingOut ? 'Logging out…' : 'Log out'} detail="Sign out of this account" onPress={() => void signOut()} />
                </>
              ) : (
                <>
                  <SettingRow colors={colors} label="Log in" detail="Already have a CareerPin account?" onPress={() => router.push('/login')} />
                  <SettingRow colors={colors} label="Create account" detail="Sign up for CareerPin" onPress={() => router.push('/signup')} />
                </>
              )}
            </SettingsSection>
            <SettingsSection colors={colors} title="Notifications">
              <SettingRow colors={colors} label="Event reminders" detail="Recruiting event alerts" onPress={() => comingSoon('Notifications')} />
            </SettingsSection>
            <SettingsSection colors={colors} title="A/B testing">
              <View style={[styles.card, styles.experimentCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={styles.rowCopy}>
                  <Text style={[styles.rowLabel, { color: colors.text }]}>Attendance check</Text>
                  <Text style={[styles.rowDetail, { color: colors.textMuted }]}>Choose how CareerPin asks eventgoers to confirm attendance.</Text>
                  <Text style={[styles.variantLabel, { color: colors.accent }]}>Version {attendanceVariant === 'button' ? 'A · “I’m here” button' : 'B · “Are you here?” prompt'}</Text>
                </View>
                <Switch
                  accessibilityLabel="Toggle attendance check version"
                  ios_backgroundColor={colors.surfaceMuted}
                  onValueChange={(enabled) => setAttendanceVariant(enabled ? 'prompt' : 'button')}
                  trackColor={{ false: colors.border, true: colors.accent }}
                  value={attendanceVariant === 'prompt'}
                />
              </View>
            </SettingsSection>
            <SettingsSection colors={colors} title="Appearance & Display">
              <View style={[styles.card, styles.appearanceCard, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
                <Text style={[styles.rowLabel, { color: colors.text }]}>Color theme</Text>
                <Text style={[styles.rowDetail, { color: colors.textMuted }]}>Choose how CareerPin looks</Text>
                <View style={styles.themeRow}>
                  {(['light', 'dark'] as const).map((theme) => (
                    <Pressable key={theme} onPress={() => setMode(theme)} style={({ pressed }) => [styles.themeButton, { borderColor: colors.border }, mode === theme && { backgroundColor: colors.accentSoft, borderColor: colors.accent }, pressed && styles.pressed]}>
                      <Text style={[styles.themeText, { color: mode === theme ? colors.accent : colors.textSecondary }]}>{theme === 'light' ? '☀ Light' : '☾ Dark'}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </SettingsSection>
            <SettingsSection colors={colors} title="Privacy & Security">
              <SettingRow colors={colors} label="Location permissions" detail="Used for walking and travel estimates" onPress={() => comingSoon('Privacy & Security')} />
            </SettingsSection>
            <SettingsSection colors={colors} title="Support & Info">
              <SettingRow colors={colors} label="Contact / Feedback" detail="Help us improve CareerPin" onPress={() => Alert.alert('Contact / Feedback', 'A feedback form will be linked here later.')} />
              <SettingRow colors={colors} label="About CareerPin" detail="Georgia Tech recruiting events" onPress={() => comingSoon('About CareerPin')} />
            </SettingsSection>
            <SettingsSection colors={colors} title="About">
              <SettingRow colors={colors} label="CareerPin Operations" detail="View event and engagement metrics" onPress={() => void Linking.openURL(CAREERPIN_OPS_URL)} />
            </SettingsSection>
          </ScrollView>
        </SafeAreaView>
      </View>
    </View>
  );
}

function SettingsSection({ colors, title, children }: { colors: ReturnType<typeof useAppTheme>['colors']; title: string; children: ReactNode }) {
  return <View style={styles.section}><Text style={[styles.sectionTitle, { color: colors.textMuted }]}>{title}</Text>{children}</View>;
}

function SettingRow({ colors, label, detail, onPress }: { colors: ReturnType<typeof useAppTheme>['colors']; label: string; detail: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}><View style={styles.rowCopy}><Text style={[styles.rowLabel, { color: colors.text }]}>{label}</Text><Text style={[styles.rowDetail, { color: colors.textMuted }]}>{detail}</Text></View><Text style={[styles.chevron, { color: colors.textMuted }]}>›</Text></Pressable>;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  desktopRoot: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  shell: { flex: 1, width: '100%' },
  desktopShell: { borderRadius: 28, borderWidth: 1, flexBasis: 'auto', flexGrow: 0, flexShrink: 0, overflow: 'hidden' },
  screen: { flex: 1 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 44 },
  backButton: { alignItems: 'flex-start', justifyContent: 'center', height: 44, width: 44 },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  backArrow: { fontSize: 36, fontWeight: '300', lineHeight: 40 },
  title: { fontSize: 19, fontWeight: '800' },
  content: { padding: spacing.xl, paddingBottom: 36 },
  section: { marginBottom: spacing.lg },
  sectionTitle: { fontSize: typeScale.caption, fontWeight: '800', letterSpacing: 0.7, marginBottom: spacing.sm, textTransform: 'uppercase' },
  card: { alignItems: 'center', borderRadius: radii.md, borderWidth: 1, flexDirection: 'row', marginBottom: spacing.sm, minHeight: 62, paddingHorizontal: spacing.md, paddingVertical: 11 },
  appearanceCard: { alignItems: 'stretch', flexDirection: 'column' },
  experimentCard: { alignItems: 'center' },
  rowCopy: { flex: 1 },
  rowLabel: { fontSize: typeScale.body, fontWeight: '800' },
  rowDetail: { fontSize: typeScale.bodySmall, marginTop: spacing.xs },
  variantLabel: { fontSize: typeScale.caption, fontWeight: '800', marginTop: spacing.sm },
  chevron: { fontSize: 24, marginLeft: 10 },
  themeRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  themeButton: { borderRadius: radii.sm, borderWidth: 1, flex: 1, paddingVertical: spacing.sm },
  themeText: { fontSize: 12, fontWeight: '800', textAlign: 'center' },
});
