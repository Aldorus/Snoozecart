import '../global.css';
import '../src/rules';

import { PortalHost } from '@rn-primitives/portal';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { View } from 'react-native';

import { AppProvider } from '../src/AppContext';

// Same values as --background in global.css, for the native stack's own background.
const BACKGROUND = { light: 'hsl(210, 40%, 98%)', dark: 'hsl(222, 47%, 7%)' };

export default function RootLayout() {
  const { colorScheme } = useColorScheme();
  const dark = colorScheme === 'dark';

  return (
    <AppProvider>
      <View className="flex-1 bg-background">
        <StatusBar style={dark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: BACKGROUND[dark ? 'dark' : 'light'] } }} />
        <PortalHost />
      </View>
    </AppProvider>
  );
}
