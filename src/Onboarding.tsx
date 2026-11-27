import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { PiggySettings } from '../modules/piggy-native';
import { PayInput } from './components/PayInput';
import { SetupCard } from './components/SetupCard';
import { Body, Button, Card, Muted, Row } from './components/ui';
import { colors, space } from './theme';
import type { Permissions } from './usePiggy';

type Props = {
  settings: PiggySettings;
  permissions: Permissions;
  onSaveSettings: (settings: PiggySettings) => void;
  onPermissionsChange: () => void;
  onDone: () => void;
};

type Step = 'how' | 'privacy' | 'pay' | 'enable';

/** First run: what Snoozecart does, the privacy promise, your pay, then turning it on. */
export function Onboarding({ settings, permissions, onSaveSettings, onPermissionsChange, onDone }: Props) {
  const ready = permissions.accessibility && permissions.notifications;
  // Once Snoozecart is on, there is nothing to turn on: the flow ends on the pay step.
  const steps: Step[] = ready ? ['how', 'privacy', 'pay'] : ['how', 'privacy', 'pay', 'enable'];
  const [step, setStep] = useState<Step>('how');
  const index = Math.max(steps.indexOf(step), 0);
  const isLast = index === steps.length - 1;
  const next = () => (isLast ? onDone() : setStep(steps[index + 1]));
  const back = () => setStep(steps[Math.max(index - 1, 0)]);

  // Coming back from the system settings with everything granted: go straight to the app.
  useEffect(() => {
    if (step === 'enable' && ready) onDone();
  }, [step, ready, onDone]);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>💤 Snoozecart</Text>
      <View style={styles.dots}>
        {steps.map((s, i) => (
          <View key={s} style={[styles.dot, i <= index && styles.dotActive]} />
        ))}
      </View>

      {step === 'how' ? (
        <Card title="Sleep on it before you buy">
          <HowStep n={1} text="You reach a checkout: “Place order”, “Pay now”, “Passer la commande”…" />
          <HowStep n={2} text="Snoozecart covers it with a card showing the price, and what it costs in hours of work." />
          <HowStep n={3} text="You snooze it for 4, 24 or 48 hours. Or tap “Not now” and carry on." />
          <HowStep n={4} text="When the time is up, a notification asks if you still want it." />
          <HowStep n={5} text="One tap takes you back to the checkout. Or you let it go, and it counts as money saved." />
          <Muted>Ticketing sites and anything that sells out are skipped, so you never miss concert tickets.</Muted>
        </Card>
      ) : null}

      {step === 'privacy' ? (
        <Card title="Everything stays on your phone">
          <PrivacyPoint title="No account, no server, no tracking">
            Snoozecart has no login and no analytics. There is nothing on the other end to send data to.
          </PrivacyPoint>
          <PrivacyPoint title="Screens are read, then forgotten">
            To spot checkout buttons, Snoozecart reads the text on screen in memory and drops it right away. It only keeps
            what you choose to snooze: the shop, the price and the page address.
          </PrivacyPoint>
          <PrivacyPoint title="It cannot go online">
            The installed app is built without Android’s internet permission, so Android itself blocks it from connecting
            to anything. Your pay is only used to count hours.
          </PrivacyPoint>
          <PrivacyPoint title="No cloud backup">
            Its data is excluded from Android backups. Uninstall the app and it is gone.
          </PrivacyPoint>
          <Muted>
            While you are tinkering with the development build, the app also talks to the dev server on your computer to
            load its code.
          </Muted>
        </Card>
      ) : null}

      {step === 'pay' ? (
        <Card title="Your net pay">
          <Body>
            Enter what you actually take home, after tax. Snoozecart turns each price into hours of work: “≈ 3.5 h of work” hits harder
            than “$120”.
          </Body>
          <PayInput
            hourlyRate={settings.hourlyRate}
            onChange={(hourlyRate) => onSaveSettings({ ...settings, hourlyRate })}
          />
          <Muted>Optional. You can change it later in the settings.</Muted>
        </Card>
      ) : null}

      {step === 'enable' ? <SetupCard permissions={permissions} onChange={onPermissionsChange} /> : null}

      <Row>
        {index > 0 ? <Button kind="link" label="Back" onPress={back} /> : null}
        <View style={styles.spacer} />
        {step === 'enable' ? (
          <Button kind="link" label="Later" onPress={onDone} />
        ) : (
          <Button label={nextLabel(step, isLast, settings.hourlyRate)} onPress={next} />
        )}
      </Row>
    </ScrollView>
  );
}

function nextLabel(step: Step, isLast: boolean, hourlyRate: number | null) {
  if (step === 'pay' && !hourlyRate) return isLast ? 'Skip and start' : 'Skip';
  return isLast ? 'Start' : 'Next';
}

function HowStep({ n, text }: { n: number; text: string }) {
  return (
    <View style={styles.howStep}>
      <Text style={styles.howNumber}>{n}</Text>
      <Text style={styles.howText}>{text}</Text>
    </View>
  );
}

function PrivacyPoint({ title, children }: { title: string; children: string }) {
  return (
    <View style={styles.point}>
      <Text style={styles.pointTitle}>🔒 {title}</Text>
      <Muted>{children}</Muted>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: space(4), paddingTop: space(14), paddingBottom: space(12), gap: space(4) },
  title: { fontSize: 32, fontWeight: '800', color: colors.ink },
  dots: { flexDirection: 'row', gap: space(2) },
  dot: { width: 28, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.accent },
  howStep: { flexDirection: 'row', gap: space(3), alignItems: 'flex-start' },
  howNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.accentSoft,
    color: colors.accent,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 26,
  },
  howText: { flex: 1, fontSize: 15, lineHeight: 21, color: colors.ink },
  point: { gap: space(1) },
  pointTitle: { fontSize: 15, fontWeight: '700', color: colors.ink },
  spacer: { flex: 1 },
});
