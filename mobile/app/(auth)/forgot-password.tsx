import { useState } from 'react'
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native'
import { Text, TextInput, Button, HelperText } from 'react-native-paper'
import { Link } from 'expo-router'
import { supabase } from '../../lib/supabase'
import { Colors, Spacing } from '../../constants/theme'

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const handleReset = async () => {
    if (!email) { setError('Please enter your email'); return }
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.resetPasswordForEmail(email)
    if (error) setError(error.message)
    else setSent(true)
    setLoading(false)
  }

  if (sent) {
    return (
      <View style={styles.successContainer}>
        <Text style={styles.emoji}>📬</Text>
        <Text variant="headlineMedium" style={styles.title}>Email Sent</Text>
        <Text variant="bodyMedium" style={styles.successText}>
          Check your inbox for a password reset link.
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
      <View style={styles.inner}>
        <Text style={styles.emoji}>🔑</Text>
        <Text variant="headlineLarge" style={styles.title}>Forgot Password</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Enter your email and we'll send you a reset link.
        </Text>

        <TextInput label="Email" value={email} onChangeText={setEmail}
          keyboardType="email-address" autoCapitalize="none" mode="outlined"
          style={styles.input} left={<TextInput.Icon icon="email-outline" />} />

        {error ? <HelperText type="error" visible>{error}</HelperText> : null}

        <Button mode="contained" onPress={handleReset} loading={loading}
          disabled={loading} style={styles.button} contentStyle={styles.buttonContent}>
          Send Reset Link
        </Button>

        <Link href="/(auth)/login" asChild>
          <Button mode="text" style={styles.backButton}>Back to Login</Button>
        </Link>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  inner: { flex: 1, padding: Spacing.xl, justifyContent: 'center' },
  successContainer: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  emoji: { fontSize: 56, marginBottom: Spacing.md, textAlign: 'center' },
  title: { fontWeight: 'bold', color: Colors.text, marginBottom: Spacing.xs },
  subtitle: { color: Colors.textSecondary, marginBottom: Spacing.xl },
  successText: { textAlign: 'center', color: Colors.textSecondary, marginTop: Spacing.sm },
  input: { marginBottom: Spacing.sm, backgroundColor: Colors.surface },
  button: { marginTop: Spacing.md, borderRadius: 8 },
  buttonContent: { paddingVertical: 6 },
  backButton: { marginTop: Spacing.sm },
})
