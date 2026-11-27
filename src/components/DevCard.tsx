import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput } from 'react-native';

import Piggy, { type PiggySettings } from '../../modules/piggy-native';
import rules from '../../rules/checkout-rules.json';
import { colors, space } from '../theme';
import type { Permissions } from '../usePiggy';
import { Button, Card, Chip, Muted, Row } from './ui';

type Props = {
  settings: PiggySettings;
  permissions: Permissions;
  onSave: (settings: PiggySettings) => void;
  onChange: () => void;
};

/** Tools for tinkering, hidden behind dev mode (tap the version at the bottom 7 times). */
export function DevCard({ settings, permissions, onSave, onChange }: Props) {
  const [newLabel, setNewLabel] = useState('');

  const addLabel = () => {
    const label = newLabel.trim();
    if (!label) return;
    onSave({ ...settings, extraCheckoutLabels: [...settings.extraCheckoutLabels, label] });
    setNewLabel('');
  };

  return (
    <Card title="Dev mode">
      <Muted>
        Accessibility {permissions.accessibility ? 'on' : 'off'} · notifications {permissions.notifications ? 'on' : 'off'} ·{' '}
        {rules.checkoutLabels.length} checkout words, {rules.ignoredSites.length} ignored sites in rules/checkout-rules.json
      </Muted>

      <Text style={styles.label}>Try it</Text>
      <Muted>See the overlay with fake data, or snooze a fake item whose reminder fires in 10 seconds.</Muted>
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
            onChange();
          }}
        />
      </Row>

      <Text style={styles.label}>Extra checkout words</Text>
      <Muted>Button labels to catch on top of rules/checkout-rules.json.</Muted>
      <Row>
        {settings.extraCheckoutLabels.map((label) => (
          <Chip
            key={label}
            label={label}
            onRemove={() =>
              onSave({ ...settings, extraCheckoutLabels: settings.extraCheckoutLabels.filter((l) => l !== label) })
            }
          />
        ))}
      </Row>
      <Row>
        <TextInput
          style={[styles.input, styles.grow]}
          value={newLabel}
          onChangeText={setNewLabel}
          onSubmitEditing={addLabel}
          placeholder="e.g. Acheter maintenant"
          placeholderTextColor={colors.muted}
        />
        <Button kind="secondary" label="Add" onPress={addLabel} />
      </Row>

      <Text style={styles.label}>Ignored apps</Text>
      {settings.ignoredPackages.length === 0 ? (
        <Muted>None yet. Tap “Never in this app” on the overlay to add one, for example in a ticketing app.</Muted>
      ) : (
        <Row>
          {settings.ignoredPackages.map((pkg) => (
            <Chip
              key={pkg}
              label={pkg}
              onRemove={() => onSave({ ...settings, ignoredPackages: settings.ignoredPackages.filter((p) => p !== pkg) })}
            />
          ))}
        </Row>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 15, fontWeight: '600', color: colors.ink, marginTop: space(1) },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: space(3),
    paddingVertical: space(2.5),
    fontSize: 15,
    color: colors.ink,
  },
  grow: { flex: 1, minWidth: 160 },
});
