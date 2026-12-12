import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { radii, spacing, typeScale } from '../utils/design';
import { useAppTheme } from '../utils/theme';
import { useViewportLayout } from '../utils/useViewportLayout';
import { trackFeatureEngagement } from '../services/analyticsService';

export default function ContributeScreen() {
  const { colors } = useAppTheme();
  const { height, width, onLayout } = useViewportLayout();
  const isDesktopWeb = Platform.OS === 'web' && width > 600;
  const desktopHeight = height > 0 ? Math.min(height - 48, 876) : 876;
  const openSubmissionForm = (role: string) => {
    void trackFeatureEngagement('contribute_role_selected', { screen: 'contribute', role });
    router.push('/add-event');
  };

  return (
    <View onLayout={onLayout} style={[styles.root, { backgroundColor: isDesktopWeb ? colors.surfaceMuted : colors.background }, isDesktopWeb && styles.desktopRoot]}>
      <View style={[styles.shell, isDesktopWeb && styles.desktopShell, isDesktopWeb && { borderColor: colors.border, height: desktopHeight, width: 400 }]}>
        <SafeAreaView edges={[]} style={[styles.screen, { backgroundColor: colors.background }]}>
          <View style={styles.header}>
            <Pressable accessibilityLabel="Go back" onPress={() => router.back()} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
              <Text style={[styles.backArrow, { color: colors.text }]}>‹</Text>
            </Pressable>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Contribute</Text>
            <View style={styles.backButton} />
          </View>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={[styles.eyebrow, { color: colors.accent }]}>COMMUNITY CONTRIBUTIONS</Text>
            <Text style={[styles.title, { color: colors.text }]}>Add a company event for GT students.</Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>Club organizers and College of Computing staff can share company recruiting events with the Georgia Tech community.</Text>
            <View style={styles.roleList}>
              <RoleCard colors={colors} icon="◇" title="Club organizers" detail="Share events hosted by your student organization." onPress={() => openSubmissionForm('club_organizer')} />
              <RoleCard colors={colors} icon="▦" title="College of Computing staff" detail="Publish verified recruiting opportunities for students." onPress={() => openSubmissionForm('coc_staff')} />
            </View>
            <Text style={[styles.note, { color: colors.textMuted }]}>Submissions will be reviewed before appearing on the campus map.</Text>
          </ScrollView>
        </SafeAreaView>
      </View>
    </View>
  );
}

function RoleCard({ colors, icon, title, detail, onPress }: { colors: ReturnType<typeof useAppTheme>['colors']; icon: string; title: string; detail: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.roleCard, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}><View style={[styles.roleIcon, { backgroundColor: colors.surfaceMuted }]}><Text style={[styles.roleIconText, { color: colors.accent }]}>{icon}</Text></View><View style={styles.roleCopy}><Text style={[styles.roleTitle, { color: colors.text }]}>{title}</Text><Text style={[styles.roleDetail, { color: colors.textMuted }]}>{detail}</Text></View><Text style={[styles.chevron, { color: colors.textMuted }]}>›</Text></Pressable>;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  desktopRoot: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  shell: { flex: 1, width: '100%' },
  desktopShell: { borderRadius: radii.xl, borderWidth: 1, flexBasis: 'auto', flexGrow: 0, flexShrink: 0, overflow: 'hidden' },
  screen: { flex: 1 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingTop: 44 },
  backButton: { alignItems: 'flex-start', height: 44, justifyContent: 'center', width: 44 },
  backArrow: { fontSize: 42, fontWeight: '300', lineHeight: 46 },
  headerTitle: { fontSize: typeScale.title, fontWeight: '800' },
  content: { padding: spacing.xl, paddingBottom: 40 },
  eyebrow: { fontSize: typeScale.caption, fontWeight: '800', letterSpacing: 1.2 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.7, lineHeight: 34, marginTop: spacing.sm },
  body: { fontSize: typeScale.body, lineHeight: 21, marginTop: spacing.md },
  roleList: { gap: spacing.sm, marginTop: spacing.xxl },
  roleCard: { alignItems: 'center', borderRadius: radii.lg, borderWidth: 1, flexDirection: 'row', minHeight: 82, padding: spacing.md },
  roleIcon: { alignItems: 'center', borderRadius: radii.md, height: 42, justifyContent: 'center', width: 42 },
  roleIconText: { fontSize: 22, fontWeight: '700' },
  roleCopy: { flex: 1, marginLeft: spacing.md },
  roleTitle: { fontSize: typeScale.body, fontWeight: '800' },
  roleDetail: { fontSize: typeScale.bodySmall, lineHeight: 17, marginTop: spacing.xs },
  chevron: { fontSize: 25, marginLeft: spacing.sm },
  note: { fontSize: typeScale.caption, lineHeight: 16, marginTop: spacing.md, textAlign: 'center' },
  pressed: { opacity: 0.75, transform: [{ scale: 0.985 }] },
});
