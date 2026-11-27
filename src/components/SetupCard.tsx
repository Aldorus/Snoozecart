import { useState } from 'react';
import { PermissionsAndroid } from 'react-native';

import Piggy from '../../modules/piggy-native';
import type { Permissions } from '../usePiggy';
import { Body, Button, Card, Muted } from './ui';

type Props = {
  permissions: Permissions;
  onChange: () => void;
};

/**
 * Turning Piggy on. The disclosure comes first and needs an explicit "I agree" before we send the
 * user to the accessibility settings (Google Play requires this order for accessibility services).
 */
export function SetupCard({ permissions, onChange }: Props) {
  const [agreed, setAgreed] = useState(false);

  if (!permissions.accessibility) {
    if (!agreed) {
      return (
        <Card title="What Snoozecart reads">
          <Body>
            Snoozecart uses Android’s accessibility service to read the text on the screen of the app you are using, so it
            can spot buttons like “Checkout”, “Place order” or “Payer”.
          </Body>
          <Body>
            Screen text is only looked at on your phone and is never sent anywhere. Snoozecart only saves what you snooze: the shop, the price and the page address.
          </Body>
          <Button label="I agree" onPress={() => setAgreed(true)} />
        </Card>
      );
    }
    return (
      <Card title="Turn Snoozecart on">
        <Body>In the accessibility settings, open “Installed apps” (or “Downloaded apps”), then Snoozecart, and turn it on.</Body>
        <Button label="Open accessibility settings" onPress={() => Piggy.openAccessibilitySettings()} />
        <Muted>
          Switch greyed out? Android blocks this for apps installed outside the Play Store. Open Snoozecart’s app info, tap ⋮
          in the corner, choose “Allow restricted settings”, then try again.
        </Muted>
        <Button kind="secondary" label="Open app info" onPress={() => Piggy.openAppDetails()} />
      </Card>
    );
  }

  if (!permissions.notifications) {
    return (
      <Card title="Allow reminders">
        <Body>Snoozecart needs notifications to tell you when the wait is over.</Body>
        <Button
          label="Allow notifications"
          onPress={async () => {
            const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
            // Once refused twice, Android stops asking: send the user to the app settings instead.
            if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) Piggy.openAppDetails();
            onChange();
          }}
        />
      </Card>
    );
  }

  return null;
}
