import { test as base, expect } from '@playwright/test';
import { InewsPoliticsPage } from '../pages/inews.page';
import { NewScientistHomePage } from '../pages/newscientist.page';
import { Ga4Recorder } from '../utils/ga4.utils';
import { emulateUkVisitor } from '../utils/network.utils';

interface Fixtures {
  ukVisitor: void;
  ga4: Ga4Recorder;
  inewsPoliticsPage: InewsPoliticsPage;
  newScientistHomePage: NewScientistHomePage;
}

export const test = base.extend<Fixtures>({
  // Applied to every test before any navigation happens.
  ukVisitor: [
    async ({ context }, use) => {
      await emulateUkVisitor(context);
      await use();
    },
    { auto: true },
  ],

  ga4: async ({ context }, use, testInfo) => {
    const recorder = new Ga4Recorder(context).start();
    await use(recorder);
    recorder.stop();
    // Always attach the GA4 timeline: invaluable when triaging a CI failure.
    await testInfo.attach('ga4-hits.txt', { body: recorder.describe(), contentType: 'text/plain' });
    await testInfo.attach('ga4-hits.json', {
      body: JSON.stringify(recorder.all(), null, 2),
      contentType: 'application/json',
    });
  },

  inewsPoliticsPage: async ({ page }, use) => {
    await use(new InewsPoliticsPage(page));
  },

  newScientistHomePage: async ({ page }, use) => {
    await use(new NewScientistHomePage(page));
  },
});

export { expect };
