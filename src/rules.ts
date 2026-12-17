import SnoozeCart from '../modules/snoozecart-native';
import rules from '../rules/checkout-rules.json';

/**
 * Sends rules/checkout-rules.json to the accessibility service. This runs every time the app
 * starts and again whenever the file is edited (Fast Refresh re-runs this module), so tweaking
 * the words only needs a JS reload, not a new build. The APK keeps a bundled copy as a fallback
 * for when the app has never been opened.
 */
export function pushRules() {
  // APKs built before setRules existed do not have it: they keep using their bundled copy.
  if (typeof SnoozeCart.setRules !== 'function') return;
  try {
    SnoozeCart.setRules(JSON.stringify(rules));
  } catch (error) {
    console.warn('rules/checkout-rules.json was rejected by the native side', error);
  }
}

pushRules();
