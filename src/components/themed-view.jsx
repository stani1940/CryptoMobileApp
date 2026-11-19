import { View } from 'react-native';

import { useTheme } from '@/contexts/theme-context';

export function ThemedView({ style, lightColor, darkColor, type, ...otherProps }) {
  const { mode, colors } = useTheme();
  const backgroundColor =
    mode === 'dark'
      ? darkColor ?? colors[type ?? 'background']
      : lightColor ?? colors[type ?? 'background'];

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}
