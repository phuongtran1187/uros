/**
 * Source language. This file defines the SHAPE — every other locale is typed
 * against it, so a missing or misspelled key is a compile error, not a
 * "translation.missing.key" string appearing in the UI at runtime.
 *
 * Content rules from the design system apply to every string here:
 * sentence case only, never title case; no emoji; error messages say what
 * broke and what to do, in that order.
 */
export const en = {
  common: {
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    done: 'Done',
    back: 'Back',
    retry: 'Try again',
    loading: 'Loading',
    search: 'Search',
    viewAll: 'View all',
    empty: 'Nothing here yet',
  },
  nav: {
    home: 'Home',
    finance: 'Finance',
    work: 'Work',
    learning: 'Learning',
    profile: 'Profile',
  },
  finance: {
    balance: 'Balance',
    accounts: 'Accounts',
    transactions: 'Transactions',
    income: 'Income',
    expense: 'Expense',
    budget: 'Budget',
    thisMonth: 'This month',
    // Plural forms are resolved by Intl.PluralRules — en has two, vi has one.
    transactionCount_one: '{{count}} transaction',
    transactionCount_other: '{{count}} transactions',
    budgetUsed: "You've spent {{spent}} of your {{total}} {{category}} budget.",
    spendingBelow: "This month's spending is {{percent}} below last month.",
  },
  settings: {
    appearance: 'Appearance',
    theme: 'Theme',
    dark: 'Dark',
    light: 'Light',
    density: 'Density',
    comfortable: 'Comfortable',
    compact: 'Compact',
    language: 'Language',
  },
  errors: {
    offline: 'No connection. Check your network and try again.',
    generic: 'Something went wrong. Try again.',
    cardExpired: 'Card expired. Add a new payment method to continue.',
  },
};

/** Values widen to `string`, so other locales must match the keys, not the text. */
export type Translations = typeof en;
