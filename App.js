import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useState } from 'react';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Image, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './src/contexts/auth-context';
import { ThemeProvider, useTheme } from './src/contexts/theme-context';
import { AnimatedSplashOverlay } from './src/components/animated-icon';
import HomeScreen from './src/screens/HomeScreen';
import ExploreScreen from './src/screens/ExploreScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';

const Tab = createBottomTabNavigator();

SplashScreen.preventAutoHideAsync();

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

function AppContent() {
  const { mode, colors } = useTheme();
  const { session } = useAuth();
  const [authScreen, setAuthScreen] = useState('register');
  const isDark = mode === 'dark';
  const baseNavigationTheme = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseNavigationTheme,
    colors: {
      ...baseNavigationTheme.colors,
      background: colors.background,
      card: colors.backgroundElement,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {session ? (
        <NavigationContainer theme={navigationTheme}>
          <Tab.Navigator
            screenOptions={{
              headerShown: false,
              tabBarActiveTintColor: colors.purple,
              tabBarInactiveTintColor: colors.text,
              tabBarStyle: {
                backgroundColor: colors.backgroundElement,
                borderTopColor: colors.border,
              },
            }}
          >
            <Tab.Screen
              name="Home"
              component={HomeScreen}
              options={{
                tabBarIcon: ({ color }) => (
                  <Image
                    source={require('./assets/images/tabIcons/home.png')}
                    style={[styles.tabIcon, { tintColor: color }]}
                  />
                ),
              }}
            />
            <Tab.Screen
              name="Explore"
              component={ExploreScreen}
              options={{
                tabBarIcon: ({ color }) => (
                  <Image
                    source={require('./assets/images/tabIcons/explore.png')}
                    style={[styles.tabIcon, { tintColor: color }]}
                  />
                ),
              }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      ) : authScreen === 'login' ? (
        <LoginScreen onModeChange={setAuthScreen} />
      ) : (
        <RegisterScreen onModeChange={setAuthScreen} />
      )}
      <AnimatedSplashOverlay />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    width: 24,
    height: 24,
  },
});
