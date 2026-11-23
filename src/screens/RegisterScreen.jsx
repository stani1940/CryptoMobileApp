import { useMemo, useState } from 'react';
import {
  Alert,
  ActivityIndicator,
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/contexts/theme-context';

export default function RegisterScreen() {
  const { colors } = useTheme();
  const { activateSession, isSigningUp, signUp } = useAuth();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  async function handleRegister() {
    const normalizedEmail = email.trim();

    if (!normalizedEmail || !password) {
      setErrorMessage('Enter your email and password.');
      return;
    }

    setErrorMessage('');

    try {
      const data = await signUp(normalizedEmail, password);

      if (!data.session) {
        setErrorMessage(
          'Supabase did not return an active session. Check the email confirmation setting in this project.'
        );
        return;
      }

      if (Platform.OS === 'web') {
        globalThis.alert('Registration successful. Your account has been created.');
        activateSession(data.session);
        return;
      }

      Alert.alert(
        'Registration successful',
        'Your account has been created.',
        [{ text: 'Continue', onPress: () => activateSession(data.session) }],
        { cancelable: false }
      );
    } catch (error) {
      setErrorMessage(error.message || 'Something went wrong during registration.');
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>
          <Text style={styles.eyebrow}>CRYPTOMOBILE</Text>
          <Text style={styles.title}>Create an account</Text>
          <Text style={styles.subtitle}>
            Sign up with your email and password to continue.
          </Text>

          <Text style={styles.label}>Email</Text>
          <TextInput
            accessibilityLabel="Email"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            onChangeText={setEmail}
            placeholder="name@example.com"
            placeholderTextColor={colors.subtle}
            style={styles.input}
            value={email}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            accessibilityLabel="Password"
            autoCapitalize="none"
            autoComplete="new-password"
            onChangeText={setPassword}
            onSubmitEditing={handleRegister}
            placeholder="Enter your password"
            placeholderTextColor={colors.subtle}
            returnKeyType="go"
            secureTextEntry
            style={styles.input}
            value={password}
          />

          {errorMessage ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {errorMessage}
            </Text>
          ) : null}

          <Pressable
            accessibilityRole="button"
            disabled={isSigningUp}
            onPress={handleRegister}
            style={({ pressed }) => [
              styles.submitButton,
              pressed && !isSigningUp && styles.submitButtonPressed,
              isSigningUp && styles.submitButtonDisabled,
            ]}
          >
            {isSigningUp ? (
              <ActivityIndicator color={colors.background} />
            ) : (
              <Text style={styles.submitButtonText}>Create account</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingHorizontal: 24,
      paddingVertical: 32,
    },
    form: {
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
    },
    eyebrow: {
      color: colors.purple,
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 1.5,
      marginBottom: 12,
    },
    title: {
      color: colors.text,
      fontSize: 30,
      fontWeight: '700',
      marginBottom: 8,
    },
    subtitle: {
      color: colors.muted,
      fontSize: 15,
      lineHeight: 22,
      marginBottom: 32,
    },
    label: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 8,
    },
    input: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 12,
      borderWidth: 1,
      color: colors.text,
      fontSize: 16,
      minHeight: 52,
      paddingHorizontal: 16,
      marginBottom: 20,
    },
    error: {
      color: colors.red,
      fontSize: 14,
      lineHeight: 20,
      marginBottom: 16,
    },
    submitButton: {
      alignItems: 'center',
      backgroundColor: colors.purple,
      borderRadius: 12,
      justifyContent: 'center',
      minHeight: 52,
      marginTop: 4,
    },
    submitButtonPressed: {
      opacity: 0.8,
    },
    submitButtonDisabled: {
      opacity: 0.7,
    },
    submitButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '700',
    },
  });
}
