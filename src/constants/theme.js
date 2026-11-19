/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#18181B',
    background: '#F4F4F5',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E4E4E7',
    textSecondary: '#60646C',
    border: '#E4E4E7',
    surface: '#FFFFFF',
    muted: '#52525B',
    subtle: '#71717A',
    green: '#059669',
    red: '#DC2626',
    purple: '#7C3AED',
  },
  dark: {
    text: '#ffffff',
    background: '#09090B',
    backgroundElement: '#18181B',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
    border: '#27272A',
    surface: '#18181B',
    muted: '#A1A1AA',
    subtle: '#71717A',
    green: '#34D399',
    red: '#F87171',
    purple: '#A78BFA',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
};

export const MaxContentWidth = 800;
