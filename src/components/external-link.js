import { openBrowserAsync, WebBrowserPresentationStyle } from 'expo-web-browser';
import { Linking, Platform, Pressable } from 'react-native';

export function ExternalLink({ href, children, ...rest }) {
  return (
    <Pressable
      {...rest}
      accessibilityRole="link"
      onPress={() =>
        Platform.OS === 'web'
          ? Linking.openURL(href)
          : openBrowserAsync(href, {
              presentationStyle: WebBrowserPresentationStyle.AUTOMATIC,
            })
      }
    >
      {children}
    </Pressable>
  );
}
