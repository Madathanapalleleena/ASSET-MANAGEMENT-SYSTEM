import { useState } from 'react'
import { View, FlatList, StyleSheet, TouchableOpacity, Alert, RefreshControl } from 'react-native'
import { Text, FAB, Card, ActivityIndicator, Chip, Menu, IconButton } from 'react-native-paper'
import { useLocalSearchParams, useRouter, Stack } from 'expo-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { supabase } from '../../../lib/supabase'
import { Item, Room } from '../../../types'
import { Colors, Spacing, BorderRadius } from '../../../constants/theme'

async function fetchRoom(roomId: string) {
  const { data, error } = await supabase
    .from('rooms').select('*').eq('id', roomId).single()
  if (error) throw error
  return data as Room
}

async function fetchItems(roomId: string) {
  const { data, error } = await supabase
    .from('items')
    .select('*, category:item_categories(name)')
    .eq('room_id', roomId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Item[]
}

const conditionColors = {
  good: Colors.success,
  needs_repair: Colors.warning,
  damaged: Colors.error,
}

const conditionLabels = {
  good: 'Good',
  needs_repair: 'Needs Repair',
  damaged: 'Damaged',
}

export default function RoomDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [menuVisible, setMenuVisible] = useState(false)

  const { data: room } = useQuery({
    queryKey: ['room', id],
    queryFn: () => fetchRoom(id),
    enabled: !!id,
  })

  const { data: items, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['items', id],
    queryFn: () => fetchItems(id),
    enabled: !!id,
  })

  const handleDelete = () => {
    Alert.alert(
      'Delete Room',
      `Delete "${room?.name}" and all its items? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await supabase.from('rooms').delete().eq('id', id)
            queryClient.invalidateQueries({ queryKey: ['rooms'] })
            router.back()
          },
        },
      ]
    )
  }

  const renderItem = ({ item }: { item: Item }) => (
    <TouchableOpacity onPress={() => router.push(`/(app)/items/${item.id}`)} activeOpacity={0.7}>
      <Card style={styles.card} mode="elevated">
        <Card.Content style={styles.cardContent}>
          <View style={styles.cardLeft}>
            <Text variant="titleSmall" style={styles.itemName}>{item.name}</Text>
            <Text variant="bodySmall" style={styles.assetCode}>{item.asset_code}</Text>
            {item.category && (
              <Chip compact style={styles.chip} textStyle={styles.chipText}>
                {(item.category as any).name}
              </Chip>
            )}
          </View>
          <View style={styles.cardRight}>
            <View style={[styles.conditionDot, { backgroundColor: conditionColors[item.condition] }]} />
            <Text variant="labelSmall" style={{ color: conditionColors[item.condition] }}>
              {conditionLabels[item.condition]}
            </Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.textSecondary} />
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  )

  if (isLoading) {
    return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={Colors.primary} /></View>
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: room?.name ?? 'Room',
          headerRight: () => (
            <Menu
              visible={menuVisible}
              onDismiss={() => setMenuVisible(false)}
              anchor={
                <IconButton icon="dots-vertical" onPress={() => setMenuVisible(true)} iconColor="#fff" />
              }
            >
              <Menu.Item
                leadingIcon="pencil-outline"
                onPress={() => { setMenuVisible(false); router.push(`/(app)/rooms/edit/${id}`) }}
                title="Edit Room"
              />
              <Menu.Item
                leadingIcon="trash-can-outline"
                onPress={() => { setMenuVisible(false); handleDelete() }}
                title="Delete Room"
                titleStyle={{ color: Colors.error }}
              />
            </Menu>
          ),
        }}
      />

      <View style={[styles.roomHeader, { backgroundColor: (room?.color ?? Colors.primary) + '15' }]}>
        <Text style={styles.roomIcon}>{room?.icon ?? '🏠'}</Text>
        <View>
          <Text variant="headlineSmall" style={styles.roomName}>{room?.name}</Text>
          <Text variant="bodyMedium" style={styles.itemCountText}>
            {items?.length ?? 0} {items?.length === 1 ? 'item' : 'items'}
          </Text>
        </View>
      </View>

      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, !items?.length && styles.listEmpty]}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📦</Text>
            <Text variant="titleMedium" style={styles.emptyTitle}>No Items Yet</Text>
            <Text variant="bodyMedium" style={styles.emptySubtitle}>
              Tap the button below to add your first item
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.primary} />
        }
      />

      <FAB
        icon="plus"
        label="Add Item"
        style={styles.fab}
        onPress={() => router.push({ pathname: '/(app)/items/add', params: { roomId: id } })}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  roomHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.lg },
  roomIcon: { fontSize: 40 },
  roomName: { fontWeight: 'bold', color: Colors.text },
  itemCountText: { color: Colors.textSecondary, marginTop: 2 },
  list: { padding: Spacing.md, paddingBottom: 100 },
  listEmpty: { flexGrow: 1 },
  card: { marginBottom: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: Colors.surface },
  cardContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardLeft: { flex: 1, gap: 4 },
  cardRight: { alignItems: 'center', gap: 4, minWidth: 80 },
  itemName: { fontWeight: '600', color: Colors.text },
  assetCode: { color: Colors.textSecondary },
  chip: { alignSelf: 'flex-start', height: 24, backgroundColor: Colors.primary + '15' },
  chipText: { fontSize: 10, color: Colors.primary },
  conditionDot: { width: 8, height: 8, borderRadius: 4 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  emptyEmoji: { fontSize: 56, marginBottom: Spacing.md },
  emptyTitle: { fontWeight: 'bold', color: Colors.text, textAlign: 'center' },
  emptySubtitle: { color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm },
  fab: { position: 'absolute', bottom: Spacing.xl, right: Spacing.md, backgroundColor: Colors.primary },
})
