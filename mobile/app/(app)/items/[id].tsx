import { useState } from 'react'
import { View, ScrollView, StyleSheet, Image, Alert, TouchableOpacity } from 'react-native'
import { Text, ActivityIndicator, Chip, Menu, IconButton, Divider } from 'react-native-paper'
import { useLocalSearchParams, useRouter, Stack } from 'expo-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { supabase } from '../../../lib/supabase'
import { Item } from '../../../types'
import { Colors, Spacing, BorderRadius } from '../../../constants/theme'

const conditionMeta = {
  good: { label: 'Good', color: Colors.success, icon: 'check-circle' },
  needs_repair: { label: 'Needs Repair', color: Colors.warning, icon: 'wrench' },
  damaged: { label: 'Damaged', color: Colors.error, icon: 'alert-circle' },
}

async function fetchItem(id: string) {
  const { data, error } = await supabase
    .from('items')
    .select('*, category:item_categories(name), room:rooms(name, icon, color)')
    .eq('id', id)
    .single()
  if (error) throw error
  return data as Item
}

interface InfoRowProps {
  icon: string
  label: string
  value: string | null | undefined
}
function InfoRow({ icon, label, value }: InfoRowProps) {
  if (!value) return null
  return (
    <View style={styles.infoRow}>
      <MaterialCommunityIcons name={icon as any} size={18} color={Colors.textSecondary} style={styles.infoIcon} />
      <View style={styles.infoText}>
        <Text variant="labelSmall" style={styles.infoLabel}>{label}</Text>
        <Text variant="bodyMedium" style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  )
}

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [menuVisible, setMenuVisible] = useState(false)

  const { data: item, isLoading } = useQuery({
    queryKey: ['item', id],
    queryFn: () => fetchItem(id),
    enabled: !!id,
  })

  const handleDelete = () => {
    Alert.alert(
      'Delete Item',
      `Delete "${item?.name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await supabase.from('items').delete().eq('id', id)
            queryClient.invalidateQueries({ queryKey: ['items'] })
            router.back()
          },
        },
      ]
    )
  }

  if (isLoading) {
    return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={Colors.primary} /></View>
  }

  if (!item) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ color: Colors.textSecondary }}>Item not found.</Text>
      </View>
    )
  }

  const cond = conditionMeta[item.condition]
  const room = item.room as any
  const category = item.category as any

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen
        options={{
          title: item.name,
          headerRight: () => (
            <Menu
              visible={menuVisible}
              onDismiss={() => setMenuVisible(false)}
              anchor={<IconButton icon="dots-vertical" onPress={() => setMenuVisible(true)} iconColor="#fff" />}
            >
              <Menu.Item
                leadingIcon="qrcode"
                title="View QR Code"
                onPress={() => { setMenuVisible(false); router.push(`/(app)/items/qr/${id}`) }}
              />
              <Menu.Item
                leadingIcon="pencil-outline"
                title="Edit Item"
                onPress={() => { setMenuVisible(false); router.push(`/(app)/items/edit/${id}`) }}
              />
              <Divider />
              <Menu.Item
                leadingIcon="trash-can-outline"
                title="Delete Item"
                titleStyle={{ color: Colors.error }}
                onPress={() => { setMenuVisible(false); handleDelete() }}
              />
            </Menu>
          ),
        }}
      />

      {/* Photo */}
      {item.photo_url ? (
        <Image source={{ uri: item.photo_url }} style={styles.photo} />
      ) : (
        <View style={styles.photoPlaceholder}>
          <MaterialCommunityIcons name="package-variant-closed" size={56} color={Colors.textSecondary} />
        </View>
      )}

      {/* Header card */}
      <View style={styles.headerCard}>
        <View style={styles.headerTop}>
          <View style={styles.headerTitles}>
            <Text variant="headlineSmall" style={styles.itemName}>{item.name}</Text>
            <Text variant="bodySmall" style={styles.assetCode}>{item.asset_code}</Text>
          </View>
          <TouchableOpacity
            style={[styles.conditionBadge, { backgroundColor: cond.color + '18', borderColor: cond.color }]}
            onPress={() => {}}
          >
            <MaterialCommunityIcons name={cond.icon as any} size={14} color={cond.color} />
            <Text variant="labelSmall" style={{ color: cond.color, marginLeft: 4 }}>{cond.label}</Text>
          </TouchableOpacity>
        </View>

        {(room || category) && (
          <View style={styles.chipRow}>
            {room && (
              <Chip
                icon={() => <Text style={{ fontSize: 14 }}>{room.icon ?? '🏠'}</Text>}
                style={[styles.chip, { backgroundColor: (room.color ?? Colors.primary) + '15' }]}
                textStyle={{ color: Colors.text, fontSize: 12 }}
              >
                {room.name}
              </Chip>
            )}
            {category && (
              <Chip
                icon="tag-outline"
                style={styles.chip}
                textStyle={{ fontSize: 12 }}
              >
                {category.name}
              </Chip>
            )}
          </View>
        )}
      </View>

      {/* QR Code shortcut */}
      <TouchableOpacity
        style={styles.qrButton}
        onPress={() => router.push(`/(app)/items/qr/${id}`)}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons name="qrcode-scan" size={22} color={Colors.primary} />
        <Text variant="labelLarge" style={{ color: Colors.primary, marginLeft: Spacing.sm }}>View & Share QR Code</Text>
        <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.primary} style={{ marginLeft: 'auto' }} />
      </TouchableOpacity>

      {/* Details */}
      <View style={styles.detailCard}>
        <Text variant="titleSmall" style={styles.cardTitle}>Details</Text>
        <InfoRow icon="map-marker-outline" label="Location" value={item.location} />
        <InfoRow icon="note-text-outline" label="Notes" value={item.notes} />
      </View>

      <View style={styles.detailCard}>
        <Text variant="titleSmall" style={styles.cardTitle}>Purchase Info</Text>
        <InfoRow icon="calendar" label="Purchase Date" value={item.purchase_date} />
        <InfoRow icon="shield-check-outline" label="Warranty Expiry" value={item.warranty_date} />
        <InfoRow
          icon="currency-usd"
          label="Purchase Price"
          value={item.purchase_price != null ? `$${item.purchase_price.toFixed(2)}` : null}
        />
      </View>

      {(item.vendor_name || item.vendor_contact) && (
        <View style={styles.detailCard}>
          <Text variant="titleSmall" style={styles.cardTitle}>Vendor</Text>
          <InfoRow icon="store-outline" label="Vendor Name" value={item.vendor_name} />
          <InfoRow icon="phone-outline" label="Contact" value={item.vendor_contact} />
        </View>
      )}

      <Text variant="labelSmall" style={styles.meta}>
        Added {new Date(item.created_at).toLocaleDateString()}
      </Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 40 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  photo: { width: '100%', height: 220 },
  photoPlaceholder: {
    width: '100%', height: 160,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  headerCard: {
    margin: Spacing.md, padding: Spacing.md,
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: Colors.border,
  },
  headerTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  headerTitles: { flex: 1, marginRight: Spacing.sm },
  itemName: { fontWeight: 'bold', color: Colors.text },
  assetCode: { color: Colors.textSecondary, marginTop: 2 },
  conditionBadge: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 20, borderWidth: 1.5,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.sm },
  chip: { height: 30 },
  qrButton: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: Spacing.md, marginBottom: Spacing.sm,
    padding: Spacing.md, backgroundColor: Colors.primary + '10',
    borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.primary + '40',
  },
  detailCard: {
    margin: Spacing.md, marginTop: 0, padding: Spacing.md,
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: Colors.border,
  },
  cardTitle: { fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 6 },
  infoIcon: { marginRight: Spacing.sm, marginTop: 2 },
  infoText: { flex: 1 },
  infoLabel: { color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoValue: { color: Colors.text, marginTop: 1 },
  meta: { textAlign: 'center', color: Colors.textSecondary, marginTop: Spacing.sm },
})
