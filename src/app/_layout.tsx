import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Platform, View } from 'react-native';
import { Redirect, Stack, useSegments } from 'expo-router';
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
  const segments = useSegments();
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

  if (!authReady) {
    return <View style={{ alignItems: 'center', backgroundColor: colors.background, flex: 1, justifyContent: 'center' }}><ActivityIndicator color={colors.accent} /></View>;
  }

  const isAuthRoute = segments[0] === 'login' || segments[0] === 'signup';
  if (!hasSession && !isAuthRoute) return <Redirect href="/login" />;
  if (hasSession && isAuthRoute) return <Redirect href="/" />;

  return (
    <>
      <StatusBar style={mode === 'light' ? 'dark' : 'light'} />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
