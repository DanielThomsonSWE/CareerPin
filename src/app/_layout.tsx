import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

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
  const { mode } = useAppTheme();
  return (
    <>
      <StatusBar style={mode === 'light' ? 'dark' : 'light'} />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
