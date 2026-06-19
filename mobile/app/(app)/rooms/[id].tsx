import { View, StyleSheet } from 'react-native'
import { Text } from 'react-native-paper'
import { Colors, Spacing } from '../../../constants/theme'

// Week 4 — Day 24
export default function RoomDetailScreen() {
  return (
    <View style={styles.container}>
      <Text variant="bodyLarge" style={styles.text}>Room Detail — Coming Week 4</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background, padding: Spacing.xl },
  text: { color: Colors.textSecondary },
})
