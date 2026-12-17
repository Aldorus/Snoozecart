import { Check, Clock, Heart, X } from 'lucide-react-native';
import { Alert, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import SnoozeCart, { type SnoozeCartItem } from '../../modules/snoozecart-native';
import { hoursOfWork, timeLeft } from '../format';

type Props = {
  item: SnoozeCartItem;
  hourlyRate: number | null;
  now: number;
  onChange: () => void;
};

/** Runs a native change, then asks the screen to re-read. */
function useAct(onChange: () => void) {
  return (fn: () => void) => () => {
    fn();
    onChange();
  };
}

/** The shop's first letter in a round badge. */
function Avatar({ label, highlighted }: { label: string; highlighted?: boolean }) {
  const letter = label.replace(/^www\./i, '').charAt(0).toUpperCase() || '?';
  return (
    <View className={cn('size-11 items-center justify-center rounded-full', highlighted ? 'bg-primary' : 'bg-secondary')}>
      <Text className={cn('text-lg font-bold', highlighted ? 'text-primary-foreground' : 'text-secondary-foreground')}>
        {letter}
      </Text>
    </View>
  );
}

/** A purchase waiting for its time, or ready to be decided on. */
export function ItemCard({ item, hourlyRate, now, onChange }: Props) {
  const act = useAct(onChange);
  const work = hoursOfWork(item.amount, hourlyRate);
  const ready = item.status === 'ready';
  const progress = Math.min(1, Math.max(0, (now - item.createdAt) / Math.max(1, item.remindAt - item.createdAt)));

  const goBack = () => {
    if (!SnoozeCart.reopenItem(item.id)) Alert.alert('Nowhere to go back to', 'Snoozecart could not find that app or page anymore.');
  };

  return (
    <View className={cn('gap-4 rounded-2xl border bg-card p-4', ready ? 'border-primary' : 'border-border')}>
      <View className="flex-row items-center gap-3">
        <Avatar label={item.label} highlighted={ready} />
        <View className="flex-1">
          <Text className="text-base font-semibold" numberOfLines={1}>
            {item.label}
          </Text>
          {work ? (
            <Text variant="muted" className="text-sm">
              {work}
            </Text>
          ) : null}
        </View>
        <Text className="text-lg font-bold text-primary">{item.price ?? '—'}</Text>
      </View>

      {ready ? (
        <Text className="font-medium text-primary">Time is up: do you still want it?</Text>
      ) : (
        <View className="gap-2">
          <View className="h-1.5 overflow-hidden rounded-full bg-muted">
            <View className="h-full rounded-full bg-primary" style={{ width: `${Math.round(progress * 100)}%` }} />
          </View>
          <View className="flex-row items-center gap-1.5">
            <Icon as={Clock} size={14} className="text-muted-foreground" />
            <Text variant="muted" className="text-sm">
              Reminder in {timeLeft(item.remindAt, now)}
            </Text>
          </View>
        </View>
      )}

      {ready ? (
        <View className="gap-2">
          <Button onPress={goBack}>
            <Text>Go back to checkout</Text>
          </Button>
          <View className="flex-row gap-2">
            <Button className="flex-1" variant="secondary" onPress={act(() => SnoozeCart.setItemStatus(item.id, 'bought'))}>
              <Text>Bought it</Text>
            </Button>
            <Button className="flex-1" variant="outline" onPress={act(() => SnoozeCart.setItemStatus(item.id, 'dropped'))}>
              <Text>{"I don't need it anymore"}</Text>
            </Button>
          </View>
        </View>
      ) : (
        <Button size="sm" variant="outline" onPress={act(() => SnoozeCart.setItemStatus(item.id, 'dropped'))}>
          <Text>{"I don't need it anymore"}</Text>
        </Button>
      )}
    </View>
  );
}

/** Past decisions, as compact rows inside one card. */
export function HistoryList({ items, hourlyRate, onChange }: { items: SnoozeCartItem[]; hourlyRate: number | null; onChange: () => void }) {
  const act = useAct(onChange);
  return (
    <View className="overflow-hidden rounded-2xl border border-border bg-card">
      {items.map((item, i) => {
        const dropped = item.status === 'dropped';
        const work = hoursOfWork(item.amount, hourlyRate);
        return (
          <View key={item.id}>
            {i > 0 ? <Separator /> : null}
            <View className="flex-row items-center gap-3 px-4 py-3">
              <View className={cn('size-8 items-center justify-center rounded-full', dropped ? 'bg-secondary' : 'bg-muted')}>
                <Icon as={dropped ? Heart : Check} size={16} className={dropped ? 'text-primary' : 'text-muted-foreground'} />
              </View>
              <View className="flex-1">
                <Text className="font-medium" numberOfLines={1}>
                  {item.label}
                </Text>
                <Text variant="muted" className="text-xs">
                  {dropped ? 'Let go' : 'Bought'}
                  {work ? ` · ${work.replace('≈ ', '')}` : ''}
                </Text>
              </View>
              <Text className={cn('font-semibold', dropped ? 'text-primary' : 'text-muted-foreground')}>{item.price ?? '—'}</Text>
              <Button size="icon" variant="ghost" accessibilityLabel="Remove" onPress={act(() => SnoozeCart.removeItem(item.id))}>
                <Icon as={X} size={16} className="text-muted-foreground" />
              </Button>
            </View>
          </View>
        );
      })}
    </View>
  );
}
