import { useState, useEffect } from 'react'
import { View, StyleSheet } from 'react-native'
import { Text, Button } from 'react-native-paper'
import { BarCodeScanner } from 'expo-barcode-scanner'
import { useRouter } from 'expo-router'
import { Colors, Spacing } from '../../../constants/theme'

export default function ScanScreen() {
  const router = useRouter()
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [scanned, setScanned] = useState(false)

  useEffect(() => {
    BarCodeScanner.requestPermissionsAsync().then(({ status }) => {
      setHasPermission(status === 'granted')
    })
  }, [])

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    setScanned(true)
    // QR URLs look like: https://yourapp.com/item/ITEM_ID
    const itemId = data.split('/item/')?.[1]
    if (itemId) {
      router.push(`/(app)/items/${itemId}`)
    }
  }

  if (hasPermission === null) {
    return (
      <View style={styles.centered}>
        <Text variant="bodyLarge">Requesting camera permission...</Text>
      </View>
    )
  }

  if (hasPermission === false) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emoji}>📷</Text>
        <Text variant="titleMedium" style={styles.title}>Camera Permission Needed</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Allow camera access to scan QR codes on your items.
        </Text>
        <Button mode="contained" onPress={() => BarCodeScanner.requestPermissionsAsync()}>
          Grant Permission
        </Button>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <BarCodeScanner
        onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.overlay}>
        <View style={styles.scanFrame} />
        <Text variant="bodyMedium" style={styles.hint}>
          Point camera at a QR code on any item
        </Text>
        {scanned && (
          <Button mode="contained" onPress={() => setScanned(false)} style={styles.scanAgain}>
            Scan Again
          </Button>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, backgroundColor: Colors.background },
  emoji: { fontSize: 56, marginBottom: Spacing.md },
  title: { fontWeight: 'bold', color: Colors.text, textAlign: 'center', marginBottom: Spacing.sm },
  subtitle: { color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.xl },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scanFrame: {
    width: 240, height: 240, borderWidth: 3,
    borderColor: Colors.primary, borderRadius: 16,
    backgroundColor: 'transparent',
  },
  hint: { color: '#fff', marginTop: Spacing.xl, textAlign: 'center', paddingHorizontal: Spacing.xl },
  scanAgain: { marginTop: Spacing.lg, backgroundColor: Colors.primary },
})
