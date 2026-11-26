import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, space } from '../theme';

/** Small building blocks so the screens read like a list of sections. */

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={styles.card}>
      {title ? <Text style={styles.cardTitle}>{title}</Text> : null}
      {children}
    </View>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'link';
};

export function Button({ label, onPress, kind = 'primary' }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles[kind], pressed && styles.pressed]}>
      <Text style={[styles.buttonLabel, kind !== 'primary' && styles.buttonLabelAlt]}>{label}</Text>
    </Pressable>
  );
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>;
}

export function Body({ children }: { children: ReactNode }) {
  return <Text style={styles.body}>{children}</Text>;
}

export function Row({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

export function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${label}`} onPress={onRemove} style={styles.chip}>
      <Text style={styles.chipLabel}>{label} ✕</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space(5),
    gap: space(3),
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.ink },
  body: { fontSize: 15, lineHeight: 21, color: colors.ink },
  muted: { fontSize: 14, lineHeight: 19, color: colors.muted },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2), alignItems: 'center' },
  button: {
    borderRadius: 14,
    paddingVertical: space(3),
    paddingHorizontal: space(4),
    alignItems: 'center',
  },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.accentSoft },
  link: { paddingHorizontal: space(1) },
  pressed: { opacity: 0.7 },
  buttonLabel: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  buttonLabelAlt: { color: colors.accent },
  chip: {
    backgroundColor: colors.accentSoft,
    borderRadius: 999,
    paddingVertical: space(1.5),
    paddingHorizontal: space(3),
  },
  chipLabel: { color: colors.ink, fontSize: 14 },
});
