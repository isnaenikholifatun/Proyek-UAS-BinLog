import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        // Tanpa bar hijau di atas untuk semua menu
        headerShown: false,
        // Jarak aman dari status bar untuk semua menu (cukup diatur di sini).
        // Ganti backgroundColor kalau warna latar layarmu beda.
        sceneStyle: { paddingTop: insets.top, backgroundColor: '#F1F6F3' },
        tabBarActiveTintColor: '#16834A',
        tabBarInactiveTintColor: '#94A3B8',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Hari Ini',
          tabBarLabel: 'Hari Ini',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" size={size} color={String(color)} />
          ),
        }}
      />

      <Tabs.Screen
        name="rumah"
        options={{
          title: 'Data Rumah',
          tabBarLabel: 'Rumah',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={String(color)} />
          ),
        }}
      />

      <Tabs.Screen
        name="rekap"
        options={{
          title: 'Rekap Iuran',
          tabBarLabel: 'Rekap',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="wallet-outline" size={size} color={String(color)} />
          ),
        }}
      />

      <Tabs.Screen
        name="pengaturan"
        options={{
          title: 'Pengaturan',
          tabBarLabel: 'Pengaturan',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={String(color)} />
          ),
        }}
      />
    </Tabs>
  );
}