import { defineConfig, devices } from '@playwright/test';
import { LOCALE, TIMEZONE } from './constants/test-data';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',

  fullyParallel: true,
  forbidOnly: isCI,
  // Live third-party sites: allow retries in CI so flake is surfaced as "flaky"
  // in the report rather than failing the build outright.
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,

  // Per-test budget. New Scientist lazy-loads its CMP (~40s), so its project overrides this.
  timeout: 90_000,
  expect: { timeout: 10_000 },

  reporter: isCI
    ? [
        ['github'],
        ['list'],
        ['html', { open: 'never' }],
        ['junit', { outputFile: 'test-results/junit.xml' }],
      ]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    channel: 'chrome',
    locale: LOCALE,
    timezoneId: TIMEZONE,

    actionTimeout: 15_000,
    navigationTimeout: 45_000,

    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'inews-mobile-chrome',
      testMatch: /inews-analytics\.spec\.ts/,
      use: {
        ...devices['Pixel 7'],
        channel: 'chrome',
      },
    },
    {
      name: 'newscientist-desktop-chrome',
      testMatch: /newscientist-appearance\.spec\.ts/,
      timeout: 150_000,
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        colorScheme: 'dark',
      },
    },
  ],
});
