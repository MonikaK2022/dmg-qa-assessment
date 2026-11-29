export type ColourScheme = 'light' | 'dark';

export interface AppearanceState {
  /** Value of <html data-theme>. */
  dataTheme: string | null;
  /** Value of localStorage.colourSchemeAppearance (null when unset). */
  storedPreference: string | null;
  /** Whether the device-level prefers-color-scheme: dark media query matches. */
  devicePrefersDark: boolean;
}
