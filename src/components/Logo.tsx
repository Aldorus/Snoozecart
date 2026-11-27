import { Moon } from 'lucide-react-native';
import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

/** App mark: a moon in a blue tile, next to the name. */
export function Logo({ subtitle }: { subtitle?: string }) {
  return (
    <View className="flex-row items-center gap-3">
      <View className="size-11 items-center justify-center rounded-xl bg-primary">
        <Icon as={Moon} size={22} className="text-primary-foreground" />
      </View>
      <View className="flex-1">
        <Text className="text-2xl font-bold tracking-tight">Snoozecart</Text>
        {subtitle ? <Text variant="muted">{subtitle}</Text> : null}
      </View>
    </View>
  );
}
