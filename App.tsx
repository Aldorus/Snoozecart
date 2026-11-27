import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, ToastAndroid, View } from 'react-native';

import appJson from './app.json';
import { DevCard } from './src/components/DevCard';
import { ItemCard } from './src/components/ItemCard';
import { SettingsCard } from './src/components/SettingsCard';
import { SetupCard } from './src/components/SetupCard';
import { Body, Button, Card, Muted, Row } from './src/components/ui';
import { formatMoney, hoursOfWork, savedAmount } from './src/format';
import { Onboarding } from './src/Onboarding';
import { colors, space } from './src/theme';
import './src/rules';
import { usePiggy } from './src/usePiggy';

const DEV_MODE_TAPS = 7;

export default function App() {
  const { items, settings, permissions, now, refresh, saveSettings } = usePiggy();

  const ready = items.filter((item) => item.status === 'ready');
  const waiting = items.filter((item) => item.status === 'waiting');
  const history = items.filter((item) => item.status === 'bought' || item.status === 'dropped');
  const saved = savedAmount(items);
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

  if (onboarding) {
    return (
      <View style={styles.screen}>
        <StatusBar style="dark" />
        <Onboarding
          settings={settings}
          permissions={permissions}
          onSaveSettings={saveSettings}
          onPermissionsChange={refresh}
          onDone={() => setOnboarding(false)}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>💤 Snoozecart</Text>
        <Muted>
          {permissions.accessibility
            ? settings.paused
              ? 'Paused. Checkouts are not watched.'
              : 'Watching for checkouts.'
            : 'Not turned on yet.'}
        </Muted>

        <SetupCard permissions={permissions} onChange={refresh} />
        <Row>
          <Button kind="link" label="How Snoozecart works" onPress={() => setOnboarding(true)} />
        </Row>

        {saved > 0 ? (
          <Card>
            <Body>
              You let go of {formatMoney(saved)} so far{hoursOfWork(saved, settings.hourlyRate) ? ` (${hoursOfWork(saved, settings.hourlyRate)})` : ''}.
            </Body>
          </Card>
        ) : null}

        <Card title={`Snoozed (${ready.length + waiting.length})`}>
          {ready.length + waiting.length === 0 ? (
            <Muted>Empty. Next time you reach a checkout, Snoozecart will offer to wait 4, 24 or 48 hours.</Muted>
          ) : null}
          {[...ready, ...waiting].map((item) => (
            <ItemCard key={item.id} item={item} hourlyRate={settings.hourlyRate} now={now} onChange={refresh} />
          ))}
        </Card>

        {history.length > 0 ? (
          <Card title="History">
            {history.map((item) => (
              <ItemCard key={item.id} item={item} hourlyRate={settings.hourlyRate} now={now} onChange={refresh} />
            ))}
          </Card>
        ) : null}

        <SettingsCard settings={settings} onSave={saveSettings} />

        {devMode ? (
          <DevCard settings={settings} permissions={permissions} onSave={saveSettings} onChange={refresh} />
        ) : null}

        <Pressable onPress={tapVersion} accessibilityRole="button" accessibilityLabel="Version">
          <Text style={styles.version}>Snoozecart {appJson.expo.version}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: space(4), paddingTop: space(14), paddingBottom: space(12), gap: space(4) },
  title: { fontSize: 32, fontWeight: '800', color: colors.ink },
  version: { textAlign: 'center', color: colors.muted, fontSize: 13, paddingVertical: space(2) },
});
