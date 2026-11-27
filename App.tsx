import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import Piggy from './modules/piggy-native';
import { ItemCard } from './src/components/ItemCard';
import { SettingsCard } from './src/components/SettingsCard';
import { SetupCard } from './src/components/SetupCard';
import { Body, Button, Card, Muted, Row } from './src/components/ui';
import { formatMoney, hoursOfWork, savedAmount } from './src/format';
import { Onboarding } from './src/Onboarding';
import { colors, space } from './src/theme';
import './src/rules';
import { usePiggy } from './src/usePiggy';

export default function App() {
  const { items, settings, permissions, now, refresh, saveSettings } = usePiggy();

  const ready = items.filter((item) => item.status === 'ready');
  const waiting = items.filter((item) => item.status === 'waiting');
  const history = items.filter((item) => item.status === 'bought' || item.status === 'dropped');
  const saved = savedAmount(items);
  // Shown until Snoozecart is turned on, and again from "How it works".
  const [onboarding, setOnboarding] = useState(!permissions.accessibility);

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

        <Card title="Try it">
          <Muted>Handy while tinkering: see the overlay or a reminder without going shopping.</Muted>
          <Row>
            <Button
              kind="secondary"
              label="Show the overlay"
              onPress={() => {
                if (!Piggy.showTestOverlay()) Alert.alert('Snoozecart is off', 'Turn on the accessibility service first.');
              }}
            />
            <Button
              kind="secondary"
              label="Reminder in 10 s"
              onPress={() => {
                Piggy.addTestItem(10);
                refresh();
              }}
            />
          </Row>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: space(4), paddingTop: space(14), paddingBottom: space(12), gap: space(4) },
  title: { fontSize: 32, fontWeight: '800', color: colors.ink },
});
