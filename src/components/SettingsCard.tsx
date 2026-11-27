import { useState } from 'react';
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import type { PiggySettings } from '../../modules/piggy-native';
import { colors, space } from '../theme';
import { PayInput } from './PayInput';
import { Button, Card, Chip, Muted, Row } from './ui';

type Props = {
  settings: PiggySettings;
  onSave: (settings: PiggySettings) => void;
};

export function SettingsCard({ settings, onSave }: Props) {
  const [newSite, setNewSite] = useState('');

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

      <Text style={styles.label}>Your net pay</Text>
      <Muted>What you take home after tax. Shows prices as hours of work. Leave empty to hide.</Muted>
      <PayInput hourlyRate={settings.hourlyRate} onChange={(hourlyRate) => onSave({ ...settings, hourlyRate })} />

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
