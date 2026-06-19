import { View, StyleSheet } from 'react-native'
import { Text } from 'react-native-paper'
import { Colors, Spacing } from '../../../constants/theme'

// Week 5 — Day 34
export default function ItemDetailScreen() {
  return (
    <View style={styles.container}>
      <Text variant="bodyLarge" style={styles.text}>Item Detail — Coming Week 5</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background, padding: Spacing.xl },
  text: { color: Colors.textSecondary },
})
