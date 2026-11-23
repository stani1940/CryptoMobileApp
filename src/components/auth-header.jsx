import { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/contexts/theme-context';

export function AuthHeader({ activeMode, onModeChange }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  function selectMode(mode) {
    if (mode !== activeMode) {
      onModeChange(mode);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.modePicker}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: activeMode === 'register' }}
          onPress={() => selectMode('register')}
          style={[
            styles.modeButton,
            activeMode === 'register' && styles.activeModeButton,
          ]}
        >
          <Text
            style={[
              styles.modeButtonText,
              activeMode === 'register' && styles.activeModeButtonText,
            ]}
          >
            Register
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: activeMode === 'login' }}
          onPress={() => selectMode('login')}
          style={[
            styles.modeButton,
            activeMode === 'login' && styles.activeModeButton,
          ]}
        >
          <Text
            style={[
              styles.modeButtonText,
              activeMode === 'login' && styles.activeModeButtonText,
            ]}
          >
            Log in
          </Text>
        </Pressable>
      </View>

      <View style={styles.brand}>
        <View style={styles.logo}>
          <Image
            accessibilityIgnoresInvertColors
            source={require('@/assets/images/logo-glow.png')}
            style={styles.logoGlow}
          />
          <Text style={styles.logoMark}>₿</Text>
        </View>
        <Text style={styles.appName}>CryptoMobile</Text>
      </View>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      marginBottom: 28,
    },
    modePicker: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 14,
      borderWidth: 1,
      flexDirection: 'row',
      gap: 6,
      padding: 4,
      marginBottom: 24,
    },
    modeButton: {
      alignItems: 'center',
      borderRadius: 10,
      flex: 1,
      justifyContent: 'center',
      minHeight: 42,
    },
    activeModeButton: {
      backgroundColor: colors.purple,
    },
    modeButtonText: {
      color: colors.muted,
      fontSize: 14,
      fontWeight: '600',
    },
    activeModeButtonText: {
      color: '#FFFFFF',
    },
    brand: {
      alignItems: 'center',
      gap: 4,
    },
    logo: {
      alignItems: 'center',
      height: 88,
      justifyContent: 'center',
      width: 88,
    },
    logoGlow: {
      height: 112,
      position: 'absolute',
      width: 112,
    },
    logoMark: {
      color: '#FFFFFF',
      fontSize: 44,
      fontWeight: '700',
      textShadowColor: 'rgba(0, 0, 0, 0.18)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 3,
    },
    appName: {
      color: colors.text,
      fontSize: 18,
      fontWeight: '700',
      letterSpacing: 0.3,
    },
  });
}
