# 💤 Snoozecart

_Formerly Piggy: renamed everywhere, including the Android package (`app.snoozecart`) and the Expo slug (`snoozecart`)._

An Android app that steps in when you reach a checkout. It spots buttons like **Checkout**, **Place order** or **Payer**, covers the screen with a card, and offers to snooze the purchase for **4, 24 or 48 hours**. When the time is up, a notification brings you back to the checkout, or lets you drop it.

Everything stays on the phone: no account, no network calls.

Built with Expo. The part React Native cannot do on its own (reading other apps' screens, drawing over them, scheduling the reminder) is a small local Expo module in Kotlin.

## How it fits together

```
app/, src/                          Expo Router screens (home, settings, onboarding) and their components
components/ui/                      React Native Reusables components (shadcn/ui for RN), yours to edit
global.css, tailwind.config.js      The palette (CSS variables, light and dark) and Tailwind setup for NativeWind
modules/snoozecart-native/               Local Expo module (autolinked, no config plugin needed)
  src/SnoozeCartNativeModule.ts          Typed JS API of the native side
  android/src/main/java/app/snoozecart/core/
    SnoozeCartNativeModule.kt            Functions callable from JS
    service/SnoozeCartAccessibilityService.kt   Reads the screen, decides, shows the overlay
    detection/CheckoutDetector.kt   The matching logic (pure Kotlin, unit tested)
    overlay/SnoozeCartOverlay.kt         The card drawn over the checkout (plain Android views)
    reminders/                      Alarm + notification + "Let it go" action + reboot handling
    data/SnoozeCartStore.kt              Items and settings, as JSON in SharedPreferences
  android/src/main/AndroidManifest.xml   Service, receivers and permissions, merged into the app
rules/checkout-rules.json           The words SnoozeCart looks for. Sent by the JS app at startup (src/rules.ts).
```

The overlay is native because it lives in the accessibility service's own window, which keeps working when the React Native app is closed. JS reads the same store when you open the app.

### How a checkout is detected

`CheckoutDetector.kt`, in this order:

1. **Browser address** looks like a checkout or payment page (`checkoutUrlPatterns`). Chrome often shows only the domain, so this is a bonus, not the main signal.
2. **A button** whose label is one of `checkoutLabels`, or that label followed by an amount (`Payer 12,99 €`), **on a screen that shows a price**. Without a price, a label like "Pay" is ignored. Cart pages and toolbar "Cart" icons never trigger.

Matching ignores case, accents and extra spaces. Apps in `ignoredPackages` (launchers, keyboards, settings…) are skipped, plus any app where you tapped "Never in this app".

Sites in `ignoredSites` are skipped too: by default, ticketing sites (concerts, events), where waiting means the tickets are gone. Tapping "Never on this site" on the overlay, or adding a domain in the settings, extends that list. Ticketing apps are not listed by package name; tap "Never in this app" once in each.

## Privacy

Everything stays on the phone, and the build enforces it:

- No account, no server, no analytics, no network code.
- Screen text is read in memory to spot checkout buttons and dropped right away. Only what you snooze is saved (shop, price, page address), in the app's private storage.
- `app.config.ts` removes Android's `INTERNET` permission from every build except the development client, so the installed app (`npm run build:apk`) cannot connect to anything. The dev client keeps it to load JS from Metro.
- `allowBackup` is off, so the data is not copied to Google backups.

## Running it

You do not need Java or the Android SDK on your Mac: the native build runs in the cloud with EAS.

1. Build the development client once (and again whenever Kotlin code or the manifest change):

   ```bash
   npm run build:dev
   ```

   EAS prints a link and a QR code when it is done. Open it on your phone and install the APK.

2. Start the JS dev server and open SnoozeCart on the phone. JS changes reload live:

   ```bash
   npm start
   ```

3. In SnoozeCart, tap **I agree**, then **Open accessibility settings** and turn SnoozeCart on. On Android 13+, a sideloaded app's switch is greyed out at first: open SnoozeCart's app info, tap ⋮, choose **Allow restricted settings**, then try again. Allow notifications too.

For a standalone APK that works without the dev server, use `npm run build:apk`.

## Tinkering

- **Styling**: NativeWind (Tailwind classes in `className`) with React Native Reusables components in `components/ui`. Add more with `npx @react-native-reusables/cli@latest add <name>`. Colors live in `global.css`; the native overlay mirrors them in `SnoozeCartOverlay.kt`.

- **Change which words trigger it**: edit `rules/checkout-rules.json` and save. The app pushes it to the service on reload, no rebuild needed. A copy is also baked into the APK as a fallback for when the app has never been opened. Words added in the app's settings work too.
- **Change the delays**: `DELAY_HOURS` in `SnoozeCartAccessibilityService.kt`.
- **Change the overlay**: `SnoozeCartOverlay.kt` (texts in `android/src/main/res/values*/strings.xml`, French included).
- **Try things without shopping**: the "Try it" card shows the overlay with fake data, or schedules a reminder in 10 seconds.
- **Checks**: `npm run typecheck` and `npm run lint` for JS. The detector has unit tests in `modules/snoozecart-native/android/src/test`, which run against the real rules file (they need a local Android setup: `cd android && ./gradlew :snoozecart-native:testDebugUnitTest` after `npx expo prebuild`).

`android/` is generated by `npx expo prebuild` and ignored by git. Native changes go in the module or in `app.json`, never in `android/` directly.

## Limits worth knowing

- Every app and website labels its buttons differently. Expect to add words for the shops you use.
- Reminders are a few minutes late unless the phone lets SnoozeCart schedule exact alarms.
- The accessibility service reads screen text, which is why Android makes you turn it on by hand. That is also why Google Play reviews such apps closely; this one is meant for personal use.
