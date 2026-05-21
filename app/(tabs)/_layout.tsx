import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Tabs } from 'expo-router';
import React from 'react';
import 'react-native-reanimated';
import { SafeAreaView } from "react-native-safe-area-context";

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#120024' }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#c77dff',
          tabBarInactiveTintColor: '#9d4edd',
          tabBarButton: HapticTab,
          tabBarStyle: {
            height: 65,
            paddingBottom: 10,
            paddingTop: 8,
            backgroundColor: '#1e0040',
            borderTopWidth: 1,
            borderTopColor: '#3c096c',
            elevation: 0,
            shadowOpacity: 0,
            display:'none',
          }
        }}
      >
        {/* PRIMEIRA TAB: Deixou de ser "Home" e passou a ser "Explorar" */}
        <Tabs.Screen
          name="index"
          options={{
            title: 'Explorar', // Alterado aqui
            tabBarIcon: ({ color }) => (
              <IconSymbol
                size={24}
                name="magnifyingglass" // Ícone de lupa (ou use "gamecontroller.fill")
                color={color}
              />
            ),
          }}
        />

        {/* SEGUNDA TAB: Explore (ou outra de sua preferência) */}
        <Tabs.Screen
          name="explore"
          options={{
            title: 'Novidades', // Sugestão para não repetir o nome da primeira
            tabBarIcon: ({ color }) => (
              <IconSymbol
                size={24}
                name="paperplane.fill"
                color={color}
              />
            ),
          }}
        />

      </Tabs>
    </SafeAreaView>
  );
}