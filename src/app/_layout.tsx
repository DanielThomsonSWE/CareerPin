import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Platform, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { supabase } from '../services/supabase';
import { ThemeProvider, useAppTheme } from '../utils/theme';
import { ExperimentProvider } from '../utils/experiments';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <ExperimentProvider>
        <RootContent />
      </ExperimentProvider>
    </ThemeProvider>
  );
}

function RootContent() {
  const { colors, mode } = useAppTheme();
  const [authReady, setAuthReady] = useState(!supabase);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    let active = true;
    const { data: { subscription: authSubscription } } = client.auth.onAuthStateChange((_event, session) => {
      setHasSession(Boolean(session));
      setAuthReady(true);
    });
    void client.auth.getSession().then(({ data }) => {
      if (!active) return;
      setHasSession(Boolean(data.session));
      setAuthReady(true);
    }).catch(() => {
      if (!active) return;
      setHasSession(false);
      setAuthReady(true);
    });

    const appStateSubscription = Platform.OS === 'web' ? null : AppState.addEventListener('change', (state) => {
      if (state === 'active') client.auth.startAutoRefresh();
      else client.auth.stopAutoRefresh();
    });
    if (Platform.OS !== 'web' && AppState.currentState === 'active') client.auth.startAutoRefresh();

    return () => {
      active = false;
      authSubscription.unsubscribe();
      appStateSubscription?.remove();
    };
  }, []);

  return (
    <>
      <StatusBar style={mode === 'light' ? 'dark' : 'light'} />
      <View style={styles.root}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={authReady && hasSession}>
            <Stack.Screen name="index" />
            <Stack.Screen name="add-event" />
            <Stack.Screen name="contribute" />
            <Stack.Screen name="filters" />
            <Stack.Screen name="settings" />
          </Stack.Protected>
          <Stack.Protected guard={!authReady || !hasSession}>
            <Stack.Screen name="login" />
            <Stack.Screen name="signup" />
          </Stack.Protected>
        </Stack>
        {!authReady ? <View style={[styles.loadingCover, { backgroundColor: colors.background }]}><ActivityIndicator color={colors.accent} /></View> : null}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loadingCover: { alignItems: 'center', bottom: 0, justifyContent: 'center', left: 0, position: 'absolute', right: 0, top: 0 },
});
