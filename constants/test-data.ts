
export const TEST_DATA = {

  newScientist: {
    url: 'https://www.newscientist.com/',
    storageKey: 'colourSchemeAppearance',

    theme: {
      dark: 'dark',
      light: 'light',
    },
  },

  inews: {
    url: 'https://inews.co.uk/category/news/politics',

    analytics: {
      eventName: 'page_view',
      subChannel: 'news/politics',

      beforeConsent: {
        gcs: 'G101',
        npa: '1',
      },

      afterConsent: {
        gcs: 'G111',
        npa: '0',
      },
    },
  },

} as const;
