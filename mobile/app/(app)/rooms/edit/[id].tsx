import { useState, useEffect } from 'react'
import { View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native'
import { Text, TextInput, Button, HelperText, ActivityIndicator } from 'react-native-paper'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../../../lib/supabase'
import { Colors, Spacing, BorderRadius, RoomIcons, RoomColors } from '../../../../constants/theme'

export default function EditRoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const queryClient = useQueryClient()

  const [name, setName] = useState('')
  const [selectedIcon, setSelectedIcon] = useState('🏠')
  const [selectedColor, setSelectedColor] = useState(Colors.primary)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.from('rooms').select('*').eq('id', id).single().then(({ data, error }) => {
      if (data) {
        setName(data.name)
        setSelectedIcon(data.icon ?? '🏠')
        setSelectedColor(data.color ?? Colors.primary)
      }
      if (error) setError(error.message)
      setFetching(false)
    })
  }, [id])

  const handleSave = async () => {
    if (!name.trim()) { setError('Please enter a room name'); return }
    setLoading(true)
    setError('')

    const { error } = await supabase.from('rooms').update({
      name: name.trim(),
      icon: selectedIcon,
      color: selectedColor,
    }).eq('id', id)

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
      queryClient.invalidateQueries({ queryKey: ['room', id] })
      router.back()
    }
  }

  if (fetching) {
    return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={Colors.primary} /></View>
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TextInput
        label="Room Name"
        value={name}
        onChangeText={(v) => { setName(v); setError('') }}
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
        Save Changes
      </Button>

      <Button
        mode="text"
        onPress={() => router.back()}
        disabled={loading}
        style={styles.cancelButton}
        textColor={Colors.textSecondary}
      >
        Cancel
      </Button>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: 40 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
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
  cancelButton: { marginTop: Spacing.sm },
})
