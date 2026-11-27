import { View } from 'react-native';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import type { PiggySettings } from '../../modules/piggy-native';
import { ListEditor } from './ListEditor';
import { PayInput } from './PayInput';

type Props = {
  settings: PiggySettings;
  onSave: (settings: PiggySettings) => void;
};

export function SettingsCard({ settings, onSave }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Settings</CardTitle>
      </CardHeader>
      <CardContent className="gap-5">
        <View className="flex-row items-center justify-between gap-4">
          <View className="flex-1 gap-1">
            <Text className="font-medium">Pause Snoozecart</Text>
            <Text variant="muted">Stop watching checkouts for now.</Text>
          </View>
          <Switch checked={settings.paused} onCheckedChange={(paused) => onSave({ ...settings, paused })} />
        </View>

        <Separator />

        <View className="gap-3">
          <View className="gap-1">
            <Text className="font-medium">Your net pay</Text>
            <Text variant="muted">What you take home after tax. Shows prices as hours of work. Leave empty to hide.</Text>
          </View>
          <PayInput hourlyRate={settings.hourlyRate} onChange={(hourlyRate) => onSave({ ...settings, hourlyRate })} />
        </View>

        <Separator />

        <View className="gap-3">
          <View className="gap-1">
            <Text className="font-medium">Ignored sites</Text>
            <Text variant="muted">
              For things that sell out, like concert tickets. Ticketing sites (Ticketmaster, StubHub, Eventbrite, DICE…)
              are already skipped.
            </Text>
          </View>
          <ListEditor
            values={settings.ignoredSites}
            onChange={(ignoredSites) => onSave({ ...settings, ignoredSites })}
            placeholder="e.g. fnac.com"
            url
          />
        </View>
      </CardContent>
    </Card>
  );
}
