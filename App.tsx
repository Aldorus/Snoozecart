import './global.css';
import './src/rules';

import { PortalHost } from '@rn-primitives/portal';
import { StatusBar } from 'expo-status-bar';
import { HelpCircle, PiggyBank } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { useState } from 'react';
import { Pressable, ScrollView, ToastAndroid, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import appJson from './app.json';
import { DevCard } from './src/components/DevCard';
import { ItemCard } from './src/components/ItemCard';
import { Logo } from './src/components/Logo';
import { SettingsCard } from './src/components/SettingsCard';
import { SetupCard } from './src/components/SetupCard';
import { formatMoney, hoursOfWork, savedAmount } from './src/format';
import { Onboarding } from './src/Onboarding';
import { usePiggy } from './src/usePiggy';

const DEV_MODE_TAPS = 7;

export default function App() {
  const { colorScheme } = useColorScheme();
  const { items, settings, permissions, now, refresh, saveSettings } = usePiggy();

  const ready = items.filter((item) => item.status === 'ready');
  const waiting = items.filter((item) => item.status === 'waiting');
  const history = items.filter((item) => item.status === 'bought' || item.status === 'dropped');
  const saved = savedAmount(items);
  const savedHours = hoursOfWork(saved, settings.hourlyRate);

  // Shown until Snoozecart is turned on, and again from "How it works".
  const [onboarding, setOnboarding] = useState(!permissions.accessibility);
  // Dev mode: tap the version 7 times. Kept in memory only, so it is off again after a restart.
  const [devMode, setDevMode] = useState(false);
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

  const status = !permissions.accessibility
    ? 'Not turned on yet'
    : settings.paused
      ? 'Paused'
      : 'Watching for checkouts';

  return (
    <View className="flex-1 bg-background">
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />

      {onboarding ? (
        <Onboarding
          settings={settings}
          permissions={permissions}
          onSaveSettings={saveSettings}
          onPermissionsChange={refresh}
          onDone={() => setOnboarding(false)}
        />
      ) : (
        <ScrollView contentContainerClassName="gap-5 px-4 pb-12 pt-16">
          <View className="flex-row items-center gap-2">
            <View className="flex-1">
              <Logo subtitle={status} />
            </View>
            <Button variant="ghost" size="icon" accessibilityLabel="How Snoozecart works" onPress={() => setOnboarding(true)}>
              <Icon as={HelpCircle} size={20} className="text-muted-foreground" />
            </Button>
          </View>

          <SetupCard permissions={permissions} onChange={refresh} />

          {saved > 0 ? (
            <Card className="border-transparent bg-primary">
              <CardContent className="flex-row items-center gap-4">
                <Icon as={PiggyBank} size={32} className="text-primary-foreground" />
                <View className="flex-1">
                  <Text className="text-3xl font-bold text-primary-foreground">{formatMoney(saved)}</Text>
                  <Text className="text-primary-foreground/80">
                    not spent so far{savedHours ? `, ${savedHours.replace('≈ ', '')}` : ''}
                  </Text>
                </View>
              </CardContent>
            </Card>
          ) : null}

          <Card className="gap-2">
            <CardHeader>
              <CardTitle>Snoozed</CardTitle>
              {ready.length + waiting.length === 0 ? (
                <CardDescription>
                  Nothing yet. Next time you reach a checkout, Snoozecart will offer to wait 4, 24 or 48 hours.
                </CardDescription>
              ) : null}
            </CardHeader>
            {ready.length + waiting.length > 0 ? (
              <CardContent>
                {[...ready, ...waiting].map((item) => (
                  <ItemCard key={item.id} item={item} hourlyRate={settings.hourlyRate} now={now} onChange={refresh} />
                ))}
              </CardContent>
            ) : null}
          </Card>

          {history.length > 0 ? (
            <Card className="gap-2">
              <CardHeader>
                <CardTitle>History</CardTitle>
              </CardHeader>
              <CardContent>
                {history.map((item) => (
                  <ItemCard key={item.id} item={item} hourlyRate={settings.hourlyRate} now={now} onChange={refresh} />
                ))}
              </CardContent>
            </Card>
          ) : null}

          <SettingsCard settings={settings} onSave={saveSettings} />

          {devMode ? (
            <DevCard settings={settings} permissions={permissions} onSave={saveSettings} onChange={refresh} />
          ) : null}

          <Pressable onPress={tapVersion} accessibilityRole="button" accessibilityLabel="Version">
            <Text variant="muted" className="py-2 text-center text-xs">
              Snoozecart {appJson.expo.version}
            </Text>
          </Pressable>
        </ScrollView>
      )}

      <PortalHost />
    </View>
  );
}
