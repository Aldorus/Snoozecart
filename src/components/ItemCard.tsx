import { Clock } from 'lucide-react-native';
import { Alert, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import Piggy, { type PiggyItem } from '../../modules/piggy-native';
import { hoursOfWork, timeLeft } from '../format';

type Props = {
  item: PiggyItem;
  hourlyRate: number | null;
  now: number;
  onChange: () => void;
};

/** One snoozed purchase, with what you can do with it at its current stage. */
export function ItemCard({ item, hourlyRate, now, onChange }: Props) {
  const work = hoursOfWork(item.amount, hourlyRate);
  const act = (fn: () => void) => () => {
    fn();
    onChange();
  };

  const goBack = () => {
    if (!Piggy.reopenItem(item.id)) Alert.alert('Nowhere to go back to', 'Snoozecart could not find that app or page anymore.');
  };

  return (
    <View className="gap-3 border-t border-border py-4 first:border-t-0">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-1">
          <Text className="text-base font-semibold">{item.label}</Text>
          <Text className="font-medium text-primary">{item.price ?? 'Price unknown'}</Text>
          {work ? <Text variant="muted">{work}</Text> : null}
        </View>
        <StatusBadge item={item} now={now} />
      </View>

      {item.status === 'waiting' ? (
        <View className="flex-row gap-2">
          <Button size="sm" variant="ghost" onPress={act(() => Piggy.setItemStatus(item.id, 'dropped'))}>
            <Text>Let it go</Text>
          </Button>
        </View>
      ) : null}

      {item.status === 'ready' ? (
        <View className="flex-row flex-wrap gap-2">
          <Button size="sm" onPress={goBack}>
            <Text>Go back to checkout</Text>
          </Button>
          <Button size="sm" variant="secondary" onPress={act(() => Piggy.setItemStatus(item.id, 'bought'))}>
            <Text>Bought it</Text>
          </Button>
          <Button size="sm" variant="ghost" onPress={act(() => Piggy.setItemStatus(item.id, 'dropped'))}>
            <Text>Let it go</Text>
          </Button>
        </View>
      ) : null}

      {item.status === 'bought' || item.status === 'dropped' ? (
        <View className="flex-row">
          <Button size="sm" variant="ghost" onPress={act(() => Piggy.removeItem(item.id))}>
            <Text>Remove</Text>
          </Button>
        </View>
      ) : null}
    </View>
  );
}

function StatusBadge({ item, now }: { item: PiggyItem; now: number }) {
  switch (item.status) {
    case 'waiting':
      return (
        <Badge variant="secondary" className="flex-row items-center gap-1">
          <Icon as={Clock} size={12} />
          <Text>{timeLeft(item.remindAt, now)}</Text>
        </Badge>
      );
    case 'ready':
      return (
        <Badge>
          <Text>Decide now</Text>
        </Badge>
      );
    case 'bought':
      return (
        <Badge variant="outline">
          <Text>Bought</Text>
        </Badge>
      );
    case 'dropped':
      return (
        <Badge variant="outline">
          <Text>Let go 🎉</Text>
        </Badge>
      );
  }
}
