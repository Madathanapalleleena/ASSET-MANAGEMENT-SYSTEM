import { View, FlatList, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native'
import { Text, FAB, Card, ActivityIndicator } from 'react-native-paper'
import { useRouter } from 'expo-router'
import { useQuery } from '@tanstack/react-query'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { supabase } from '../../../lib/supabase'
import { useAuthStore } from '../../../store/authStore'
import { Room } from '../../../types'
import { Colors, Spacing, BorderRadius } from '../../../constants/theme'

async function fetchRoomsWithCount(userId: string) {
  const { data, error } = await supabase
    .from('rooms')
    .select(`*, items(count)`)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as (Room & { items: [{ count: number }] })[]
}

function EmptyRooms() {
  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>🏠</Text>
      <Text variant="titleLarge" style={styles.emptyTitle}>No Rooms Yet</Text>
      <Text variant="bodyMedium" style={styles.emptySubtitle}>
        Tap the button below to add your first room
      </Text>
    </View>
  )
}

export default function DashboardScreen() {
  const router = useRouter()
  const { user } = useAuthStore()

  const { data: rooms, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['rooms', user?.id],
    queryFn: () => fetchRoomsWithCount(user!.id),
    enabled: !!user?.id,
  })

  const totalItems = rooms?.reduce((sum, r) => sum + (r.items?.[0]?.count ?? 0), 0) ?? 0

  const renderRoom = ({ item: room }: { item: Room & { items: [{ count: number }] } }) => (
    <TouchableOpacity
      onPress={() => router.push(`/(app)/rooms/${room.id}`)}
      activeOpacity={0.7}
    >
      <Card style={styles.card} mode="elevated">
        <Card.Content style={styles.cardContent}>
          <View style={[styles.iconBadge, { backgroundColor: room.color + '22' }]}>
            <Text style={styles.roomIcon}>{room.icon}</Text>
          </View>
          <View style={styles.cardText}>
            <Text variant="titleMedium" style={styles.roomName}>{room.name}</Text>
            <Text variant="bodySmall" style={styles.itemCount}>
              {room.items?.[0]?.count ?? 0} items
            </Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.textSecondary} />
        </Card.Content>
      </Card>
    </TouchableOpacity>
  )

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: Colors.primary }]}>
          <MaterialCommunityIcons name="door-open" size={24} color="#fff" />
          <Text variant="headlineMedium" style={styles.summaryNumber}>{rooms?.length ?? 0}</Text>
          <Text variant="bodySmall" style={styles.summaryLabel}>Rooms</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: Colors.secondary }]}>
          <MaterialCommunityIcons name="package-variant" size={24} color="#fff" />
          <Text variant="headlineMedium" style={styles.summaryNumber}>{totalItems}</Text>
          <Text variant="bodySmall" style={styles.summaryLabel}>Total Items</Text>
        </View>
      </View>

      <Text variant="titleMedium" style={styles.sectionTitle}>Your Rooms</Text>

      <FlatList
        data={rooms}
        renderItem={renderRoom}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, !rooms?.length && styles.listEmpty]}
        ListEmptyComponent={<EmptyRooms />}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.primary} />
        }
      />

      <FAB
        icon="plus"
        label="Add Room"
        style={styles.fab}
        onPress={() => router.push('/(app)/rooms/add')}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  summaryRow: { flexDirection: 'row', padding: Spacing.md, gap: Spacing.sm },
  summaryCard: {
    flex: 1, borderRadius: BorderRadius.md, padding: Spacing.md,
    alignItems: 'center', gap: Spacing.xs,
  },
  summaryNumber: { color: '#fff', fontWeight: 'bold' },
  summaryLabel: { color: 'rgba(255,255,255,0.8)' },
  sectionTitle: {
    paddingHorizontal: Spacing.md, marginBottom: Spacing.sm,
    fontWeight: '700', color: Colors.text,
  },
  list: { paddingHorizontal: Spacing.md, paddingBottom: 100 },
  listEmpty: { flexGrow: 1 },
  card: { marginBottom: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: Colors.surface },
  cardContent: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  iconBadge: {
    width: 48, height: 48, borderRadius: BorderRadius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  roomIcon: { fontSize: 24 },
  cardText: { flex: 1 },
  roomName: { fontWeight: '600', color: Colors.text },
  itemCount: { color: Colors.textSecondary, marginTop: 2 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  emptyEmoji: { fontSize: 64, marginBottom: Spacing.md },
  emptyTitle: { fontWeight: 'bold', color: Colors.text, textAlign: 'center' },
  emptySubtitle: { color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm },
  fab: { position: 'absolute', bottom: Spacing.xl, right: Spacing.md, backgroundColor: Colors.primary },
})
