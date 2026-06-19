import { Stack } from 'expo-router'
import { Colors } from '../../constants/theme'

export default function AppLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="rooms/add" options={{ title: 'Add Room', presentation: 'modal' }} />
      <Stack.Screen name="rooms/[id]" options={{ title: 'Room Details' }} />
      <Stack.Screen name="items/add" options={{ title: 'Add Item', presentation: 'modal' }} />
      <Stack.Screen name="items/[id]" options={{ title: 'Item Details' }} />
      <Stack.Screen name="items/qr/[id]" options={{ title: 'QR Code', presentation: 'modal' }} />
    </Stack>
  )
}
