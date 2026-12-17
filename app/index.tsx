import { Redirect, useRouter } from 'expo-router';
import { HelpCircle, Hourglass, PiggyBank, Settings } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useApp } from '../src/AppContext';
import { HistoryList, ItemCard } from '../src/components/ItemCard';
import { Logo } from '../src/components/Logo';
import { SetupCard } from '../src/components/SetupCard';
import { formatMoney, hoursOfWork, savedAmount } from '../src/format';

export default function Home() {
  const router = useRouter();
  const { items, settings, permissions, now, refresh, needsOnboarding } = useApp();

  // First launch, before Snoozecart is turned on: start with the onboarding.
  if (needsOnboarding) return <Redirect href="/onboarding" />;

  const ready = items.filter((item) => item.status === 'ready');
  const waiting = items.filter((item) => item.status === 'waiting');
  const active = [...ready, ...waiting];
  const history = items.filter((item) => item.status === 'bought' || item.status === 'dropped');
  const saved = savedAmount(items);
  const savedHours = hoursOfWork(saved, settings.hourlyRate);

  const status = !permissions.accessibility
    ? 'Not turned on yet'
    : settings.paused
      ? 'Paused'
      : 'Watching for checkouts';

  return (
    <ScrollView contentContainerClassName="gap-5 px-4 pb-12 pt-16">
      <View className="flex-row items-center gap-2">
        <View className="flex-1">
          <Logo subtitle={status} />
        </View>
        <Button variant="ghost" size="icon" accessibilityLabel="Settings" onPress={() => router.push('/settings')}>
          <Icon as={Settings} size={20} className="text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" accessibilityLabel="How Snoozecart works" onPress={() => router.push({ pathname: '/onboarding', params: { recap: '1' } })}>
          <Icon as={HelpCircle} size={20} className="text-muted-foreground" />
        </Button>
      </View>

      <SetupCard permissions={permissions} onChange={refresh} />

      {saved > 0 ? (
        <Card className="border-transparent bg-primary">
          <CardContent className="flex-row items-center gap-4">
            <Icon as={PiggyBank} size={32} className="text-primary-foreground" />
            <View className="flex-1">
              <Text className="text-3xl font-bold text-primary-foreground">{formatMoney(saved)}</Text>
              <Text className="text-primary-foreground/80">
                Not spent so far{savedHours ? `, ${savedHours.replace('≈ ', '')}` : ''}
              </Text>
            </View>
          </CardContent>
        </Card>
      ) : null}

      <SectionTitle>{active.length > 0 ? `Snoozed · ${active.length}` : 'Snoozed'}</SectionTitle>
      {active.length === 0 ? (
        <View className="items-center gap-3 rounded-2xl border border-dashed border-border p-10">
          <Icon as={Hourglass} size={28} className="text-muted-foreground" />
          <Text className="text-center font-medium">Nothing snoozed yet</Text>
          <Text variant="muted" className="text-center">
            Next time you reach a checkout, Snoozecart will offer to wait 4, 24 or 48 hours.
          </Text>
        </View>
      ) : (
        <View className="gap-3">
          {active.map((item) => (
            <ItemCard key={item.id} item={item} hourlyRate={settings.hourlyRate} now={now} onChange={refresh} />
          ))}
        </View>
      )}

      {history.length > 0 ? (
        <>
          <SectionTitle>History</SectionTitle>
          <HistoryList items={history} hourlyRate={settings.hourlyRate} onChange={refresh} />
        </>
      ) : null}
    </ScrollView>
  );
}

function SectionTitle({ children }: { children: string }) {
  return <Text className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{children}</Text>;
}
