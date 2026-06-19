import { useState } from 'react'
import { View, StyleSheet } from 'react-native'
import { Text, Button } from 'react-native-paper'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { useRouter } from 'expo-router'
import { Colors, Spacing } from '../../../constants/theme'

export default function ScanScreen() {
  const router = useRouter()
  const [permission, requestPermission] = useCameraPermissions()
  const [scanned, setScanned] = useState(false)

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    setScanned(true)
    const itemId = data.split('/item/')?.[1]
    if (itemId) {
      router.push(`/(app)/items/${itemId}`)
    }
  }

  if (!permission) {
    return <View style={styles.centered} />
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emoji}>📷</Text>
        <Text variant="titleMedium" style={styles.title}>Camera Permission Needed</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Allow camera access to scan QR codes on your items.
        </Text>
        <Button mode="contained" onPress={requestPermission}>Grant Permission</Button>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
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
  },
  hint: { color: '#fff', marginTop: Spacing.xl, textAlign: 'center', paddingHorizontal: Spacing.xl },
  scanAgain: { marginTop: Spacing.lg, backgroundColor: Colors.primary },
})
