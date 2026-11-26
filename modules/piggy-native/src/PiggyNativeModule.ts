import { NativeModule, requireNativeModule } from 'expo';

import type { ItemStatus, PiggyItem, PiggySettings } from './PiggyNative.types';

/** Typed view of PiggyNativeModule.kt. Every call is synchronous and local to the phone. */
declare class PiggyNativeModule extends NativeModule {
  /** Delays offered on the overlay, in hours (4, 24, 48). */
  readonly delayHours: number[];

  isAccessibilityEnabled(): boolean;
  areNotificationsEnabled(): boolean;
  openAccessibilitySettings(): void;
  openAppDetails(): void;

  getItems(): PiggyItem[];
  setItemStatus(id: string, status: ItemStatus): void;
  removeItem(id: string): void;
  /** Opens the checkout again. False when there is no app or page to go back to. */
  reopenItem(id: string): boolean;

  getSettings(): PiggySettings;
  saveSettings(settings: PiggySettings): void;

  /** Replaces the detection rules (JSON of rules/checkout-rules.json). Throws if they do not parse. */
  setRules(json: string): void;

  /** Fake item whose reminder fires after `delaySeconds`. */
  addTestItem(delaySeconds: number): void;
  /** Shows the overlay with fake data. False when the accessibility service is off. */
  showTestOverlay(): boolean;
}

export default requireNativeModule<PiggyNativeModule>('PiggyNative');
