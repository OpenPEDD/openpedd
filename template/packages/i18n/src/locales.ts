// The interface's languages, as workspace.yaml's `locales` lists them: English first, always the base
// (DEC-21). Each has its messages in messages/<locale>.json.
export const locales = ['en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';
