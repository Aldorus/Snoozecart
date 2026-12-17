/** Mirrors SnoozeCartItem.toMap() in android/.../data/Models.kt. */
export type ItemStatus = 'waiting' | 'ready' | 'bought' | 'dropped';

export type SnoozeCartItem = {
  id: string;
  /** Shop domain (from a browser) or the shopping app's name. */
  label: string;
  /** Android package of the app the checkout was in. */
  packageName: string;
  /** Checkout page to reopen, when it was in a browser. */
  url: string | null;
  /** Price as displayed on the checkout, e.g. "84,50 €". */
  price: string | null;
  /** The same price as a number, when it could be read. */
  amount: number | null;
  /** Milliseconds since epoch. */
  createdAt: number;
  /** When the reminder fires, in milliseconds since epoch. */
  remindAt: number;
  status: ItemStatus;
};

/** Mirrors Settings in android/.../data/Models.kt. */
export type SnoozeCartSettings = {
  /** Net pay per hour, used to show prices as hours of work. */
  hourlyRate: number | null;
  /** Checkout button labels added on top of rules/checkout-rules.json. */
  extraCheckoutLabels: string[];
  /** Android packages where SnoozeCart never shows up. */
  ignoredPackages: string[];
  /** Sites (domains) where SnoozeCart never shows up, on top of the ticketing sites in the rules file. */
  ignoredSites: string[];
  /** Detection is stopped while true. */
  paused: boolean;
};
