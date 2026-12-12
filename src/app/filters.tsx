import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

import { getEvents } from '../services/eventService';
import { Event } from '../types/event';
import { radii, spacing, typeScale } from '../utils/design';
import { TIME_WINDOWS, type TimeWindow } from '../utils/eventFilters';
import { useAppTheme } from '../utils/theme';
import { useViewportLayout } from '../utils/useViewportLayout';
import { getTagColors } from '../utils/tagColors';
import { trackFilterSelected } from '../services/analyticsService';
import { buildFallbackFilterOptions, isTimeWindow, loadFilterOptions, type FilterCategory, type FilterOptionGroups } from '../services/filterService';

type Option = { value: string; label: string };

export default function FiltersScreen() {
  const { colors, mode } = useAppTheme();
  const { height, width, onLayout } = useViewportLayout();
  const params = useLocalSearchParams<{ industry?: string; major?: string; time?: string; tags?: string; view?: string }>();
  const valueOf = (value?: string | string[]) => typeof value === 'string' ? value : '';
  const [events, setEvents] = useState<Event[]>([]);
  const [options, setOptions] = useState<FilterOptionGroups>(() => buildFallbackFilterOptions([]));
  const [selectedIndustry, setSelectedIndustry] = useState(valueOf(params.industry));
  const [selectedMajor, setSelectedMajor] = useState(valueOf(params.major));
  const [timeWindow, setTimeWindow] = useState<TimeWindow>((valueOf(params.time) as TimeWindow) || '');
  const [selectedTags, setSelectedTags] = useState(valueOf(params.tags).split('|').filter(Boolean));
  const [currentTime] = useState(() => Date.now());
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [wasReset, setWasReset] = useState(false);
  const resetColor = mode === 'dark' ? '#FF8A7A' : '#C2413A';
  const isDesktopWeb = Platform.OS === 'web' && width > 600;
  const desktopHeight = height > 0 ? Math.min(height - 48, 876) : 876;

  useEffect(() => {
    let active = true;
    void getEvents().then(async (loadedEvents) => {
      if (!active) return;
      setEvents(loadedEvents);
      const loadedOptions = await loadFilterOptions(loadedEvents);
      if (active) setOptions(loadedOptions);
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  const trackSelection = (category: FilterCategory, value: string) => {
    if (!value) return;
    const option = options[category].find((item) => item.value === value);
    if (option) void trackFilterSelected(category, option);
  };

  const filteredCount = useMemo(() => {
    const isPastYear = timeWindow === 'pastYear';
    const cutoff = timeWindow && !isPastYear ? currentTime + TIME_WINDOWS[timeWindow] : Infinity;
    const floor = isPastYear ? currentTime - TIME_WINDOWS.pastYear : currentTime;
    return events.filter((event) => {
      const start = new Date(event.startTime).getTime();
      const end = new Date(event.endTime).getTime();
      return isPastYear ? end >= floor && start <= currentTime : end >= currentTime && start <= cutoff;
    }).filter((event) => !selectedIndustry || event.industries?.includes(selectedIndustry))
      .filter((event) => !selectedMajor || event.majors?.includes(selectedMajor))
      .filter((event) => !selectedTags.length || selectedTags.some((tag) => event.tags?.includes(tag))).length;
  }, [currentTime, events, selectedIndustry, selectedMajor, selectedTags, timeWindow]);

  const applyFilters = () => router.replace({
    pathname: '/',
    params: {
      industry: selectedIndustry,
      major: selectedMajor,
      time: timeWindow,
      tags: selectedTags.join('|'),
      view: valueOf(params.view) || 'map',
    },
  });

  const resetFilters = () => {
    setSelectedIndustry('');
    setSelectedMajor('');
    setTimeWindow('');
    setSelectedTags([]);
    setOpenSection(null);
    setWasReset(true);
  };

  const goBack = () => {
    if (wasReset) {
      router.replace({ pathname: '/', params: { view: valueOf(params.view) || 'map' } });
      return;
    }
    router.back();
  };

  if (!events.length) {
    return <View onLayout={onLayout} style={[styles.root, { backgroundColor: colors.background }]}><ActivityIndicator color={colors.accent} /></View>;
  }

  return (
    <View onLayout={onLayout} style={[styles.root, { backgroundColor: isDesktopWeb ? colors.surfaceMuted : colors.background }, isDesktopWeb && styles.desktopRoot]}>
      <View style={[styles.shell, isDesktopWeb && styles.desktopShell, isDesktopWeb && { borderColor: colors.border, height: desktopHeight, width: 400 }]}>
        <SafeAreaView edges={[]} style={[styles.screen, { backgroundColor: colors.background }]}>
          <View style={styles.header}>
            <Pressable accessibilityLabel="Go back" onPress={goBack} style={styles.backButton}>
              <Text style={[styles.backArrow, { color: colors.text }]}>‹</Text>
            </Pressable>
            <Text style={[styles.title, { color: colors.text }]}>Filters</Text>
            <View style={styles.backButton} />
          </View>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <FilterSection colors={colors} label="Industry" open={openSection === 'industry'} onToggle={() => setOpenSection((current) => current === 'industry' ? null : 'industry')} options={options.industry} selected={[selectedIndustry]} onSelect={(value) => { trackSelection('industry', value); setSelectedIndustry(value); setWasReset(false); setOpenSection(null); }} />
            <FilterSection colors={colors} label="Major" open={openSection === 'major'} onToggle={() => setOpenSection((current) => current === 'major' ? null : 'major')} options={options.major} selected={[selectedMajor]} onSelect={(value) => { trackSelection('major', value); setSelectedMajor(value); setWasReset(false); setOpenSection(null); }} />
            <FilterSection colors={colors} label="Time" open={openSection === 'time'} onToggle={() => setOpenSection((current) => current === 'time' ? null : 'time')} options={options.time} selected={[timeWindow]} onSelect={(value) => { if (isTimeWindow(value)) { trackSelection('time', value); setTimeWindow(value); } setWasReset(false); setOpenSection(null); }} />
            <FilterSection colors={colors} label="Tags" open={openSection === 'tags'} onToggle={() => setOpenSection((current) => current === 'tags' ? null : 'tags')} multi options={options.tags} selected={selectedTags} onSelect={(value) => { if (value && !selectedTags.includes(value)) trackSelection('tags', value); setWasReset(false); setSelectedTags((current) => value ? current.includes(value) ? current.filter((tag) => tag !== value) : [...current, value] : []); }} />
            <Pressable onPress={applyFilters} style={[styles.applyButton, { backgroundColor: colors.accent }]}>
              <Text style={styles.applyText}>View {filteredCount} {filteredCount === 1 ? 'event' : 'events'}</Text>
            </Pressable>
            <Pressable onPress={resetFilters} style={({ pressed }) => [styles.resetButton, { borderColor: resetColor }, pressed && styles.pressed]}>
              <Text style={[styles.resetText, { color: resetColor }]}>Reset filters</Text>
            </Pressable>
          </ScrollView>
        </SafeAreaView>
      </View>
    </View>
  );
}

function FilterSection({ colors, label, options, selected, onSelect, onToggle, open = false, multi = false }: { colors: ReturnType<typeof useAppTheme>['colors']; label: string; options: Option[]; selected: string[]; onSelect: (value: string) => void; onToggle: () => void; open?: boolean; multi?: boolean }) {
  const selectedLabel = multi
    ? selected.length ? selected.join(', ') : options[0].label
    : options.find((option) => option.value === selected[0])?.label ?? options[0].label;

  return (
    <View style={styles.section}>
      <Pressable accessibilityRole="button" onPress={onToggle} style={[styles.dropdownButton, { borderColor: colors.border, backgroundColor: colors.surface }]}>
        <View style={styles.dropdownCopy}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{label}</Text>
          <Text numberOfLines={1} style={[styles.selectedLabel, { color: colors.textMuted }]}>{selectedLabel}</Text>
        </View>
        <Text style={[styles.chevron, { color: colors.textMuted }]}>{open ? '⌃' : '⌄'}</Text>
      </Pressable>
      {open ? <View style={[styles.options, { borderColor: colors.border, backgroundColor: colors.surface }]}>
        <ScrollView contentContainerStyle={multi ? styles.tagOptions : undefined} nestedScrollEnabled showsVerticalScrollIndicator style={styles.optionsScroll}>
          {multi ? options.map((option) => {
            const isSelected = option.value ? selected.includes(option.value) : selected.length === 0 || selected[0] === '';
            const tagColors = option.value ? getTagColors(option.value) : { backgroundColor: colors.surfaceMuted, color: colors.textSecondary };
            return <Pressable key={option.value || 'all'} onPress={() => onSelect(option.value)} style={[styles.tagOption, { backgroundColor: tagColors.backgroundColor, borderColor: isSelected ? tagColors.color : tagColors.backgroundColor }]}><Text style={[styles.tagOptionText, { color: tagColors.color }]}>{option.label}{isSelected && option.value ? ' ✓' : ''}</Text></Pressable>;
          }) : options.map((option) => {
            const isSelected = option.value ? selected.includes(option.value) : selected.length === 0 || selected[0] === '';
            return <Pressable key={option.value || 'all'} onPress={() => onSelect(option.value)} style={[styles.option, { borderBottomColor: colors.divider }]}><Text style={[styles.optionText, { color: isSelected ? colors.accent : colors.text }]}>{option.label}</Text></Pressable>;
          })}
        </ScrollView>
      </View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  desktopRoot: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  shell: { flex: 1, width: '100%' },
  desktopShell: { borderRadius: 28, borderWidth: 1, flexBasis: 'auto', flexGrow: 0, flexShrink: 0, overflow: 'hidden' },
  screen: { flex: 1 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 44 },
  backButton: { alignItems: 'flex-start', justifyContent: 'center', height: 44, width: 44 },
  backArrow: { fontSize: 36, fontWeight: '300', lineHeight: 40 },
  title: { fontSize: 19, fontWeight: '800' },
  content: { padding: spacing.xl, paddingBottom: 36 },
  section: { marginBottom: spacing.lg },
  dropdownButton: { alignItems: 'center', borderRadius: radii.md, borderWidth: 1, flexDirection: 'row', minHeight: 58, paddingHorizontal: spacing.md },
  dropdownCopy: { flex: 1 },
  sectionTitle: { fontSize: typeScale.body, fontWeight: '800' },
  selectedLabel: { fontSize: typeScale.bodySmall, marginTop: 3 },
  chevron: { fontSize: 17, fontWeight: '800', marginLeft: 8 },
  options: { borderRadius: radii.md, borderWidth: 1, overflow: 'hidden' },
  optionsScroll: { maxHeight: 240 },
  option: { borderBottomWidth: 1, paddingHorizontal: spacing.md, paddingVertical: 13 },
  optionText: { fontSize: 13, fontWeight: '600' },
  tagOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, padding: spacing.md },
  tagOption: { borderRadius: radii.pill, borderWidth: 1, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  tagOptionText: { fontSize: 11, fontWeight: '800' },
  applyButton: { alignItems: 'center', borderRadius: radii.md, marginTop: spacing.xs, paddingVertical: 13 },
  applyText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  resetButton: { alignItems: 'center', borderRadius: radii.md, borderWidth: 1, marginTop: spacing.sm, paddingVertical: 13 },
  resetText: { fontSize: 13, fontWeight: '800' },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
});
