import { useCallback, useEffect, useMemo, useState } from 'react';
import * as Location from 'expo-location';
import {
  Animated,
  FlatList,
  Keyboard,
  Pressable,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CampusMap from '../components/CampusMap';
import { EventCard } from '../components/EventCard';
import { EventDetails } from '../components/EventDetails';
import { getEvents } from '../services/eventService';
import { trackFeatureEngagement } from '../services/analyticsService';
import { hasEventOrganizerAccess } from '../services/userRoleService';
import { getRoute, RouteSummary, TravelMode } from '../services/routingService';
import { Event, hasValidCoordinates } from '../types/event';
import { radii, spacing } from '../utils/design';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { TIME_WINDOWS, type TimeWindow } from '../utils/eventFilters';
import { useAppTheme, type ThemeColors } from '../utils/theme';
import { useViewportLayout } from '../utils/useViewportLayout';

type ViewMode = 'map' | 'list';

export default function HomeScreen() {
  const { colors, mode } = useAppTheme();
  const params = useLocalSearchParams<{ industry?: string; major?: string; time?: string; tags?: string; view?: string }>();
  const paramValue = (value?: string | string[]) => typeof value === 'string' ? value : '';
  const selectedIndustry = paramValue(params.industry);
  const selectedMajor = paramValue(params.major);
  const timeWindow = (paramValue(params.time) as TimeWindow) || '';
  const selectedTags = paramValue(params.tags).split('|').filter(Boolean);
  const { height, width, onLayout } = useViewportLayout();
  const isDesktopWeb = Platform.OS === 'web' && width > 600;
  const desktopHeight = height > 0 ? Math.min(height - 48, 876) : 876;
  const [events, setEvents] = useState<Event[]>([]);
  const [currentTime] = useState(() => Date.now());
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [searchText, setSearchText] = useState('');
  const [searchActive, setSearchActive] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>(params.view === 'list' ? 'list' : 'map');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [route, setRoute] = useState<RouteSummary | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [showUserLocation, setShowUserLocation] = useState(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [navigationActive, setNavigationActive] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useFocusEffect(useCallback(() => {
    let isMounted = true;
    void hasEventOrganizerAccess().then((result) => {
      if (isMounted) setIsAdmin(result);
    });
    return () => { isMounted = false; };
  }, []));

  const stopNavigation = useCallback(() => {
    setNavigationActive(false);
    setRoute(null);
    setRouteError(null);
  }, []);

  useFocusEffect(useCallback(() => {
    let isMounted = true;

    getEvents()
      .then((loadedEvents) => {
        if (isMounted) {
          setEvents(loadedEvents);
          setLoadError(null);
        }
      })
      .catch(() => {
        if (isMounted) {
          setLoadError('We could not load campus events. Try again.');
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []));

  const visibleEvents = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    const isPastYear = timeWindow === 'pastYear';
    const cutoff = timeWindow && !isPastYear ? currentTime + TIME_WINDOWS[timeWindow] : Infinity;
    const floor = isPastYear ? currentTime - TIME_WINDOWS.pastYear : currentTime;

    return events
      .filter((event) => {
        const start = new Date(event.startTime).getTime();
        const end = new Date(event.endTime).getTime();
        return isPastYear ? end >= floor && start <= currentTime : end >= currentTime && start <= cutoff;
      })
      .filter((event) => !query || event.company.toLowerCase().includes(query))
      .filter((event) => !selectedIndustry || event.industries?.includes(selectedIndustry))
      .filter((event) => !selectedMajor || event.majors?.includes(selectedMajor))
      .filter((event) => !selectedTags.length || selectedTags.some((tag) => event.tags?.includes(tag)))
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [currentTime, events, searchText, selectedIndustry, selectedMajor, selectedTags, timeWindow]);

  const activeFilterCount = [selectedIndustry, selectedMajor, timeWindow, selectedTags.length ? 'tags' : ''].filter(Boolean).length;

  const mappableEvents = useMemo(
    () => visibleEvents.filter(hasValidCoordinates),
    [visibleEvents],
  );

  const focusEvent = useCallback((event: Event) => {
    setSelectedEvent(event);
    setRoute(null);
    setRouteError(null);
    setNavigationActive(false);
    setViewMode('map');
    Keyboard.dismiss();
  }, []);

  const dismissEvent = useCallback(() => {
    setSelectedEvent(null);
    stopNavigation();
  }, [stopNavigation]);

  const calculateEta = useCallback(async (travelMode: TravelMode) => {
    if (!selectedEvent || !hasValidCoordinates(selectedEvent)) return;

    void trackFeatureEngagement('route_requested', { screen: 'event_details', eventId: selectedEvent.id, travelMode });
    setRouteLoading(true);
    setRouteError(null);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        throw new Error('Location permission is needed to calculate ETA.');
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const currentLocation = { latitude: position.coords.latitude, longitude: position.coords.longitude };
      setUserLocation(currentLocation);
      setShowUserLocation(true);
      setRoute(await getRoute(
        currentLocation,
        { latitude: selectedEvent.latitude, longitude: selectedEvent.longitude },
        travelMode,
      ));
    } catch (error) {
      setRouteError(error instanceof Error ? error.message : 'Unable to calculate ETA.');
    } finally {
      setRouteLoading(false);
    }
  }, [selectedEvent]);

  useEffect(() => {
    if (!navigationActive) return;
    let subscription: Location.LocationSubscription | null = null;
    Location.watchPositionAsync(
      { accuracy: Location.Accuracy.Balanced, distanceInterval: 5 },
      (position) => setUserLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
    ).then((nextSubscription) => { subscription = nextSubscription; }).catch(() => undefined);
    return () => subscription?.remove();
  }, [navigationActive]);

  const searchBar = (
    <View style={styles.searchRow}>
      <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
        {searchActive ? (
          <Pressable accessibilityLabel="Exit search" onPress={() => { Keyboard.dismiss(); setSearchActive(false); }} style={({ pressed }) => [styles.searchBackButton, pressed && styles.pressed]}>
            <Text style={[styles.searchBackArrow, { color: colors.text }]}>‹</Text>
          </Pressable>
        ) : <Text style={[styles.searchIcon, { color: colors.textSecondary }]}>⌕</Text>}
        <TextInput
          accessibilityLabel="Search by company"
          autoCapitalize="none"
          onChangeText={setSearchText}
          onFocus={() => setSearchActive(true)}
          onBlur={() => setSearchActive(false)}
          onSubmitEditing={() => { void trackFeatureEngagement('search_submitted', { screen: viewMode, queryLength: searchText.trim().length }); Keyboard.dismiss(); }}
          placeholder="Search companies"
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          style={[styles.searchInput, { color: colors.text }]}
          value={searchText}
        />
        {searchText ? (
          <Pressable onPress={() => setSearchText('')} style={({ pressed }) => pressed && styles.pressed}>
            <Text style={[styles.clearSearch, { color: colors.textMuted }]}>×</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={styles.searchActions}>
        <Pressable
          accessibilityLabel="Open account and settings"
          accessibilityRole="button"
          onPress={() => { void trackFeatureEngagement('settings_opened', { screen: viewMode }); router.push('/settings'); }}
          style={({ pressed }) => [styles.accountButton, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}
        >
          <Text style={[styles.accountGear, { color: colors.text }]}>⚙︎</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Open filters"
          accessibilityRole="button"
          onPress={() => { void trackFeatureEngagement('filters_opened', { screen: viewMode }); router.push({ pathname: '/filters', params: { industry: selectedIndustry, major: selectedMajor, time: timeWindow, tags: selectedTags.join('|'), view: viewMode } }); }}
          style={({ pressed }) => [styles.filterAction, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}
        >
          <View accessibilityLabel="Filter sliders" style={styles.filterIcon}>
            <View style={styles.sliderRow}><View style={[styles.sliderLine, { backgroundColor: colors.text }]} /><View style={[styles.sliderKnob, { backgroundColor: colors.surface, borderColor: colors.text, left: 4 }]} /></View>
            <View style={styles.sliderRow}><View style={[styles.sliderLine, { backgroundColor: colors.text }]} /><View style={[styles.sliderKnob, { backgroundColor: colors.surface, borderColor: colors.text, left: 12 }]} /></View>
            <View style={styles.sliderRow}><View style={[styles.sliderLine, { backgroundColor: colors.text }]} /><View style={[styles.sliderKnob, { backgroundColor: colors.surface, borderColor: colors.text, left: 8 }]} /></View>
          </View>
          {activeFilterCount ? <View style={[styles.filterCountBadge, { backgroundColor: colors.accent }]}><Text style={styles.filterCountText}>{activeFilterCount}</Text></View> : null}
        </Pressable>
      </View>
    </View>
  );

  if (isLoading) {
    return <LoadingState colors={colors} />;
  }

  if (loadError) {
    return (
      <SafeAreaView edges={[]} style={[styles.centerState, { backgroundColor: colors.background }]}> 
        <Text style={[styles.stateIcon, { backgroundColor: colors.dangerSoft, color: mode === 'light' ? '#D65E45' : '#FF9E88' }]}>!</Text>
        <Text style={[styles.stateTitle, { color: colors.text }]}>Something went wrong</Text>
        <Text style={[styles.stateBody, { color: colors.textMuted }]}>{loadError}</Text>
      </SafeAreaView>
    );
  }

  return (
    <View onLayout={onLayout} style={[styles.webRoot, { backgroundColor: isDesktopWeb ? colors.surfaceMuted : colors.background }, isDesktopWeb && styles.desktopRoot]}>
    <View style={[styles.shell, isDesktopWeb && styles.desktopShell, isDesktopWeb && { borderColor: mode === 'dark' ? '#3A5146' : '#D5E0D8', height: desktopHeight, width: 400 }]}> 
    <SafeAreaView edges={[]} style={[styles.screen, { backgroundColor: colors.background }]}> 
      <View style={styles.content}>
        {viewMode === 'map' ? (
          <View style={styles.mapContainer}>
            <View style={styles.floatingSearch}>{searchBar}</View>
            <CampusMap
              events={mappableEvents}
              onSelect={focusEvent}
              routeCoordinates={route?.coordinates ?? []}
              selectedEvent={selectedEvent}
              showUserLocation={showUserLocation}
              userLocation={userLocation}
              followUser={navigationActive}
              onStopNavigation={stopNavigation}
            />
            <View style={[styles.mapBadge, { backgroundColor: colors.surface }]}> 
              <View style={styles.liveDot} />
              <Text style={[styles.mapBadgeText, { color: colors.textSecondary }]}>{mappableEvents.length} campus {mappableEvents.length === 1 ? 'pin' : 'pins'}</Text>
            </View>
            {visibleEvents.length === 0 ? (
              <EmptyState colors={colors} compact searchText={searchText} />
            ) : selectedEvent && !navigationActive ? (
              <View style={styles.detailsOverlay}>
                <EventDetails
                  key={selectedEvent.id}
                  event={selectedEvent}
                  onDismiss={dismissEvent}
                  onGetEta={calculateEta}
                  onToggleNavigation={() => setNavigationActive((active) => !active)}
                  navigationActive={navigationActive}
                  route={route}
                  routeError={routeError}
                  routeLoading={routeLoading}
                />
              </View>
            ) : (
              <View style={[styles.mapHint, { backgroundColor: colors.text }]}> 
                <Text style={[styles.mapHintText, { color: colors.background }]}>Tap a pin to explore an event</Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.listView}>
            <View style={styles.listSearch}>{searchBar}</View>
            <FlatList
              contentContainerStyle={visibleEvents.length === 0 ? styles.emptyList : styles.listContent}
              data={visibleEvents}
              keyboardShouldPersistTaps="handled"
              keyExtractor={(event) => event.id}
              ListHeaderComponent={<View style={styles.resultsHeader}><Text style={[styles.resultsCount, { color: colors.textMuted }]}>{visibleEvents.length} {visibleEvents.length === 1 ? 'event' : 'events'}</Text></View>}
              ListEmptyComponent={<EmptyState colors={colors} searchText={searchText} />}
              renderItem={({ item }) => <EventCard event={item} onPress={focusEvent} />}
              showsVerticalScrollIndicator={false}
            />
          </View>
        )}
      </View>
      <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.divider }]}> 
        <Pressable onPress={() => { void trackFeatureEngagement('map_tab_selected', { screen: 'map' }); setViewMode('map'); }} style={({ pressed }) => [styles.bottomTab, viewMode === 'map' && { backgroundColor: colors.accentSoft }, pressed && styles.pressed]}>
          <Text style={[styles.bottomTabIcon, { color: viewMode === 'map' ? colors.accent : colors.textMuted }]}>⌖</Text>
          <Text style={[styles.bottomTabText, { color: viewMode === 'map' ? colors.accent : colors.textMuted }]}>Map</Text>
        </Pressable>
        <Pressable onPress={() => { void trackFeatureEngagement('events_tab_selected', { screen: 'events' }); setViewMode('list'); }} style={({ pressed }) => [styles.bottomTab, viewMode === 'list' && { backgroundColor: colors.accentSoft }, pressed && styles.pressed]}>
          <Text style={[styles.bottomTabIcon, { color: viewMode === 'list' ? colors.accent : colors.textMuted }]}>≡</Text>
          <Text style={[styles.bottomTabText, { color: viewMode === 'list' ? colors.accent : colors.textMuted }]}>Events <Text style={styles.bottomTabCount}>{visibleEvents.length}</Text></Text>
        </Pressable>
        {isAdmin ? <Pressable
          accessibilityLabel="Contribute an event"
          accessibilityRole="button"
          onPress={() => { void trackFeatureEngagement('contribute_tab_selected', { screen: 'contribute' }); router.push('/contribute'); }}
          style={({ pressed }) => [styles.bottomTab, pressed && styles.pressed]}
        >
          <Text style={[styles.bottomTabIcon, { color: colors.textMuted }]}>＋</Text>
          <Text style={[styles.bottomTabText, { color: colors.textMuted }]}>Contribute</Text>
        </Pressable> : null}
      </View>
    </SafeAreaView>
    </View>
    </View>
  );
}

function EmptyState({ colors, compact = false, searchText }: { colors: ThemeColors; compact?: boolean; searchText: string }) {
  return (
    <View style={[styles.emptyState, compact && styles.emptyStateCompact, compact && { backgroundColor: colors.background }]}>
      <Text style={[styles.emptyIcon, { color: colors.textMuted }]}>⌖</Text>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>No events found</Text>
      <Text style={[styles.emptyBody, { color: colors.textMuted }]}>
        {searchText ? 'Try another company name or clear your search.' : 'Try widening your filters to see more events.'}
      </Text>
    </View>
  );
}

function LoadingState({ colors }: { colors: ThemeColors }) {
  const [pulse] = useState(() => new Animated.Value(0.45));

  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { duration: 850, toValue: 0.9, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(pulse, { duration: 850, toValue: 0.45, useNativeDriver: Platform.OS !== 'web' }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [pulse]);

  return (
    <SafeAreaView edges={[]} style={[styles.loadingState, { backgroundColor: colors.background }]}> 
      <View style={styles.loadingHeader}>
        <Animated.View style={[styles.skeletonEyebrow, { backgroundColor: colors.surfaceMuted, opacity: pulse }]} />
        <Animated.View style={[styles.skeletonLogo, { backgroundColor: colors.surfaceMuted, opacity: pulse }]} />
      </View>
      <Animated.View style={[styles.skeletonSearch, { backgroundColor: colors.surfaceMuted, opacity: pulse }]} />
      <View style={[styles.skeletonMap, { backgroundColor: colors.surfaceMuted }]}>
        <Animated.View style={[styles.skeletonMapLine, { backgroundColor: colors.surface, opacity: pulse }]} />
        <Animated.View style={[styles.skeletonMapLineShort, { backgroundColor: colors.surface, opacity: pulse }]} />
      </View>
      <Text style={[styles.stateBody, { color: colors.textMuted }]}>Loading campus events…</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  webRoot: {
    flex: 1,
  },
  desktopRoot: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  shell: {
    flex: 1,
    width: '100%',
  },
  desktopShell: {
    alignSelf: 'center',
    borderColor: '#D5E0D8',
    borderRadius: 28,
    borderWidth: 1,
    elevation: 10,
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
    overflow: 'hidden',
    shadowColor: '#18352A',
    shadowOpacity: 0.18,
    shadowRadius: 22,
  },
  screen: {
    backgroundColor: '#F7FAF8',
    flex: 1,
  },
  accountButton: { alignItems: 'center', borderRadius: radii.pill, borderWidth: 1, height: 50, justifyContent: 'center', overflow: 'hidden', width: 50 },
  accountGear: { fontSize: 36, lineHeight: 40 },
  searchActions: { alignItems: 'center', gap: spacing.sm },
  filterAction: { alignItems: 'center', borderRadius: radii.pill, borderWidth: 1, height: 50, justifyContent: 'center', position: 'relative', width: 50 },
  searchRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingTop: 0,
  },
  floatingSearch: { left: 0, position: 'absolute', right: 0, top: 52, zIndex: 5 },
  listSearch: { paddingBottom: spacing.sm, paddingTop: 52 },
  listView: { flex: 1 },
  bottomBar: { alignItems: 'center', borderTopWidth: 1, flexDirection: 'row', gap: spacing.sm, minHeight: 96, paddingBottom: spacing.xl, paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  bottomTab: { alignItems: 'center', borderRadius: radii.md, flex: 1, justifyContent: 'center', minHeight: 54 },
  bottomTabIcon: { fontSize: 25, fontWeight: '800', lineHeight: 28 },
  bottomTabText: { fontSize: 11, fontWeight: '800', marginTop: spacing.xs },
  bottomTabCount: { fontSize: 10, fontWeight: '700' },
  filterIcon: { alignItems: 'center', gap: 3, height: 22, justifyContent: 'center', width: 22 },
  sliderRow: { height: 5, justifyContent: 'center', position: 'relative', width: 22 },
  sliderLine: { borderRadius: 2, height: 2, position: 'absolute', width: 22 },
  sliderKnob: { borderRadius: 6, borderWidth: 2, height: 10, position: 'absolute', width: 10 },
  filterCountBadge: { alignItems: 'center', borderRadius: radii.sm, height: 16, justifyContent: 'center', minWidth: 16, position: 'absolute', right: -4, top: -5 },
  filterCountText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  searchBox: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: '#E1E9E3',
    borderRadius: radii.lg,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    height: 50,
    elevation: 6,
    paddingHorizontal: spacing.md,
    shadowColor: '#101828',
    shadowOpacity: 0.16,
    shadowRadius: 12,
  },
  searchIcon: {
    color: '#557166',
    fontSize: 24,
    marginRight: 8,
    marginTop: -3,
  },
  searchBackButton: { alignItems: 'center', height: 32, justifyContent: 'center', marginRight: spacing.xs, width: 28 },
  searchBackArrow: { fontSize: 31, fontWeight: '300', lineHeight: 32 },
  searchInput: {
    color: '#18352A',
    flex: 1,
    fontSize: 14,
    height: '100%',
  },
  clearSearch: {
    color: '#809188',
    fontSize: 22,
    paddingLeft: 8,
  },
  content: {
    flex: 1,
  },
  mapContainer: {
    flex: 1,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
  mapBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: radii.pill,
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    position: 'absolute',
    left: spacing.xl,
    top: 112,
  },
  liveDot: {
    backgroundColor: '#E76F51',
    borderRadius: 4,
    height: 8,
    marginRight: 7,
    width: 8,
  },
  mapBadgeText: {
    color: '#3E5549',
    fontSize: 12,
    fontWeight: '800',
  },
  mapHint: {
    alignSelf: 'center',
    backgroundColor: 'rgba(24, 53, 42, 0.9)',
    borderRadius: radii.pill,
    bottom: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    position: 'absolute',
  },
  mapHintText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  detailsOverlay: {
    bottom: 12,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  resultsHeader: { paddingBottom: spacing.xs },
  resultsCount: { fontSize: 12, fontWeight: '800' },
  emptyList: {
    flexGrow: 1,
    paddingHorizontal: 32,
  },
  centerState: {
    alignItems: 'center',
    backgroundColor: '#F7FAF8',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  loadingState: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.xxl },
  loadingHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  skeletonEyebrow: { borderRadius: radii.sm, height: 12, width: 120 },
  skeletonLogo: { borderRadius: radii.md, height: 38, width: 38 },
  skeletonSearch: { borderRadius: radii.lg, height: 50, marginTop: spacing.xl, width: '100%' },
  skeletonMap: { backgroundColor: '#DDE5E9', borderRadius: radii.xl, flex: 1, marginTop: spacing.xl, overflow: 'hidden' },
  skeletonMapLine: { borderRadius: radii.sm, height: 10, marginLeft: '18%', marginTop: '35%', width: '50%' },
  skeletonMapLineShort: { borderRadius: radii.sm, height: 10, marginLeft: '35%', marginTop: spacing.lg, width: '32%' },
  stateIcon: {
    alignItems: 'center',
    backgroundColor: '#FCEDE8',
    borderRadius: 24,
    color: '#D65E45',
    fontSize: 22,
    fontWeight: '800',
    height: 48,
    lineHeight: 48,
    marginBottom: 16,
    textAlign: 'center',
    width: 48,
  },
  stateTitle: {
    color: '#18352A',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 16,
    textAlign: 'center',
  },
  stateBody: {
    color: '#75847B',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 72,
  },
  emptyStateCompact: {
    backgroundColor: 'rgba(247, 250, 248, 0.95)',
    borderRadius: 22,
    bottom: 24,
    left: 24,
    paddingHorizontal: 24,
    paddingVertical: 28,
    position: 'absolute',
    right: 24,
  },
  emptyIcon: {
    color: '#A7B7AD',
    fontSize: 34,
  },
  emptyTitle: {
    color: '#2B4236',
    fontSize: 17,
    fontWeight: '800',
    marginTop: 10,
  },
  emptyBody: {
    color: '#809188',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
    textAlign: 'center',
  },
});
