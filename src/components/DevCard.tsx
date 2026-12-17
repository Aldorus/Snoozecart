import { Alert, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import SnoozeCart, { type SnoozeCartSettings } from '../../modules/snoozecart-native';
import rules from '../../rules/checkout-rules.json';
import type { Permissions } from '../useSnoozeCart';
import { ListEditor } from './ListEditor';

type Props = {
  settings: SnoozeCartSettings;
  permissions: Permissions;
  onSave: (settings: SnoozeCartSettings) => void;
  onChange: () => void;
};

/** Tools for tinkering, hidden behind dev mode (tap the version at the bottom 7 times). */
export function DevCard({ settings, permissions, onSave, onChange }: Props) {
  return (
    <Card className="border-dashed">
      <CardHeader>
        <CardTitle>Dev mode</CardTitle>
        <CardDescription>
          Accessibility {permissions.accessibility ? 'on' : 'off'} · notifications{' '}
          {permissions.notifications ? 'on' : 'off'} · {rules.checkoutLabels.length} checkout words,{' '}
          {rules.ignoredSites.length} ignored sites in rules/checkout-rules.json
        </CardDescription>
      </CardHeader>
      <CardContent className="gap-5">
        <View className="gap-3">
          <Text className="font-medium">Try it</Text>
          <Text variant="muted">See the overlay with fake data, or snooze a fake item whose reminder fires in 10 seconds.</Text>
          <View className="flex-row flex-wrap gap-2">
            <Button
              variant="outline"
              onPress={() => {
                if (!SnoozeCart.showTestOverlay()) Alert.alert('Snoozecart is off', 'Turn on the accessibility service first.');
              }}>
              <Text>Show the overlay</Text>
            </Button>
            <Button
              variant="outline"
              onPress={() => {
                SnoozeCart.addTestItem(10);
                onChange();
              }}>
              <Text>Reminder in 10 s</Text>
            </Button>
          </View>
        </View>

        <Separator />

        <View className="gap-3">
          <Text className="font-medium">Extra checkout words</Text>
          <Text variant="muted">Button labels to catch on top of rules/checkout-rules.json.</Text>
          <ListEditor
            values={settings.extraCheckoutLabels}
            onChange={(extraCheckoutLabels) => onSave({ ...settings, extraCheckoutLabels })}
            placeholder="e.g. Acheter maintenant"
          />
        </View>

        <Separator />

        <View className="gap-3">
          <Text className="font-medium">Ignored apps</Text>
          <ListEditor
            values={settings.ignoredPackages}
            onChange={(ignoredPackages) => onSave({ ...settings, ignoredPackages })}
            empty="None yet. Tap “Never in this app” on the overlay to add one."
          />
        </View>
      </CardContent>
    </Card>
  );
}
