import { CloudOff, EyeOff, type LucideIcon, ShieldCheck, WifiOff } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import type { PiggySettings } from '../modules/piggy-native';
import { Logo } from './components/Logo';
import { PayInput } from './components/PayInput';
import { SetupCard } from './components/SetupCard';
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
            <HowStep n={1} text="You reach a checkout: “Place order”, “Pay now”, “Passer la commande”…" />
            <HowStep n={2} text="Snoozecart covers it with a card showing the price, and what it costs in hours of work." />
            <HowStep n={3} text="You snooze it for 4, 24 or 48 hours. Or tap “Not now” and carry on." />
            <HowStep n={4} text="When the time is up, a notification asks if you still want it." />
            <HowStep n={5} text="One tap takes you back to the checkout. Or you let it go, and it counts as money saved." />
            <Text variant="muted">Ticketing sites and anything that sells out are skipped, so you never miss concert tickets.</Text>
          </CardContent>
        </Card>
      ) : null}

      {step === 'privacy' ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Everything stays on your phone</CardTitle>
            <CardDescription>Not a promise in a privacy policy: the app is built so it cannot leak.</CardDescription>
          </CardHeader>
          <CardContent className="gap-5">
            <PrivacyPoint icon={ShieldCheck} title="No account, no server, no tracking">
              Snoozecart has no login and no analytics. There is nothing on the other end to send data to.
            </PrivacyPoint>
            <PrivacyPoint icon={EyeOff} title="Screens are read, then forgotten">
              To spot checkout buttons, Snoozecart reads the text on screen in memory and drops it right away. It only
              keeps what you choose to snooze: the shop, the price and the page address.
            </PrivacyPoint>
            <PrivacyPoint icon={WifiOff} title="It cannot go online">
              The installed app is built without Android’s internet permission, so Android itself blocks it from
              connecting to anything. Your pay is only used to count hours.
            </PrivacyPoint>
            <PrivacyPoint icon={CloudOff} title="No cloud backup">
              Its data is excluded from Android backups. Uninstall the app and it is gone.
            </PrivacyPoint>
            <Text variant="muted">
              While you are tinkering with the development build, the app also talks to the dev server on your computer to
              load its code.
            </Text>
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
