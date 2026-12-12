import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { addEvent } from '../services/eventService';
import { radii, spacing, typeScale } from '../utils/design';
import { AVAILABLE_TAGS } from '../utils/eventFilters';
import { getTagColors } from '../utils/tagColors';
import { useAppTheme } from '../utils/theme';
import { useViewportLayout } from '../utils/useViewportLayout';
import type { Event } from '../types/event';

type FormState = {
  company: string;
  title: string;
  organization: string;
  date: string;
  startTime: string;
  endTime: string;
  locationName: string;
  description: string;
  tags: string;
  industry: string;
  majors: string;
  maxCapacity: string;
  sourceUrl: string;
};

const INITIAL_FORM: FormState = {
  company: '', title: '', organization: '', date: '', startTime: '', endTime: '', locationName: '', description: '', tags: '', industry: '', majors: '', maxCapacity: '', sourceUrl: '',
};

export default function AddEventScreen() {
  const { colors } = useAppTheme();
  const { height, width, onLayout } = useViewportLayout();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [isVirtual, setIsVirtual] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const isDesktopWeb = Platform.OS === 'web' && width > 600;
  const desktopHeight = height > 0 ? Math.min(height - 48, 876) : 876;
  const update = (field: keyof FormState, value: string) => setForm((current) => ({ ...current, [field]: value }));
  const selectedTags = splitList(form.tags);
  const toggleTag = (tag: string) => update('tags', selectedTags.includes(tag) ? selectedTags.filter((item) => item !== tag).join(', ') : [...selectedTags, tag].join(', '));

  const submit = async () => {
    const required = [form.company, form.title, form.organization, form.date, form.startTime, form.endTime, form.locationName, form.description];
    if (required.some((value) => !value.trim())) {
      setError('Complete the required fields before submitting.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date) || !/^\d{2}:\d{2}$/.test(form.startTime) || !/^\d{2}:\d{2}$/.test(form.endTime)) {
      setError('Use date format YYYY-MM-DD and time format HH:MM.');
      return;
    }
    const startTime = `${form.date}T${form.startTime}:00-05:00`;
    const endTime = `${form.date}T${form.endTime}:00-05:00`;
    if (!Number.isFinite(new Date(startTime).getTime()) || !Number.isFinite(new Date(endTime).getTime()) || new Date(endTime) <= new Date(startTime)) {
      setError('Enter a valid event date and time range.');
      return;
    }
    if (form.maxCapacity && (!/^\d+$/.test(form.maxCapacity) || Number(form.maxCapacity) <= 0)) {
      setError('Maximum capacity must be a positive whole number.');
      return;
    }
    const event: Event = {
      id: `club-${Date.now()}`,
      company: form.company.trim(),
      title: form.title.trim(),
      organizerName: form.organization.trim(),
      description: form.description.trim(),
      startTime,
      endTime,
      locationName: form.locationName.trim(),
      latitude: null,
      longitude: null,
      source: 'Club submission',
      sourceUrl: form.sourceUrl.trim() || undefined,
      tags: splitList(form.tags),
      industries: splitList(form.industry),
      majors: splitList(form.majors),
      maxCapacity: form.maxCapacity ? Number(form.maxCapacity) : undefined,
      initialHeadcount: 0,
      isVirtual,
    };

    setSaving(true);
    setError('');
    await addEvent(event);
    router.replace({ pathname: '/', params: { view: 'list' } });
  };

  return (
    <View onLayout={onLayout} style={[styles.root, { backgroundColor: isDesktopWeb ? colors.surfaceMuted : colors.background }, isDesktopWeb && styles.desktopRoot]}>
      <View style={[styles.shell, isDesktopWeb && styles.desktopShell, isDesktopWeb && { borderColor: colors.border, height: desktopHeight, width: 400 }]}>
        <SafeAreaView edges={[]} style={[styles.screen, { backgroundColor: colors.background }]}>
          <View style={styles.header}>
            <Pressable accessibilityLabel="Go back" onPress={() => router.back()} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}><Text style={[styles.backArrow, { color: colors.text }]}>‹</Text></Pressable>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Add event</Text>
            <View style={styles.backButton} />
          </View>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={[styles.eyebrow, { color: colors.accent }]}>CLUB SUBMISSION</Text>
            <Text style={[styles.title, { color: colors.text }]}>Share an opportunity with GT students.</Text>
            <Text style={[styles.intro, { color: colors.textSecondary }]}>Required fields are marked with *. Times use Eastern Time.</Text>

            <Field colors={colors} label="Company *" value={form.company} onChangeText={(value) => update('company', value)} placeholder="e.g. Databricks" />
            <Field colors={colors} label="Event title *" value={form.title} onChangeText={(value) => update('title', value)} placeholder="e.g. Information session" />
            <Field colors={colors} label="Your organization *" value={form.organization} onChangeText={(value) => update('organization', value)} placeholder="e.g. GT ACM" />
            <DatePickerField colors={colors} label="Date *" value={form.date} onChange={(value) => update('date', value)} />
            <View style={styles.fieldRow}>
              <TimePickerField colors={colors} label="Start *" value={form.startTime} onChange={(value) => update('startTime', value)} />
              <TimePickerField colors={colors} label="End *" value={form.endTime} onChange={(value) => update('endTime', value)} />
            </View>
            <Field colors={colors} label="Location *" value={form.locationName} onChangeText={(value) => update('locationName', value)} placeholder="Building, room, or venue" />
            <View style={styles.virtualRow}>
              <Switch onValueChange={setIsVirtual} value={isVirtual} trackColor={{ false: colors.border, true: colors.accent }} thumbColor={colors.surface} />
              <View><Text style={[styles.virtualTitle, { color: colors.text }]}>Virtual event</Text><Text style={[styles.virtualDetail, { color: colors.textMuted }]}>Virtual events appear in Events, not on the map.</Text></View>
            </View>
            <Field colors={colors} label="Description *" value={form.description} onChangeText={(value) => update('description', value)} placeholder="What should students know?" multiline />
            <Field colors={colors} label="Tags" value={form.tags} onChangeText={(value) => update('tags', value)} placeholder="Food, Recruiter, Swag" />
            <View style={styles.tagChoices}>{AVAILABLE_TAGS.map((tag) => { const tagColors = getTagColors(tag); const selected = selectedTags.includes(tag); return <Pressable key={tag} onPress={() => toggleTag(tag)} style={[styles.tagChoice, { backgroundColor: tagColors.backgroundColor, borderColor: selected ? tagColors.color : tagColors.backgroundColor }]}><Text style={[styles.tagChoiceText, { color: tagColors.color }]}>{tag}{selected ? ' ✓' : ''}</Text></Pressable>; })}</View>
            <Field colors={colors} label="Industry" value={form.industry} onChangeText={(value) => update('industry', value)} placeholder="Technology, Supply Chain" />
            <Field colors={colors} label="Popular majors" value={form.majors} onChangeText={(value) => update('majors', value)} placeholder="Computer Science, Mechanical Engineering" />
            <Field colors={colors} label="Maximum capacity (optional)" value={form.maxCapacity} onChangeText={(value) => update('maxCapacity', value.replace(/[^0-9]/g, ''))} placeholder="e.g. 100" keyboardType="number-pad" />
            <Field colors={colors} label="Registration URL" value={form.sourceUrl} onChangeText={(value) => update('sourceUrl', value)} placeholder="https://..." keyboardType="url" />
            {error ? <Text style={[styles.error, { backgroundColor: colors.dangerSoft, color: colors.text }]}>{error}</Text> : null}
            <Pressable disabled={saving} onPress={submit} style={({ pressed }) => [styles.submitButton, { backgroundColor: colors.accent }, pressed && styles.pressed]}>
              {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.submitText}>Submit event</Text>}
            </Pressable>
            <Text style={[styles.note, { color: colors.textMuted }]}>This prototype stores submissions locally until event review and backend publishing are connected.</Text>
          </ScrollView>
        </SafeAreaView>
      </View>
    </View>
  );
}

