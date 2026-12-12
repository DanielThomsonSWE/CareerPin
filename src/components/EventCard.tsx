import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatDate, formatTimeRange } from '../utils/date';
import { Event } from '../types/event';
import { radii, spacing, typeScale } from '../utils/design';
import { useAppTheme } from '../utils/theme';
import { getTagColors } from '../utils/tagColors';
import { getHeadcount } from '../services/headcountService';

type EventCardProps = {
  event: Event;
  onPress: (event: Event) => void;
};

export function EventCard({ event, onPress }: EventCardProps) {
  const { colors } = useAppTheme();
  const headcount = getHeadcount(event);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${event.company}: ${event.title}`}
      onPress={() => onPress(event)}
      style={({ pressed }) => [styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}
    >
      <View style={[styles.dateColumn, { backgroundColor: colors.accentSoft }]}>
        <Text style={[styles.dateMonth, { color: colors.accent }]}>{formatDate(event.startTime).split(' ')[1]}</Text>
        <Text style={[styles.dateDay, { color: colors.text }]}>{formatDate(event.startTime).split(' ')[2]}</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.rowBetween}>
          <Text style={[styles.company, { color: colors.accent }]}>{event.company}</Text>
          <Text style={[styles.source, { color: colors.textMuted }]}>{event.isVirtual ? 'Virtual' : 'On campus'}</Text>
        </View>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>{event.title}</Text>
        <View style={styles.metaRow}>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>{formatTimeRange(event.startTime, event.endTime)}</Text>
          <Text style={[styles.location, { color: colors.textMuted }]} numberOfLines={1}>⌖ {event.locationName}</Text>
        </View>
        <Text style={[styles.attendance, { color: colors.textMuted }]}>{headcount} attending{event.maxCapacity ? ` · ${event.maxCapacity} capacity` : ''}</Text>
        {event.tags?.length ? (
          <View style={styles.tagRow}>{event.tags.slice(0, 2).map((tag) => { const tagColors = getTagColors(tag); return <View key={tag} style={[styles.tag, { backgroundColor: tagColors.backgroundColor }]}><Text style={[styles.tagText, { color: tagColors.color }]}>{tag}</Text></View>; })}</View>
        ) : null}
      </View>
      <Text style={[styles.chevron, { color: colors.textMuted }]}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: '#E4EAE6',
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.99 }],
  },
  dateColumn: {
    alignItems: 'center',
    backgroundColor: '#EAF4EE',
    borderRadius: radii.md,
    justifyContent: 'center',
    marginRight: spacing.md,
    minHeight: 62,
    width: 48,
  },
  dateMonth: {
    color: '#2D6A4F',
    fontSize: typeScale.caption,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  dateDay: {
    color: '#173B2D',
    fontSize: 21,
    fontWeight: '800',
    lineHeight: 25,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  rowBetween: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  company: {
    color: '#2D6A4F',
    flex: 1,
    fontSize: typeScale.caption,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  source: {
    color: '#75847B',
    fontSize: 10,
    fontWeight: '700',
  },
  title: {
    color: '#18352A',
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 19,
    marginTop: spacing.xs,
  },
  metaRow: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  meta: { fontSize: typeScale.bodySmall, fontWeight: '600' },
  attendance: { fontSize: typeScale.caption, fontWeight: '700', marginTop: spacing.sm },
  location: {
    flex: 1,
    fontSize: typeScale.bodySmall,
  },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.sm },
  tag: { borderRadius: radii.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  tagText: { fontSize: 10, fontWeight: '700' },
  chevron: {
    color: '#B1BDB5',
    fontSize: 26,
    marginLeft: 8,
  },
});
