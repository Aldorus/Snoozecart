import { useState } from 'react';
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import type { PiggySettings } from '../../modules/piggy-native';
import { colors, space } from '../theme';
import { Button, Card, Chip, Muted, Row } from './ui';

type Props = {
  settings: PiggySettings;
  onSave: (settings: PiggySettings) => void;
};

/** 40 h a week, 52 weeks: turns a yearly salary into an hourly rate. */
const HOURS_PER_YEAR = 2080;

type Period = 'hour' | 'year';

export function SettingsCard({ settings, onSave }: Props) {
  const [rate, setRate] = useState(settings.hourlyRate?.toString() ?? '');
  const [period, setPeriod] = useState<Period>('hour');
  const [newLabel, setNewLabel] = useState('');
  const [newSite, setNewSite] = useState('');

  const toHourly = (text: string, unit: Period): number | null => {
    const value = Number(text.replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0) return null;
    return unit === 'year' ? Math.round((value / HOURS_PER_YEAR) * 100) / 100 : value;
  };

  const saveRate = (text = rate, unit = period) => {
    onSave({ ...settings, hourlyRate: toHourly(text, unit) });
  };

  const switchPeriod = (next: Period) => {
    setPeriod(next);
    saveRate(rate, next);
  };

  const addLabel = () => {
    const label = newLabel.trim();
    if (!label) return;
    onSave({ ...settings, extraCheckoutLabels: [...settings.extraCheckoutLabels, label] });
    setNewLabel('');
  };

  const addSite = () => {
    const site = newSite.trim();
    if (!site) return;
    onSave({ ...settings, ignoredSites: [...settings.ignoredSites, site] });
    setNewSite('');
  };

  return (
    <Card title="Settings">
      <View style={styles.line}>
        <Text style={styles.label}>Pause Snoozecart</Text>
        <Switch
          value={settings.paused}
          onValueChange={(paused) => onSave({ ...settings, paused })}
          trackColor={{ true: colors.accent }}
        />
      </View>

      <Text style={styles.label}>Your pay</Text>
      <Muted>Shows prices as hours of work. Net pay (after tax) feels the most honest. Leave empty to hide.</Muted>
      <Row>
        <Button kind={period === 'hour' ? 'primary' : 'secondary'} label="Per hour" onPress={() => switchPeriod('hour')} />
        <Button kind={period === 'year' ? 'primary' : 'secondary'} label="Per year" onPress={() => switchPeriod('year')} />
      </Row>
      <TextInput
        style={styles.input}
        value={rate}
        onChangeText={setRate}
        onEndEditing={() => saveRate()}
        onSubmitEditing={() => saveRate()}
        keyboardType="decimal-pad"
        placeholder={period === 'year' ? 'e.g. 70000' : 'e.g. 33'}
        placeholderTextColor={colors.muted}
      />
      {settings.hourlyRate ? (
        <Muted>
          Counting {settings.hourlyRate.toFixed(2)} per hour{period === 'year' ? ` (${HOURS_PER_YEAR} h a year)` : ''}.
        </Muted>
      ) : null}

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

      <Text style={styles.label}>Ignored sites</Text>
      <Muted>
        For things that sell out, like concert tickets. Ticketing sites (Ticketmaster, StubHub, Eventbrite, DICE…) are
        already skipped by rules/checkout-rules.json.
      </Muted>
      <Row>
        {settings.ignoredSites.map((site) => (
          <Chip
            key={site}
            label={site}
            onRemove={() => onSave({ ...settings, ignoredSites: settings.ignoredSites.filter((s) => s !== site) })}
          />
        ))}
      </Row>
      <Row>
        <TextInput
          style={[styles.input, styles.grow]}
          value={newSite}
          onChangeText={setNewSite}
          onSubmitEditing={addSite}
          autoCapitalize="none"
          keyboardType="url"
          placeholder="e.g. fnac.com"
          placeholderTextColor={colors.muted}
        />
        <Button kind="secondary" label="Add" onPress={addSite} />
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
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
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
