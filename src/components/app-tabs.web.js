import { Link, Slot, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const tabs = [
  { href: '/', label: 'Home' },
  { href: '/explore', label: 'Explore' },
];

export default function AppTabs() {
  const pathname = usePathname();

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Slot />
      </View>
      <View style={styles.tabBar} accessibilityRole="tablist">
        {tabs.map((tab) => {
          const selected = pathname === tab.href || (tab.href === '/' && pathname === '/index');

          return (
            <Link key={tab.href} href={tab.href} asChild>
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                style={({ pressed }) => [
                  styles.tab,
                  selected && styles.selectedTab,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.label, selected && styles.selectedLabel]}>
                  {tab.label}
                </Text>
              </Pressable>
            </Link>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#27272a',
    backgroundColor: '#18181b',
  },
  tab: {
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  selectedTab: {
    backgroundColor: '#8b5cf626',
  },
  label: {
    color: '#a1a1aa',
    fontSize: 13,
    fontWeight: '600',
  },
  selectedLabel: {
    color: '#a78bfa',
  },
  pressed: {
    opacity: 0.7,
  },
});
