import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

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

  // Switching the unit converts what is typed, so the hourly rate itself does not change.
  const switchPeriod = (next: Period) => {
    if (next === period) return;
    const hourly = toHourly(text, period);
    setPeriod(next);
    if (hourly !== null) setText(String(next === 'year' ? Math.round(hourly * HOURS_PER_YEAR) : hourly));
  };

  const edit = (value: string) => {
    setText(value);
    save(value);
  };

  return (
    <View className="gap-3">
      {/* Segmented control: two buttons in a muted track. */}
      <View className="flex-row rounded-lg bg-muted p-1">
        {(['hour', 'year'] as const).map((p) => (
          <Button
            key={p}
            variant={period === p ? 'outline' : 'ghost'}
            size="sm"
            className={cn('flex-1', period === p && 'border-transparent bg-card')}
            onPress={() => switchPeriod(p)}>
            <Text>{p === 'hour' ? 'Net per hour' : 'Net per year'}</Text>
          </Button>
        ))}
      </View>
      <Input
        value={text}
        onChangeText={edit}
        keyboardType="decimal-pad"
        placeholder={period === 'year' ? 'Net per year, e.g. 70000' : 'Net per hour, e.g. 33'}
      />
      {hourlyRate ? (
        <Text variant="muted">
          Counting {hourlyRate.toFixed(2)} net per hour{period === 'year' ? ` (${HOURS_PER_YEAR} h a year)` : ''}.
        </Text>
      ) : null}
    </View>
  );
}

function toHourly(text: string, unit: Period): number | null {
  const value = Number(text.replace(/\s/g, '').replace(',', '.'));
  if (!Number.isFinite(value) || value <= 0) return null;
  return unit === 'year' ? Math.round((value / HOURS_PER_YEAR) * 100) / 100 : value;
}
