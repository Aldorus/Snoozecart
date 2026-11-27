import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { colors, space } from '../theme';
import { Button, Muted, Row } from './ui';

/** 40 h a week, 52 weeks: turns a yearly salary into an hourly rate. */
export const HOURS_PER_YEAR = 2080;

type Period = 'hour' | 'year';

type Props = {
  hourlyRate: number | null;
  onChange: (hourlyRate: number | null) => void;
};

/** Net pay (after tax), typed per hour or per year, saved as an hourly rate. Used in onboarding and settings. */
export function PayInput({ hourlyRate, onChange }: Props) {
  const [text, setText] = useState(hourlyRate?.toString() ?? '');
  const [period, setPeriod] = useState<Period>('hour');

  const save = (value = text, unit = period) => onChange(toHourly(value, unit));

  const switchPeriod = (next: Period) => {
    setPeriod(next);
    save(text, next);
  };

  return (
    <>
      <Row>
        <Button kind={period === 'hour' ? 'primary' : 'secondary'} label="Net per hour" onPress={() => switchPeriod('hour')} />
        <Button kind={period === 'year' ? 'primary' : 'secondary'} label="Net per year" onPress={() => switchPeriod('year')} />
      </Row>
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={setText}
        onEndEditing={() => save()}
        onSubmitEditing={() => save()}
        keyboardType="decimal-pad"
        placeholder={period === 'year' ? 'Net per year, e.g. 70000' : 'Net per hour, e.g. 33'}
        placeholderTextColor={colors.muted}
      />
      {hourlyRate ? (
        <Muted>
          Counting {hourlyRate.toFixed(2)} net per hour{period === 'year' ? ` (${HOURS_PER_YEAR} h a year)` : ''}.
        </Muted>
      ) : null}
    </>
  );
}

function toHourly(text: string, unit: Period): number | null {
  const value = Number(text.replace(/\s/g, '').replace(',', '.'));
  if (!Number.isFinite(value) || value <= 0) return null;
  return unit === 'year' ? Math.round((value / HOURS_PER_YEAR) * 100) / 100 : value;
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: space(3),
    paddingVertical: space(2.5),
    fontSize: 15,
    color: colors.ink,
  },
});
