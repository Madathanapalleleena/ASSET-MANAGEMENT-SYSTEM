import { useState } from 'react'
import { View, ScrollView, StyleSheet, Image, TouchableOpacity } from 'react-native'
import { Text, TextInput, Button, HelperText } from 'react-native-paper'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import * as ImagePicker from 'expo-image-picker'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { supabase } from '../../../lib/supabase'
import { useAuthStore } from '../../../store/authStore'
import { ItemCategory, ItemCondition } from '../../../types'
import { Colors, Spacing, BorderRadius } from '../../../constants/theme'

const CONDITIONS: { value: ItemCondition; label: string; icon: string; color: string }[] = [
  { value: 'good', label: 'Good', icon: 'check-circle', color: Colors.success },
  { value: 'needs_repair', label: 'Needs Repair', icon: 'wrench', color: Colors.warning },
  { value: 'damaged', label: 'Damaged', icon: 'alert-circle', color: Colors.error },
]

export default function AddItemScreen() {
  const { roomId } = useLocalSearchParams<{ roomId: string }>()
  const router = useRouter()
  const queryClient = useQueryClient()
  const { user } = useAuthStore()

  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [condition, setCondition] = useState<ItemCondition>('good')
  const [location, setLocation] = useState('')
  const [purchaseDate, setPurchaseDate] = useState('')
  const [warrantyDate, setWarrantyDate] = useState('')
  const [purchasePrice, setPurchasePrice] = useState('')
  const [vendorName, setVendorName] = useState('')
  const [vendorContact, setVendorContact] = useState('')
  const [notes, setNotes] = useState('')
  const [photoUri, setPhotoUri] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase.from('item_categories').select('*').order('name')
      if (error) throw error
      return data as ItemCategory[]
    },
  })

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') { setError('Photo library permission required.'); return }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    })
    if (!result.canceled && result.assets[0]) setPhotoUri(result.assets[0].uri)
  }

  const uploadPhoto = async (uri: string): Promise<string | null> => {
    try {
      const ext = uri.split('.').pop() ?? 'jpg'
      const filename = `${user!.id}/${Date.now()}.${ext}`
      const response = await fetch(uri)
      const blob = await response.blob()
      const { error: uploadError } = await supabase.storage
        .from('item-photos')
        .upload(filename, blob, { contentType: `image/${ext}` })
      if (uploadError) return null
      return supabase.storage.from('item-photos').getPublicUrl(filename).data.publicUrl
    } catch {
      return null
    }
  }

  const handleSave = async () => {
    if (!name.trim()) { setError('Please enter an item name'); return }
    if (!roomId) { setError('Room not found'); return }
    setLoading(true)
    setError('')

    const photoUrl = photoUri ? await uploadPhoto(photoUri) : null

    const { data, error: insertError } = await supabase
      .from('items')
      .insert({
        name: name.trim(),
        room_id: roomId,
        user_id: user!.id,
        condition,
        category_id: categoryId,
        location: location.trim() || null,
        notes: notes.trim() || null,
        vendor_name: vendorName.trim() || null,
        vendor_contact: vendorContact.trim() || null,
        purchase_price: purchasePrice ? parseFloat(purchasePrice) : null,
        purchase_date: purchaseDate || null,
        warranty_date: warrantyDate || null,
        photo_url: photoUrl,
      })
      .select()
      .single()

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    if (data) {
      await supabase.from('qr_codes').insert({ item_id: data.id, qr_url: data.id })
    }

    queryClient.invalidateQueries({ queryKey: ['items', roomId] })
    router.back()
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <TouchableOpacity style={styles.photoPicker} onPress={pickImage} activeOpacity={0.8}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photoImage} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <MaterialCommunityIcons name="camera-plus-outline" size={36} color={Colors.textSecondary} />
            <Text variant="bodyMedium" style={styles.photoHint}>Tap to add photo</Text>
          </View>
        )}
      </TouchableOpacity>

      <Text variant="titleSmall" style={styles.sectionLabel}>BASIC INFO</Text>
      <TextInput
        label="Item Name *"
        value={name}
        onChangeText={(v) => { setName(v); setError('') }}
        mode="outlined"
        style={styles.input}
        placeholder="e.g. Samsung TV, Office Chair"
        left={<TextInput.Icon icon="package-variant-closed" />}
      />
      {error ? <HelperText type="error" visible>{error}</HelperText> : null}
      <TextInput
        label="Location / Spot"
        value={location}
        onChangeText={setLocation}
        mode="outlined"
        style={styles.input}
        placeholder="e.g. Corner near window"
        left={<TextInput.Icon icon="map-marker-outline" />}
      />

      <Text variant="titleSmall" style={styles.sectionLabel}>CONDITION</Text>
      <View style={styles.conditionRow}>
        {CONDITIONS.map((c) => (
          <TouchableOpacity
            key={c.value}
            style={[
              styles.conditionChip,
              condition === c.value && { borderColor: c.color, backgroundColor: c.color + '18' },
            ]}
            onPress={() => setCondition(c.value)}
          >
            <MaterialCommunityIcons
              name={c.icon as any}
              size={18}
              color={condition === c.value ? c.color : Colors.textSecondary}
            />
            <Text variant="labelMedium" style={{ color: condition === c.value ? c.color : Colors.textSecondary, marginLeft: 4 }}>
              {c.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {categories && categories.length > 0 && (
        <>
          <Text variant="titleSmall" style={styles.sectionLabel}>CATEGORY</Text>
          <View style={styles.chipGrid}>
            <TouchableOpacity
              style={[styles.categoryChip, !categoryId && styles.categoryChipSelected]}
              onPress={() => setCategoryId(null)}
            >
              <Text style={[styles.chipLabel, !categoryId && styles.chipLabelSelected]}>None</Text>
            </TouchableOpacity>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryChip, categoryId === cat.id && styles.categoryChipSelected]}
                onPress={() => setCategoryId(cat.id)}
              >
                <Text style={[styles.chipLabel, categoryId === cat.id && styles.chipLabelSelected]}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      <Text variant="titleSmall" style={styles.sectionLabel}>PURCHASE INFO</Text>
      <TextInput
        label="Purchase Date"
        value={purchaseDate}
        onChangeText={setPurchaseDate}
        mode="outlined"
        style={styles.input}
        placeholder="YYYY-MM-DD"
        left={<TextInput.Icon icon="calendar" />}
      />
      <TextInput
        label="Warranty Expiry"
        value={warrantyDate}
        onChangeText={setWarrantyDate}
        mode="outlined"
        style={styles.input}
        placeholder="YYYY-MM-DD"
        left={<TextInput.Icon icon="shield-check-outline" />}
      />
      <TextInput
        label="Purchase Price"
        value={purchasePrice}
        onChangeText={setPurchasePrice}
        mode="outlined"
        style={styles.input}
        keyboardType="decimal-pad"
        placeholder="0.00"
        left={<TextInput.Icon icon="currency-usd" />}
      />

      <Text variant="titleSmall" style={styles.sectionLabel}>VENDOR</Text>
      <TextInput
        label="Vendor / Store Name"
        value={vendorName}
        onChangeText={setVendorName}
        mode="outlined"
        style={styles.input}
        placeholder="e.g. Amazon, IKEA"
        left={<TextInput.Icon icon="store-outline" />}
      />
      <TextInput
        label="Vendor Contact"
        value={vendorContact}
        onChangeText={setVendorContact}
        mode="outlined"
        style={styles.input}
        placeholder="Phone or email"
        left={<TextInput.Icon icon="phone-outline" />}
        keyboardType="email-address"
      />

      <Text variant="titleSmall" style={styles.sectionLabel}>NOTES</Text>
      <TextInput
        label="Additional Notes"
        value={notes}
        onChangeText={setNotes}
        mode="outlined"
        style={styles.input}
        multiline
        numberOfLines={3}
        placeholder="Serial number, model, extra details..."
        left={<TextInput.Icon icon="note-text-outline" />}
      />

      <Button
        mode="contained"
        onPress={handleSave}
        loading={loading}
        disabled={loading}
        style={styles.button}
        contentStyle={styles.buttonContent}
        icon="check"
      >
        Save Item
      </Button>
      <Button mode="text" onPress={() => router.back()} disabled={loading} textColor={Colors.textSecondary}>
        Cancel
      </Button>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: 48 },
  photoPicker: {
    width: '100%', height: 180, borderRadius: BorderRadius.lg, overflow: 'hidden',
    marginBottom: Spacing.lg, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
  },
  photoImage: { width: '100%', height: '100%' },
  photoPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  photoHint: { color: Colors.textSecondary },
  sectionLabel: {
    color: Colors.textSecondary, fontWeight: '700', letterSpacing: 0.8,
    marginTop: Spacing.lg, marginBottom: Spacing.sm,
  },
  input: { marginBottom: Spacing.sm, backgroundColor: Colors.surface },
  conditionRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xs },
  conditionChip: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 10, borderRadius: BorderRadius.md,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  categoryChip: {
    paddingHorizontal: Spacing.md, paddingVertical: 7,
    borderRadius: 20, backgroundColor: Colors.surface,
    borderWidth: 1.5, borderColor: Colors.border,
  },
  categoryChipSelected: { borderColor: Colors.primary, backgroundColor: Colors.primary + '18' },
  chipLabel: { color: Colors.textSecondary, fontSize: 13, fontWeight: '500' },
  chipLabelSelected: { color: Colors.primary },
  button: { marginTop: Spacing.xl, borderRadius: 8 },
  buttonContent: { paddingVertical: 6 },
})
