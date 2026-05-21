// app/_layout.tsx
import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import '@/lib/firebase'; // inicializa o Firebase
import { onAuthStateChanged } from 'firebase/auth';
import { getAuth } from 'firebase/auth';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<null | object | undefined>(undefined);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (u) => setUser(u ?? null));
    return unsub;
  }, []);

  useEffect(() => {
    if (user === undefined) return; // ainda carregando

    const inTabs = segments[0] === '(tabs)';

    if (!user && inTabs) {
      router.replace('/login');
    } else if (user && !inTabs) {
      router.replace('/(tabs)');
    }
  }, [user, segments]);

  // Tela de splash enquanto verifica auth
  if (user === undefined) {
    return (
      <View style={{ flex: 1, backgroundColor: '#120024', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#c77dff" />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthGuard>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="login" />
          <Stack.Screen name="cadastro" />
          <Stack.Screen name="game/[id]" />
          <Stack.Screen name="modal" options={{ presentation: 'modal', headerShown: true, title: 'Configurações' }} />
        </Stack>
      </AuthGuard>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}