function Field({ colors, label, value, onChangeText, placeholder, compact = false, multiline = false, keyboardType = 'default' }: { colors: ReturnType<typeof useAppTheme>['colors']; label: string; value: string; onChangeText: (value: string) => void; placeholder: string; compact?: boolean; multiline?: boolean; keyboardType?: 'default' | 'decimal-pad' | 'number-pad' | 'url' }) {
  return <View style={[styles.field, compact && styles.compactField]}><Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text><TextInput autoCapitalize="sentences" keyboardType={keyboardType} multiline={multiline} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={colors.textMuted} style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }, multiline && styles.multiline]} value={value} /></View>;
}

function DatePickerField({ colors, label, value, onChange }: { colors: ReturnType<typeof useAppTheme>['colors']; label: string; value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => {
    const date = parseDate(value) ?? new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const cells = Array.from({ length: firstDay + daysInMonth }, (_, index) => index < firstDay ? null : index - firstDay + 1);
  const selected = parseDate(value);

  return (
    <View style={styles.datePickerField}>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
      <Pressable onPress={() => setOpen((current) => !current)} style={({ pressed }) => [styles.dateButton, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}>
        <Text style={[styles.dateButtonText, { color: value ? colors.text : colors.textMuted }]}>{value || 'Select a date'}</Text>
        <Text style={[styles.calendarIcon, { color: colors.accent }]}>▦</Text>
      </Pressable>
      {open ? (
        <View style={[styles.calendar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.calendarHeader}>
            <Pressable accessibilityLabel="Previous month" onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} style={styles.monthButton}><Text style={[styles.monthArrow, { color: colors.text }]}>‹</Text></Pressable>
            <Text style={[styles.monthTitle, { color: colors.text }]}>{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</Text>
            <Pressable accessibilityLabel="Next month" onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} style={styles.monthButton}><Text style={[styles.monthArrow, { color: colors.text }]}>›</Text></Pressable>
          </View>
          <View style={styles.weekRow}>{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => <Text key={`${day}-${index}`} style={[styles.weekDay, { color: colors.textMuted }]}>{day}</Text>)}</View>
          <View style={styles.dayGrid}>
            {cells.map((day, index) => {
              const isSelected = day !== null && selected?.getFullYear() === month.getFullYear() && selected.getMonth() === month.getMonth() && selected.getDate() === day;
              return <Pressable key={day === null ? `empty-${index}` : day} disabled={day === null} onPress={() => { onChange(`${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`); setOpen(false); }} style={[styles.dayButton, isSelected && { backgroundColor: colors.accent }]}><Text style={[styles.dayText, { color: isSelected ? '#FFFFFF' : colors.text }]}>{day ?? ''}</Text></Pressable>;
            })}
          </View>
        </View>
      ) : null}
    </View>
  );
}

function parseDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
}

function TimePickerField({ colors, label, value, onChange }: { colors: ReturnType<typeof useAppTheme>['colors']; label: string; value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const initial = parseTime(value);
  const [hour, setHour] = useState(initial.hour);
  const [minute, setMinute] = useState(initial.minute);
  const [period, setPeriod] = useState(initial.period);

  const updateTime = (nextHour = hour, nextMinute = minute, nextPeriod = period) => {
    const hourNumber = Number(nextHour) % 12 + (nextPeriod === 'PM' ? 12 : 0);
    onChange(`${String(hourNumber).padStart(2, '0')}:${nextMinute}`);
  };

  return (
    <View style={styles.timePickerField}>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
      <Pressable onPress={() => setOpen((current) => !current)} style={({ pressed }) => [styles.timeButton, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}>
        <Text style={[styles.timeButtonText, { color: value ? colors.text : colors.textMuted }]}>{value ? `${hour}:${minute} ${period}` : 'Select time'}</Text>
        <Text style={[styles.clockIcon, { color: colors.accent }]}>◷</Text>
      </Pressable>
      {open ? (
        <View style={[styles.timePicker, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <WheelColumn colors={colors} items={Array.from({ length: 12 }, (_, index) => String(index + 1))} value={hour} onChange={(next) => { setHour(next); updateTime(next); }} />
          <Text style={[styles.timeSeparator, { color: colors.textMuted }]}>:</Text>
          <WheelColumn colors={colors} items={Array.from({ length: 60 }, (_, index) => String(index).padStart(2, '0'))} value={minute} onChange={(next) => { setMinute(next); updateTime(hour, next); }} />
          <WheelColumn colors={colors} items={['AM', 'PM']} value={period} onChange={(next) => { setPeriod(next); updateTime(hour, minute, next); }} />
        </View>
      ) : null}
    </View>
  );
}

function WheelColumn({ colors, items, value, onChange }: { colors: ReturnType<typeof useAppTheme>['colors']; items: string[]; value: string; onChange: (value: string) => void }) {
  const scrollRef = useRef<any>(null);
  const itemHeight = 40;
  const selectedIndex = Math.max(0, items.indexOf(value));

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: selectedIndex * itemHeight, animated: false });
  }, [selectedIndex]);

  return (
    <View style={styles.wheel}>
      <ScrollView
        ref={scrollRef}
        decelerationRate="fast"
        onMomentumScrollEnd={(event) => onChange(items[Math.max(0, Math.min(items.length - 1, Math.round(event.nativeEvent.contentOffset.y / itemHeight)))])}
        showsVerticalScrollIndicator={false}
        snapToInterval={itemHeight}
        contentContainerStyle={styles.wheelContent}
      >
        {items.map((item) => <Pressable key={item} onPress={() => { onChange(item); scrollRef.current?.scrollTo({ y: items.indexOf(item) * itemHeight, animated: true }); }} style={styles.wheelItem}><Text style={[styles.wheelText, { color: item === value ? colors.text : colors.textMuted }, item === value && { fontWeight: '800' }]}>{item}</Text></Pressable>)}
      </ScrollView>
      <View pointerEvents="none" style={[styles.wheelSelection, { borderColor: colors.border }]} />
    </View>
  );
}

function parseTime(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return { hour: '5', minute: '00', period: 'PM' };
  const hour24 = Number(match[1]);
  return { hour: String(hour24 % 12 || 12), minute: match[2], period: hour24 >= 12 ? 'PM' : 'AM' };
}

function splitList(value: string) {
  return value.split(',').map((item) => item.trim()).filter(Boolean);
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  desktopRoot: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  shell: { flex: 1, width: '100%' },
  desktopShell: { borderRadius: radii.xl, borderWidth: 1, flexBasis: 'auto', flexGrow: 0, flexShrink: 0, overflow: 'hidden' },
  screen: { flex: 1 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingTop: 44 },
  backButton: { alignItems: 'flex-start', height: 44, justifyContent: 'center', width: 44 },
  backArrow: { fontSize: 36, fontWeight: '300', lineHeight: 40 },
  headerTitle: { fontSize: typeScale.title, fontWeight: '800' },
  content: { padding: spacing.xl, paddingBottom: 44 },
  eyebrow: { fontSize: typeScale.caption, fontWeight: '800', letterSpacing: 1.2 },
  title: { fontSize: 25, fontWeight: '800', letterSpacing: -0.5, lineHeight: 31, marginTop: spacing.sm },
  intro: { fontSize: typeScale.bodySmall, lineHeight: 18, marginTop: spacing.sm },
  field: { marginTop: spacing.lg },
  compactField: { flex: 1, marginTop: 0 },
  datePickerField: { marginTop: spacing.lg },
  dateButton: { alignItems: 'center', borderRadius: radii.sm, borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', minHeight: 44, paddingHorizontal: spacing.md },
  dateButtonText: { fontSize: typeScale.bodySmall },
  calendarIcon: { fontSize: 20, fontWeight: '800' },
  calendar: { borderRadius: radii.md, borderWidth: 1, marginTop: spacing.sm, padding: spacing.sm },
  calendarHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  monthButton: { alignItems: 'center', height: 36, justifyContent: 'center', width: 36 },
  monthArrow: { fontSize: 28, fontWeight: '300', lineHeight: 30 },
  monthTitle: { fontSize: typeScale.body, fontWeight: '800' },
  weekRow: { flexDirection: 'row', marginTop: spacing.xs },
  weekDay: { fontSize: typeScale.caption, fontWeight: '800', textAlign: 'center', width: '14.2857%' },
  dayGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayButton: { alignItems: 'center', borderRadius: radii.pill, height: 36, justifyContent: 'center', width: '14.2857%' },
  dayText: { fontSize: typeScale.bodySmall, fontWeight: '700' },
  timePickerField: { flex: 1, minWidth: 0 },
  timeButton: { alignItems: 'center', borderRadius: radii.sm, borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', minHeight: 44, paddingHorizontal: spacing.sm },
  timeButtonText: { fontSize: typeScale.bodySmall },
  clockIcon: { fontSize: 20, fontWeight: '800' },
  timePicker: { alignItems: 'center', borderRadius: radii.md, borderWidth: 1, flexDirection: 'row', justifyContent: 'center', marginTop: spacing.sm, minHeight: 128, paddingHorizontal: 2 },
  timeSeparator: { fontSize: 18, fontWeight: '800', marginHorizontal: 1 },
  wheel: { flex: 1, height: 120, maxWidth: 78, overflow: 'hidden', position: 'relative' },
  wheelContent: { paddingVertical: 40 },
  wheelItem: { alignItems: 'center', height: 40, justifyContent: 'center' },
  wheelText: { fontSize: typeScale.bodySmall },
  wheelSelection: { borderRadius: radii.sm, borderWidth: 1, height: 40, left: 1, position: 'absolute', right: 1, top: 40 },
  fieldRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  label: { fontSize: typeScale.caption, fontWeight: '800', marginBottom: spacing.xs },
  input: { borderRadius: radii.sm, borderWidth: 1, fontSize: typeScale.bodySmall, minHeight: 44, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  virtualRow: { alignItems: 'center', flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  virtualTitle: { fontSize: typeScale.bodySmall, fontWeight: '800' },
  virtualDetail: { fontSize: typeScale.caption, marginTop: 2 },
  error: { backgroundColor: '#8E3030', borderRadius: radii.sm, color: '#FFFFFF', fontSize: typeScale.bodySmall, marginTop: spacing.lg, padding: spacing.md },
  submitButton: { alignItems: 'center', borderRadius: radii.md, justifyContent: 'center', marginTop: spacing.xl, minHeight: 50 },
  submitText: { color: '#FFFFFF', fontSize: typeScale.body, fontWeight: '800' },
  note: { fontSize: typeScale.caption, lineHeight: 16, marginTop: spacing.md, textAlign: 'center' },
  tagChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  tagChoice: { borderRadius: radii.pill, borderWidth: 1, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  tagChoiceText: { fontSize: typeScale.caption, fontWeight: '700' },
  pressed: { opacity: 0.75, transform: [{ scale: 0.985 }] },
});
