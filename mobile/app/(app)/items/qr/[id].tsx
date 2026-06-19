import { View, StyleSheet } from 'react-native'
import { Text } from 'react-native-paper'
import { Colors, Spacing } from '../../../../constants/theme'

// Week 6 — Day 38
export default function QRScreen() {
  return (
    <View style={styles.container}>
      <Text variant="bodyLarge" style={styles.text}>QR Code View — Coming Week 6</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background, padding: Spacing.xl },
  text: { color: Colors.textSecondary },
})
