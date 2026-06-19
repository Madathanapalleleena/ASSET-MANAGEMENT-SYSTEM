import { View, StyleSheet } from 'react-native'
import { Text, Button, Avatar, Divider, List } from 'react-native-paper'
import { useAuthStore } from '../../../store/authStore'
import { Colors, Spacing, BorderRadius } from '../../../constants/theme'

export default function ProfileScreen() {
  const { user, signOut } = useAuthStore()

  const initials = user?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase() ?? '?'

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Avatar.Text size={72} label={initials} style={styles.avatar} />
        <Text variant="headlineSmall" style={styles.name}>{user?.full_name ?? 'User'}</Text>
        <Text variant="bodyMedium" style={styles.email}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text variant="labelSmall" style={styles.roleText}>{user?.role?.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <List.Item
          title="Edit Profile"
          left={(props) => <List.Icon {...props} icon="account-edit-outline" color={Colors.primary} />}
          right={(props) => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => {}}
        />
        <Divider />
        <List.Item
          title="Change Password"
          left={(props) => <List.Icon {...props} icon="lock-outline" color={Colors.primary} />}
          right={(props) => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => {}}
        />
        <Divider />
        <List.Item
          title="Notifications"
          left={(props) => <List.Icon {...props} icon="bell-outline" color={Colors.primary} />}
          right={(props) => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => {}}
        />
      </View>

      <Button
        mode="outlined"
        onPress={signOut}
        style={styles.signOutButton}
        textColor={Colors.error}
        icon="logout"
      >
        Sign Out
      </Button>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { alignItems: 'center', padding: Spacing.xl, backgroundColor: Colors.surface },
  avatar: { backgroundColor: Colors.primary, marginBottom: Spacing.md },
  name: { fontWeight: 'bold', color: Colors.text },
  email: { color: Colors.textSecondary, marginTop: Spacing.xs },
  roleBadge: {
    marginTop: Spacing.sm, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
    backgroundColor: Colors.primary + '22', borderRadius: BorderRadius.full,
  },
  roleText: { color: Colors.primary, fontWeight: '700' },
  section: {
    margin: Spacing.md, backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md, overflow: 'hidden',
  },
  signOutButton: {
    margin: Spacing.md, borderColor: Colors.error,
  },
})
