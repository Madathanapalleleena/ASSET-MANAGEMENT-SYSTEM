import { useState } from 'react'
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import { Text, TextInput, Button, HelperText } from 'react-native-paper'
import { Link } from 'expo-router'
import { supabase } from '../../lib/supabase'
import { Colors, Spacing } from '../../constants/theme'

export default function RegisterScreen() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleRegister = async () => {
    if (!fullName || !email || !password || !confirmPassword) {
      setError('Please fill in all fields')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role: 'user' } },
    })

    if (error) setError(error.message)
    else setSuccess(true)
    setLoading(false)
  }

  if (success) {
    return (
      <View style={styles.successContainer}>
        <Text style={styles.successEmoji}>✉️</Text>
        <Text variant="headlineMedium" style={styles.title}>Check Your Email</Text>
        <Text variant="bodyMedium" style={styles.successText}>
          We sent a confirmation link to {'\n'}<Text style={styles.email}>{email}</Text>
          {'\n\n'}Click it to activate your account.
        </Text>
        <Link href="/(auth)/login" asChild>
          <Button mode="contained" style={styles.button}>Back to Login</Button>
        </Link>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.logo}>📦</Text>
          <Text variant="headlineLarge" style={styles.title}>Create Account</Text>
          <Text variant="bodyMedium" style={styles.subtitle}>Start managing your assets today</Text>
        </View>

        <TextInput label="Full Name" value={fullName} onChangeText={setFullName}
          autoCapitalize="words" mode="outlined" style={styles.input}
          left={<TextInput.Icon icon="account-outline" />} />

        <TextInput label="Email" value={email} onChangeText={setEmail}
          keyboardType="email-address" autoCapitalize="none" mode="outlined"
          style={styles.input} left={<TextInput.Icon icon="email-outline" />} />

        <TextInput label="Password" value={password} onChangeText={setPassword}
          secureTextEntry mode="outlined" style={styles.input}
          left={<TextInput.Icon icon="lock-outline" />} />

        <TextInput label="Confirm Password" value={confirmPassword}
          onChangeText={setConfirmPassword} secureTextEntry mode="outlined"
          style={styles.input} left={<TextInput.Icon icon="lock-check-outline" />} />

        {error ? <HelperText type="error" visible>{error}</HelperText> : null}

        <Button mode="contained" onPress={handleRegister} loading={loading}
          disabled={loading} style={styles.button} contentStyle={styles.buttonContent}>
          Create Account
        </Button>

        <View style={styles.loginRow}>
          <Text variant="bodyMedium" style={styles.loginText}>Already have an account? </Text>
          <Link href="/(auth)/login" asChild>
            <Button mode="text" compact>Sign In</Button>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  inner: { flexGrow: 1, padding: Spacing.xl },
  successContainer: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  successEmoji: { fontSize: 56, marginBottom: Spacing.md },
  successText: { textAlign: 'center', color: Colors.textSecondary, lineHeight: 24, marginTop: Spacing.sm },
  email: { color: Colors.primary, fontWeight: '600' },
  header: { alignItems: 'center', marginBottom: Spacing.xl, marginTop: Spacing.xl },
  logo: { fontSize: 56, marginBottom: Spacing.md },
  title: { fontWeight: 'bold', color: Colors.text, textAlign: 'center' },
  subtitle: { color: Colors.textSecondary, marginTop: Spacing.xs, textAlign: 'center' },
  input: { marginBottom: Spacing.sm, backgroundColor: Colors.surface },
  button: { marginTop: Spacing.md, borderRadius: 8 },
  buttonContent: { paddingVertical: 6 },
  loginRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: Spacing.md },
  loginText: { color: Colors.textSecondary },
})
