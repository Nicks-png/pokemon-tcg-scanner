import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useCollectionStore } from '../store/collection';
import { useWishlistStore } from '../store/wishlist';
import { Colors } from '../constants/theme';

export default function RootLayout() {
  const loadCollection = useCollectionStore(s => s.load);
  const loadWishlist = useWishlistStore(s => s.load);

  useEffect(() => {
    loadCollection();
    loadWishlist();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.surface },
          headerTintColor: '#FFFFFF',
          contentStyle: { backgroundColor: Colors.void },
          headerTitleStyle: { color: Colors.text },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="card/[id]"
          options={{
            title: 'Detalhes da Carta',
            headerBackTitle: 'Voltar',
          }}
        />
      </Stack>
    </>
  );
}
