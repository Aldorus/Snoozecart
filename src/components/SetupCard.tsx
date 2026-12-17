import { useState } from 'react';
import { PermissionsAndroid } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import SnoozeCart from '../../modules/snoozecart-native';
import type { Permissions } from '../useSnoozeCart';

type Props = {
  permissions: Permissions;
  onChange: () => void;
};

/**
 * Turning Snoozecart on. The disclosure comes first and needs an explicit "I agree" before we send
 * the user to the accessibility settings (Google Play requires this order for accessibility services).
 */
export function SetupCard({ permissions, onChange }: Props) {
  const [agreed, setAgreed] = useState(false);

  if (!permissions.accessibility) {
    if (!agreed) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>What Snoozecart reads</CardTitle>
          </CardHeader>
          <CardContent className="gap-3">
            <Text>
              Snoozecart uses Android’s accessibility service to read the text on the screen of the app you are using, so
              it can spot buttons like “Checkout”, “Place order” or “Payer”.
            </Text>
            <Text variant="muted">
              Screen text is only looked at on your phone and is never sent anywhere. Snoozecart only saves what you
              snooze: the shop, the price and the page address.
            </Text>
          </CardContent>
          <CardFooter>
            <Button className="flex-1" onPress={() => setAgreed(true)}>
              <Text>I agree</Text>
            </Button>
          </CardFooter>
        </Card>
      );
    }
    return (
      <Card>
        <CardHeader>
          <CardTitle>Turn Snoozecart on</CardTitle>
          <CardDescription>
            In the accessibility settings, open “Installed apps” (or “Downloaded apps”), then Snoozecart, and turn it on.
          </CardDescription>
        </CardHeader>
        <CardContent className="gap-3">
          <Button onPress={() => SnoozeCart.openAccessibilitySettings()}>
            <Text>Open accessibility settings</Text>
          </Button>
          <Text variant="muted">
            Switch greyed out? Android blocks this for apps installed outside the Play Store. Open Snoozecart’s app info,
            tap ⋮ in the corner, choose “Allow restricted settings”, then try again.
          </Text>
          <Button variant="outline" onPress={() => SnoozeCart.openAppDetails()}>
            <Text>Open app info</Text>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!permissions.notifications) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Allow reminders</CardTitle>
          <CardDescription>Snoozecart needs notifications to tell you when the snooze is over.</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button
            className="flex-1"
            onPress={async () => {
              const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
              // Once refused twice, Android stops asking: send the user to the app settings instead.
              if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) SnoozeCart.openAppDetails();
              onChange();
            }}>
            <Text>Allow notifications</Text>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return null;
}
