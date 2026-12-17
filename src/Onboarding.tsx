import { EyeOff, type LucideIcon, ShieldCheck, WifiOff } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import type { SnoozeCartSettings } from '../modules/snoozecart-native';
import { Logo } from './components/Logo';
import { PayInput } from './components/PayInput';
import { SetupCard } from './components/SetupCard';
import type { Permissions } from './useSnoozeCart';

type Props = {
  settings: SnoozeCartSettings;
  permissions: Permissions;
  onSaveSettings: (settings: SnoozeCartSettings) => void;
  onPermissionsChange: () => void;
  onDone: () => void;
  /** Reopened from the "?" button: just the explanations, without the pay step. */
  recap?: boolean;
};

type Step = 'how' | 'privacy' | 'pay' | 'enable';

/** First run: what Snoozecart does, the privacy promise, your pay, then turning it on. */
export function Onboarding({ settings, permissions, onSaveSettings, onPermissionsChange, onDone, recap = false }: Props) {
  const ready = permissions.accessibility && permissions.notifications;
  // Once Snoozecart is on, there is nothing to turn on: the flow ends on the pay step.
  const steps: Step[] = [
    'how',
    'privacy',
    ...(recap ? [] : (['pay'] as const)),
    ...(ready ? [] : (['enable'] as const)),
  ];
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
    <ScrollView contentContainerClassName="gap-6 px-4 pb-12 pt-16">
      <Logo />
      <View className="flex-row gap-2">
        {steps.map((s, i) => (
          <View key={s} className={cn('h-1.5 flex-1 rounded-full', i <= index ? 'bg-primary' : 'bg-muted')} />
        ))}
      </View>

      {step === 'how' ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Sleep on it before you buy</CardTitle>
            <CardDescription>Snoozecart puts a pause between you and the “Pay” button.</CardDescription>
          </CardHeader>
          <CardContent className="gap-4">
            <HowStep n={1} text="At a checkout, a card shows the price and what it costs in hours of work." />
            <HowStep n={2} text="Snooze it for 4, 24 or 48 hours, or tap “Not now” and carry on." />
            <HowStep n={3} text="When time is up, a notification asks if you still want it. One tap returns to the checkout, or you let it go and it counts as money saved." />
            <Text variant="muted">Ticketing sites and anything that sells out are skipped.</Text>
          </CardContent>
        </Card>
      ) : null}

      {step === 'privacy' ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Everything stays on your phone</CardTitle>
            <CardDescription>The app is built so it cannot leak.</CardDescription>
          </CardHeader>
          <CardContent className="gap-5">
            <PrivacyPoint icon={ShieldCheck} title="No account, no tracking">
              No login, no analytics, no server to send data to.
            </PrivacyPoint>
            <PrivacyPoint icon={EyeOff} title="Screens are read, then forgotten">
              Screen text is read in memory to spot checkout buttons. Only what you snooze is kept: shop, price and page.
            </PrivacyPoint>
            <PrivacyPoint icon={WifiOff} title="It cannot go online">
              The app has no internet permission, so Android itself blocks it. No cloud backup either.
            </PrivacyPoint>
          </CardContent>
        </Card>
      ) : null}

      {step === 'pay' ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Your net pay</CardTitle>
            <CardDescription>
              What you actually take home, after tax. “≈ 3.5 h of work” hits harder than “$120”.
            </CardDescription>
          </CardHeader>
          <CardContent className="gap-3">
            <PayInput hourlyRate={settings.hourlyRate} onChange={(hourlyRate) => onSaveSettings({ ...settings, hourlyRate })} />
            <Text variant="muted">Optional. You can change it later in the settings.</Text>
          </CardContent>
        </Card>
      ) : null}

      {step === 'enable' ? <SetupCard permissions={permissions} onChange={onPermissionsChange} /> : null}

      <View className="flex-row items-center gap-2">
        {index > 0 ? (
          <Button variant="ghost" onPress={back}>
            <Text>Back</Text>
          </Button>
        ) : null}
        <View className="flex-1" />
        {step === 'enable' ? (
          <Button variant="ghost" onPress={onDone}>
            <Text>Later</Text>
          </Button>
        ) : (
          <Button size="lg" onPress={next}>
            <Text>{nextLabel(step, isLast, settings.hourlyRate)}</Text>
          </Button>
        )}
      </View>
    </ScrollView>
  );
}

function nextLabel(step: Step, isLast: boolean, hourlyRate: number | null) {
  if (step === 'pay' && !hourlyRate) return isLast ? 'Skip and start' : 'Skip';
  return isLast ? 'Start' : 'Next';
}

function HowStep({ n, text }: { n: number; text: string }) {
  return (
    <View className="flex-row items-start gap-3">
      <View className="size-7 items-center justify-center rounded-full bg-secondary">
        <Text className="text-sm font-bold text-secondary-foreground">{n}</Text>
      </View>
      <Text className="flex-1 leading-6">{text}</Text>
    </View>
  );
}

function PrivacyPoint({ icon, title, children }: { icon: LucideIcon; title: string; children: string }) {
  return (
    <View className="flex-row items-start gap-3">
      <View className="size-9 items-center justify-center rounded-lg bg-secondary">
        <Icon as={icon} size={18} className="text-secondary-foreground" />
      </View>
      <View className="flex-1 gap-1">
        <Text className="font-semibold">{title}</Text>
        <Text variant="muted">{children}</Text>
      </View>
    </View>
  );
}
