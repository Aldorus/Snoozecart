import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable, ScrollView, ToastAndroid, View } from 'react-native';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import appJson from '../app.json';
import { useApp } from '../src/AppContext';
import { DevCard } from '../src/components/DevCard';
import { SettingsCard } from '../src/components/SettingsCard';

const DEV_MODE_TAPS = 7;

export default function Settings() {
  const router = useRouter();
  const { settings, permissions, refresh, saveSettings, devMode, setDevMode } = useApp();
  const [versionTaps, setVersionTaps] = useState(0);

  const tapVersion = () => {
    const taps = versionTaps + 1;
    if (taps < DEV_MODE_TAPS) {
      setVersionTaps(taps);
      return;
    }
    setVersionTaps(0);
    setDevMode(!devMode);
    ToastAndroid.show(devMode ? 'Dev mode off' : 'Dev mode on', ToastAndroid.SHORT);
  };

  return (
    <ScrollView contentContainerClassName="gap-5 px-4 pb-12 pt-16">
      <View className="flex-row items-center gap-2">
        <Button variant="ghost" size="icon" accessibilityLabel="Back" onPress={() => router.back()}>
          <Icon as={ArrowLeft} size={20} className="text-foreground" />
        </Button>
        <Text className="text-xl font-semibold">Settings</Text>
      </View>

      <SettingsCard settings={settings} onSave={saveSettings} />

      {devMode ? <DevCard settings={settings} permissions={permissions} onSave={saveSettings} onChange={refresh} /> : null}

      <Pressable onPress={tapVersion} accessibilityRole="button" accessibilityLabel="Version">
        <Text variant="muted" className="py-2 text-center text-xs">
          Snoozecart {appJson.expo.version}
        </Text>
      </Pressable>
    </ScrollView>
  );
}
