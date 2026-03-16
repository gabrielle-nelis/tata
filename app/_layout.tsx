import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { initDatabase } from '../src/db';
import { useAppStore } from '../src/hooks/useAppStore';

export default function RootLayout() {
  const [dbReady, setDbReady] = useState(false);
  const loadAll = useAppStore((s) => s.loadAll);

  useEffect(() => {
    (async () => {
      await initDatabase();
      await loadAll();
      setDbReady(true);
    })();
  }, [loadAll]);

  if (!dbReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0A0A0F',
  },
});
