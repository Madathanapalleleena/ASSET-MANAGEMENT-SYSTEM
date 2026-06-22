import { useState } from 'react'
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native'
import { Text, TextInput, Button, HelperText } from 'react-native-paper'
import { useRouter } from 'expo-router'
import { supabase } from '../../../lib/supabase'
import { useAuthStore } from '../../../store/authStore'
import { Colors, Spacing, BorderRadius, RoomIcons, RoomColors } from '../../../constants/theme'

export default function AddRoomScreen() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [name, setName] = useState('')
  const [selectedIcon, setSelectedIcon] = useState('🏠')
  const [selectedColor, setSelectedColor] = useState(Colors.primary)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    if (!name.trim()) { setError('Please enter a room name'); return }
    setLoading(true)
    setError('')

    const { error } = await supabase.from('rooms').insert({
      name: name.trim(),
      icon: selectedIcon,
      color: selectedColor,
      user_id: user!.id,
    })

    if (error) setError(error.message)
    else router.back()
    setLoading(false)
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TextInput
        label="Room Name"
        value={name}
        onChangeText={setName}
        mode="outlined"
        style={styles.input}
        placeholder="e.g. Bedroom, Kitchen, Living Room"
        left={<TextInput.Icon icon="home-outline" />}
      />
      {error ? <HelperText type="error" visible>{error}</HelperText> : null}

      <Text variant="titleMedium" style={styles.sectionTitle}>Choose Icon</Text>
      <View style={styles.iconGrid}>
        {RoomIcons.map((icon) => (
          <TouchableOpacity
            key={icon}
            style={[
              styles.iconItem,
              selectedIcon === icon && { borderColor: Colors.primary, borderWidth: 2, backgroundColor: Colors.primary + '15' },
            ]}
            onPress={() => setSelectedIcon(icon)}
          >
            <Text style={styles.iconText}>{icon}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text variant="titleMedium" style={styles.sectionTitle}>Choose Color</Text>
      <View style={styles.colorGrid}>
        {RoomColors.map((color) => (
          <TouchableOpacity
            key={color}
            style={[styles.colorItem, { backgroundColor: color }, selectedColor === color && styles.colorSelected]}
            onPress={() => setSelectedColor(color)}
          />
        ))}
      </View>

      <View style={styles.preview}>
        <View style={[styles.previewBadge, { backgroundColor: selectedColor + '22' }]}>
          <Text style={styles.previewIcon}>{selectedIcon}</Text>
        </View>
        <Text variant="titleMedium" style={styles.previewName}>{name || 'Room Name'}</Text>
      </View>

      <Button
        mode="contained"
        onPress={handleSave}
        loading={loading}
        disabled={loading}
        style={styles.button}
        contentStyle={styles.buttonContent}
      >
        Save Room
      </Button>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: 40 },
  input: { marginBottom: Spacing.xs, backgroundColor: Colors.surface },
  sectionTitle: { fontWeight: '700', color: Colors.text, marginTop: Spacing.lg, marginBottom: Spacing.sm },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  iconItem: {
    width: 52, height: 52, borderRadius: BorderRadius.md,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
  },
  iconText: { fontSize: 26 },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  colorItem: { width: 40, height: 40, borderRadius: BorderRadius.full },
  colorSelected: { borderWidth: 3, borderColor: Colors.text },
  preview: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    padding: Spacing.md, backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md, marginTop: Spacing.xl,
    borderWidth: 1, borderColor: Colors.border,
  },
  previewBadge: {
    width: 56, height: 56, borderRadius: BorderRadius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  previewIcon: { fontSize: 30 },
  previewName: { fontWeight: '600', color: Colors.text, flex: 1 },
  button: { marginTop: Spacing.lg, borderRadius: 8 },
  buttonContent: { paddingVertical: 6 },
})
