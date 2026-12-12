import { ActivityIndicator, Animated, Image, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useEffect, useRef, useState } from 'react';

import { RouteSummary, TravelMode } from '../services/routingService';
import { Event, hasValidCoordinates } from '../types/event';
import { formatDate, formatTimeRange } from '../utils/date';
import { radii, spacing, typeScale } from '../utils/design';
import { useAppTheme } from '../utils/theme';
import { getCompanyLogo } from '../utils/companyLogos';
import { getTagColors } from '../utils/tagColors';
import { getHeadcount, incrementHeadcount } from '../services/headcountService';
import { useAttendanceExperiment } from '../utils/experiments';
import { trackAttendance } from '../services/analyticsService';

type EventDetailsProps = {
  event: Event;
  onDismiss: () => void;
  onGetEta: (travelMode: TravelMode) => void;
  onToggleNavigation: () => void;
  navigationActive: boolean;
  route: RouteSummary | null;
  routeError: string | null;
  routeLoading: boolean;
};

const REMINDER_DELAY_MS = 3_000;

export function EventDetails({ event, onDismiss, onGetEta, onToggleNavigation, navigationActive, route, routeError, routeLoading }: EventDetailsProps) {
  const { colors } = useAppTheme();
  const { attendanceVariant } = useAttendanceExperiment();
  const { height: windowHeight } = useWindowDimensions();
  const [travelMode, setTravelMode] = useState<TravelMode>('WALK');
  const [registrationStarted, setRegistrationStarted] = useState(false);
  const [checkedIn, setCheckedIn] = useState(false);
  const [reminderScheduled, setReminderScheduled] = useState(false);
  const [promptVisible, setPromptVisible] = useState(false);
  const [headcount, setHeadcount] = useState(() => getHeadcount(event));
  const reminderTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [entrance] = useState(() => new Animated.Value(0));
  const canRoute = hasValidCoordinates(event);
  const logo = getCompanyLogo(event);
  const cardMaxHeight = Math.min(520, Math.max(260, windowHeight * 0.48));

  const checkIn = () => {
    if (checkedIn) return;
    setHeadcount(incrementHeadcount(event));
    setCheckedIn(true);
    setReminderScheduled(false);
    void trackAttendance(event.id);
  };

  const handleRegister = () => {
    setRegistrationStarted(true);
    void Linking.openURL(event.sourceUrl as string);
  };

  const scheduleReminder = () => {
    if (reminderScheduled || checkedIn) return;
    setReminderScheduled(true);
    reminderTimer.current = setTimeout(() => {
      setPromptVisible(true);
    }, REMINDER_DELAY_MS);
  };

  const answerPrompt = (attending: boolean) => {
    setPromptVisible(false);
    if (attending) checkIn();
    else setReminderScheduled(false);
  };

  useEffect(() => {
    entrance.setValue(0);
    Animated.spring(entrance, { damping: 20, stiffness: 180, toValue: 1, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [entrance, event.id]);

  useEffect(() => () => {
    if (reminderTimer.current) clearTimeout(reminderTimer.current);
  }, []);

  return (
    <Animated.View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, maxHeight: cardMaxHeight, opacity: entrance, transform: [{ translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }]}> 
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator style={styles.scroll}>
      <View style={[styles.handle, { backgroundColor: colors.border }]} />
      <View style={styles.headerRow}>
        <View style={styles.headerCopy}>
          <View style={styles.companyRow}>
            {logo ? <View style={[styles.logoBadge, { backgroundColor: colors.surfaceMuted }]}><Image source={logo} style={styles.detailLogo} /></View> : null}
            <Text style={[styles.company, { color: colors.accent }]}>{event.company}</Text>
          </View>
          <Text style={[styles.title, { color: colors.text }]}>{event.title}</Text>
          {event.tags?.length ? (
            <View style={styles.tagRow}>
              {event.tags.map((tag) => {
                const colors = getTagColors(tag);
                return (
                  <View key={tag} style={[styles.tag, { backgroundColor: colors.backgroundColor }]}>
                    <Text style={[styles.tagText, { color: colors.color }]}>{tag}</Text>
                  </View>
                );
              })}
            </View>
          ) : null}
        </View>
        <Pressable
          accessibilityLabel="Close event details"
          accessibilityRole="button"
          onPress={onDismiss}
          style={({ pressed }) => [styles.closeButton, { backgroundColor: colors.surfaceMuted }, pressed && styles.pressed]}
        >
          <Text style={[styles.closeText, { color: colors.textSecondary }]}>×</Text>
        </Pressable>
      </View>
      <View style={[styles.detailGrid, { borderBottomColor: colors.divider, borderTopColor: colors.divider }]}>
        <View style={styles.detailItem}>
          <Text style={[styles.detailLabel, { color: colors.textMuted }]}>WHEN</Text>
          <Text style={[styles.detailValue, { color: colors.textSecondary }]}>{formatDate(event.startTime)}</Text>
          <Text style={[styles.detailSubvalue, { color: colors.textMuted }]}>{formatTimeRange(event.startTime, event.endTime)}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={[styles.detailLabel, { color: colors.textMuted }]}>WHERE</Text>
          <Text style={[styles.detailValue, { color: colors.textSecondary }]} numberOfLines={2}>{event.locationName}</Text>
        </View>
      </View>
      <Text style={[styles.description, { color: colors.textSecondary }]}>{event.description}</Text>
      <View style={[styles.attendanceSection, { backgroundColor: colors.surfaceMuted }]}>
        <View style={styles.attendanceHeader}>
          <View>
            <Text style={[styles.detailLabel, { color: colors.textMuted }]}>ATTENDANCE</Text>
            <Text style={[styles.attendanceCount, { color: colors.text }]}>{headcount} attending{event.maxCapacity ? ` / ${event.maxCapacity}` : ''}</Text>
          </View>
          {event.maxCapacity ? <Text style={[styles.capacityStatus, { color: headcount >= event.maxCapacity ? '#D65E45' : colors.textMuted }]}>{headcount >= event.maxCapacity ? 'Full' : `${event.maxCapacity - headcount} spots left`}</Text> : null}
        </View>
        {attendanceVariant === 'prompt' ? (
          <>
            {event.sourceUrl ? (
              <Pressable onPress={handleRegister} style={({ pressed }) => [styles.registerButton, { borderColor: colors.accent }, pressed && styles.pressed]}>
                <Text style={[styles.registerButtonText, { color: colors.accent }]}>Register for event ↗</Text>
              </Pressable>
            ) : <Text style={[styles.attendanceHint, { color: colors.textMuted }]}>No registration required.</Text>}
            {checkedIn ? (
              <Text style={[styles.attendanceConfirmed, { color: colors.accent }]}>You’re counted as here.</Text>
            ) : reminderScheduled ? (
              <Text style={[styles.attendanceHint, { color: colors.textMuted }]}>Reminder set. The test prompt appears in 3 seconds.</Text>
            ) : (
              <Pressable onPress={scheduleReminder} style={({ pressed }) => [styles.reminderButton, { backgroundColor: colors.accent }, pressed && styles.pressed]}>
                <Text style={styles.attendanceButtonText}>Remind me</Text>
              </Pressable>
            )}
          </>
        ) : registrationStarted || !event.sourceUrl ? (
          checkedIn ? (
            <Text style={[styles.attendanceConfirmed, { color: colors.accent }]}>You’re counted as here.</Text>
          ) : (
            <Pressable onPress={checkIn} style={({ pressed }) => [styles.attendanceButton, { backgroundColor: colors.accent }, pressed && styles.pressed]}>
              <Text style={styles.attendanceButtonText}>I’m here</Text>
            </Pressable>
          )
        ) : (
          <Pressable onPress={handleRegister} style={({ pressed }) => [styles.registerButton, { borderColor: colors.accent }, pressed && styles.pressed]}>
            <Text style={[styles.registerButtonText, { color: colors.accent }]}>Register for event ↗</Text>
          </Pressable>
        )}
      </View>
      {canRoute ? (
        <View style={[styles.routeSection, { backgroundColor: colors.surfaceMuted }]}>
          <Text style={[styles.detailLabel, { color: colors.textMuted }]}>GET ETA FROM YOUR LOCATION</Text>
          <View style={styles.modeRow}>
            {(['WALK', 'DRIVE'] as TravelMode[]).map((mode) => (
              <Pressable key={mode} onPress={() => setTravelMode(mode)} style={({ pressed }) => [styles.modeButton, { borderColor: colors.border }, travelMode === mode && { backgroundColor: colors.accentSoft, borderColor: colors.accent }, pressed && styles.pressed]}> 
                <Text style={[styles.modeText, { color: colors.textMuted }, travelMode === mode && { color: colors.accent }]}>
                  {mode === 'WALK' ? 'Walk' : 'Drive'}
                </Text>
              </Pressable>
            ))}
          </View>
          {!route ? (
            <Pressable disabled={routeLoading} onPress={() => onGetEta(travelMode)} style={({ pressed }) => [styles.etaButton, { backgroundColor: colors.accent }, pressed && styles.pressed]}>
              {routeLoading ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.etaButtonText}>Show route & ETA</Text>}
            </Pressable>
          ) : null}
          {route ? (
            <>
          <Text style={[styles.routeResult, { color: colors.accent }]}>{route.durationLabel} · {route.distanceLabel}</Text>
              <Pressable onPress={onToggleNavigation} style={({ pressed }) => [styles.goButton, { backgroundColor: colors.accentWarm }, pressed && styles.pressed]}>
                <Text style={styles.goButtonText}>{navigationActive ? 'Stop following route' : 'Go'}</Text>
              </Pressable>
            </>
          ) : null}
          {routeError ? <Text style={styles.routeError}>{routeError}</Text> : null}
        </View>
      ) : null}
      <View style={styles.footerRow}>
        <Text style={[styles.source, { color: colors.textMuted }]}>{event.organizerName ? `Hosted by ${event.organizerName}` : event.source} · {event.isVirtual ? 'Virtual' : 'In person'}</Text>
      </View>
      <Modal animationType="fade" transparent visible={promptVisible} onRequestClose={() => answerPrompt(false)}>
        <View style={styles.promptBackdrop}>
          <View style={[styles.promptCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.promptTitle, { color: colors.text }]}>Are you here?</Text>
            <Text style={[styles.promptBody, { color: colors.textSecondary }]}>Confirm your attendance for {event.company} to update the campus headcount.</Text>
            <View style={styles.promptActions}>
              <Pressable onPress={() => answerPrompt(false)} style={({ pressed }) => [styles.promptSecondary, { borderColor: colors.border }, pressed && styles.pressed]}>
                <Text style={[styles.promptSecondaryText, { color: colors.textSecondary }]}>Not yet</Text>
              </Pressable>
              <Pressable onPress={() => answerPrompt(true)} style={({ pressed }) => [styles.promptPrimary, { backgroundColor: colors.accent }, pressed && styles.pressed]}>
                <Text style={styles.promptPrimaryText}>I’m here</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E0E7E2',
    borderRadius: radii.xl,
    borderWidth: 1,
    elevation: 8,
    marginHorizontal: spacing.lg,
    overflow: 'hidden',
    shadowColor: '#193A2B',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
  },
  scroll: { flexGrow: 0 },
  scrollContent: { padding: spacing.lg },
  pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
  handle: {
    alignSelf: 'center',
    backgroundColor: '#D3DDD6',
    borderRadius: 3,
    height: 4,
    marginBottom: spacing.md,
    width: 36,
  },
  headerRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
  },
  headerCopy: {
    flex: 1,
  },
  companyRow: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  logoBadge: { alignItems: 'center', borderRadius: radii.md, height: 42, justifyContent: 'center', overflow: 'hidden', width: 42 },
  detailLogo: { height: 34, width: 34 },
  company: {
    color: '#2D6A4F',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  title: {
    color: '#18352A',
    fontSize: typeScale.title,
    fontWeight: '800',
    lineHeight: 24,
    marginTop: 4,
  },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },
  tag: { borderRadius: radii.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  tagText: { fontSize: typeScale.caption, fontWeight: '800' },
  closeButton: {
    alignItems: 'center',
    backgroundColor: '#F0F4F1',
    borderRadius: radii.md,
    height: 32,
    justifyContent: 'center',
    marginLeft: 10,
    width: 32,
  },
  closeText: {
    color: '#53665B',
    fontSize: 22,
    fontWeight: '400',
    lineHeight: 25,
  },
  detailGrid: {
    borderBottomColor: '#EDF1EE',
    borderBottomWidth: 1,
    borderTopColor: '#EDF1EE',
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 16,
    marginTop: spacing.lg,
    paddingVertical: 12,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    color: '#91A098',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  detailValue: {
    color: '#2B4236',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
    marginTop: spacing.xs,
  },
  detailSubvalue: {
    color: '#718078',
    fontSize: 12,
    marginTop: spacing.xs,
  },
  description: {
    color: '#53665B',
    fontSize: 13,
    lineHeight: 19,
    marginTop: spacing.md,
  },
  attendanceSection: { borderRadius: 14, marginTop: spacing.lg, padding: spacing.md },
  attendanceHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  attendanceCount: { fontSize: typeScale.body, fontWeight: '800', marginTop: spacing.xs },
  capacityStatus: { fontSize: typeScale.caption, fontWeight: '800' },
  attendanceHint: { fontSize: typeScale.caption, marginTop: spacing.sm },
  registerButton: { alignItems: 'center', borderRadius: radii.sm, borderWidth: 1, justifyContent: 'center', marginTop: spacing.sm, minHeight: 42 },
  registerButtonText: { fontSize: 13, fontWeight: '800' },
  attendanceButton: { alignItems: 'center', borderRadius: radii.sm, justifyContent: 'center', marginTop: spacing.sm, minHeight: 42 },
  reminderButton: { alignItems: 'center', borderRadius: radii.sm, justifyContent: 'center', marginTop: spacing.sm, minHeight: 42 },
  attendanceButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  attendanceConfirmed: { fontSize: 13, fontWeight: '800', marginTop: spacing.sm, textAlign: 'center' },
  footerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
  source: {
    color: '#91A098',
    fontSize: 11,
    fontWeight: '700',
  },
  link: {
    color: '#D65E45',
    fontSize: 13,
    fontWeight: '800',
  },
  routeSection: {
    backgroundColor: '#F5F8F6',
    borderRadius: 14,
    marginTop: spacing.lg,
    padding: spacing.md,
  },
  modeRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  modeButton: { borderColor: '#DCE7DF', borderRadius: radii.sm, borderWidth: 1, flex: 1, paddingVertical: spacing.sm },
  modeButtonActive: { backgroundColor: '#E2F0E6', borderColor: '#BFD8C6' },
  modeText: { color: '#6E8176', fontSize: 12, fontWeight: '700', textAlign: 'center' },
  modeTextActive: { color: '#2D6A4F' },
  etaButton: { alignItems: 'center', borderRadius: radii.sm, marginTop: spacing.sm, minHeight: 42, justifyContent: 'center' },
  etaButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  routeResult: { color: '#2D6A4F', fontSize: 13, fontWeight: '800', marginTop: 8, textAlign: 'center' },
  routeError: { color: '#B44C38', fontSize: 11, lineHeight: 16, marginTop: 8 },
  goButton: { alignItems: 'center', borderRadius: radii.sm, marginTop: spacing.sm, minHeight: 42, justifyContent: 'center' },
  goButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  promptBackdrop: { alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.55)', flex: 1, justifyContent: 'center', padding: spacing.xl },
  promptCard: { borderRadius: radii.xl, borderWidth: 1, maxWidth: 360, padding: spacing.xl, width: '100%' },
  promptTitle: { fontSize: 22, fontWeight: '800' },
  promptBody: { fontSize: typeScale.bodySmall, lineHeight: 19, marginTop: spacing.sm },
  promptActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  promptSecondary: { alignItems: 'center', borderRadius: radii.sm, borderWidth: 1, flex: 1, justifyContent: 'center', minHeight: 44 },
  promptSecondaryText: { fontSize: 13, fontWeight: '800' },
  promptPrimary: { alignItems: 'center', borderRadius: radii.sm, flex: 1, justifyContent: 'center', minHeight: 44 },
  promptPrimaryText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});
