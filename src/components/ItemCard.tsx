import { Alert, StyleSheet, Text, View } from 'react-native';

import Piggy, { type PiggyItem } from '../../modules/piggy-native';
import { hoursOfWork, timeLeft } from '../format';
import { colors } from '../theme';
import { Button, Muted, Row } from './ui';

type Props = {
  item: PiggyItem;
  hourlyRate: number | null;
  now: number;
  onChange: () => void;
};

/** One thing in the piggy bank, with what you can do with it at its current stage. */
export function ItemCard({ item, hourlyRate, now, onChange }: Props) {
  const work = hoursOfWork(item.amount, hourlyRate);
  const act = (fn: () => void) => () => {
    fn();
    onChange();
  };

  const goBack = () => {
    if (!Piggy.reopenItem(item.id)) Alert.alert('Nowhere to go back to', 'Piggy could not find that app or page anymore.');
  };

  return (
    <View style={styles.item}>
      <Text style={styles.label}>{item.label}</Text>
      <Text style={styles.price}>{[item.price, work].filter(Boolean).join('  ·  ') || 'Price unknown'}</Text>

      {item.status === 'waiting' ? (
        <>
          <Muted>Ready in {timeLeft(item.remindAt, now)}</Muted>
          <Row>
            <Button kind="secondary" label="Let it go" onPress={act(() => Piggy.setItemStatus(item.id, 'dropped'))} />
          </Row>
        </>
      ) : null}

      {item.status === 'ready' ? (
        <>
          <Muted>The wait is over. Still want it?</Muted>
          <Row>
            <Button label="Go back to checkout" onPress={goBack} />
            <Button kind="secondary" label="Bought it" onPress={act(() => Piggy.setItemStatus(item.id, 'bought'))} />
            <Button kind="secondary" label="Let it go" onPress={act(() => Piggy.setItemStatus(item.id, 'dropped'))} />
          </Row>
        </>
      ) : null}

      {item.status === 'bought' || item.status === 'dropped' ? (
        <Row>
          <Muted>{item.status === 'bought' ? 'Bought' : 'Let go 🎉'}</Muted>
          <Button kind="link" label="Remove" onPress={act(() => Piggy.removeItem(item.id))} />
        </Row>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { gap: 6, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border },
  label: { fontSize: 16, fontWeight: '700', color: colors.ink },
  price: { fontSize: 15, color: colors.accent, fontWeight: '600' },
});
