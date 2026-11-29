# dmg QA assessment – Playwright (TypeScript)

Two end-to-end suites against live production sites, built with Playwright Test + TypeScript using the Page Object Model.

| Suite | Project | Device / context | What it proves |
| --- | --- | --- | --- |
| `tests/inews-analytics.spec.ts` | `inews-mobile-chrome` | Pixel 7 (mobile Chrome), `en-GB`, `Europe/London` | GA4 `page_view` on `/category/news/politics` is tagged `ep.sub_channel_1=news/politics`, `gcs=G101`, `npa=1` before consent. After **Accept**, once the banner has left the DOM, the **very next** GA4 hit has `gcs=G111` and `npa=0` (or no `npa`). |
| `tests/newscientist-appearance.spec.ts` | `newscientist-desktop-chrome` | Desktop Chrome, `en-GB`, OS colour scheme `dark` | `<html data-theme="dark">` on load with no `colourSchemeAppearance` in localStorage. Consent modal accepted and removed. Header switch forces light (`data-theme="light"`, `localStorage.colourSchemeAppearance === "light"`), and the setting survives a reload while the device still prefers dark. |

## Getting started

```bash
npm ci
npx playwright install chrome   # suites run on branded Google Chrome
npm test                        # both suites
npm run test:inews              # suite 1 only
npm run test:newscientist       # suite 2 only
npm run typecheck
npm run report                  # open the last HTML report
```

| Env var | Default | Purpose |
| --- | --- | --- |
| `UK_GEO_MOCK` | `true` | Set to `false` when running from a genuine UK network to disable geo emulation (see below). |
| `CI` | – | Enables retries, the `github` and `junit` reporters, and `forbidOnly`. |

## Project structure

```
├── .github/workflows/playwright.yml   CI: runs both suites on push/PR and uploads the Playwright report and test artifacts.
├── components/                        Reusable UI fragments shared by pages
│   ├── consent.component.ts           dmg TCF consent banner (mol-fe-cmp), used by both sites
│   └── appearance-switch.component.ts New Scientist header light/dark switch
├── constants/
│   ├── test-data.ts                   URLs, locale, expected GA4/theme values, timeouts
│   └── network.ts                     GA4 host/path patterns, geo + CMP asset patterns
├── fixtures/test.fixture.ts           Extended `test`: UK visitor setup, GA4 recorder, page objects
├── pages/                             Page objects
│   ├── base.page.ts
│   ├── inews.page.ts
│   └── newscientist.page.ts
├── tests/                             Specs: business steps only, no selectors
├── types/                             Shared TS types (GA4 hit, appearance state)
├── utils/
│   ├── ga4.utils.ts                   GA4 request matcher/parser + ordered hit recorder
│   └── network.utils.ts               UK-visitor network emulation
└── playwright.config.ts
```

## Design notes

**GA4 hit matching is host-agnostic.** A request counts as a GA4 hit when its host matches `*.google-analytics.com` **or** `*.analytics.google.com`, its path is `/g/collect`, and its `tid` is a `G-` measurement ID. In practice inews sends the pre-consent `page_view` to `www.google-analytics.com`, and the post-consent hit goes to `analytics.google.com`. Regional hosts such as `region1.google-analytics.com` are covered too. Google Ads hits (`AW-`, `/ccm/collect`) and Universal Analytics hits (`UA-`, `/j/collect`) share some of these hosts and are deliberately excluded.

**Batched events are decoded.** gtag.js can batch several events into one POST: shared parameters go in the query string and each event is one line of the body. `parseGa4Request` turns each event into its own `Ga4Hit`.

**"Next hit" means next, not "eventually".** `Ga4Recorder` keeps every hit in the order it was sent. The test takes a cursor immediately *before* clicking Accept, then asserts on the first hit after that cursor. The cursor has to come before the click because the post-consent hit (`user_engagement`) goes out within milliseconds, often before the banner has been removed from the DOM. Waiting for "any hit with G111" would hide a regression where an extra stale hit gets sent first.

**UK visitor emulation.** Both sites use the dmg media CMP. It decides whether to show the TCF banner from a geo-IP lookup (`cdn.metro.co.uk/geo/locationjson.html`, `cmp.dmgmediaprivacy.co.uk/locationjson3.html`). GitHub runners are in the US and developers may be anywhere, so the `ukVisitor` auto-fixture answers those lookups with a UK location. The banner UI bundle is served from `www.dailymail.(com|co.uk)`, which Akamai blocks for some non-UK/datacenter IPs. The fixture fetches it from the real host first and only falls back to the byte-identical `scripts.dailymail.co.uk` CDN copy if that request is refused. Nothing else on the page, and no analytics traffic, is modified.

**New Scientist lazy-loads consent.** Its ads/CMP stack only starts after the first user interaction, and the modal can take around 40s to appear. The page object nudges the page (mouse move and scroll), as a real visitor would, and that project gets a longer test timeout.

**Failure diagnostics.** On failure, traces, screenshots and videos are kept. Every test also attaches `ga4-hits.txt` / `ga4-hits.json`, the full ordered GA4 timeline.

---

## AI usage declaration

I used an AI coding assistant, **Claude Code (Anthropic, Claude Opus 5.5)**, on this submission. Here is where it was used:

| Area | Who did it |
| --- | --- |
| Requirements and constraints: TypeScript, POM folder layout (`pages/`, `components/`, `utils/`, `constants/`, `types/`), incremental commit plan | Me |
| Initial project skeleton: `package.json`, `tsconfig.json`, base `playwright.config.ts`, workflow outline, placeholder specs | Me |
| Investigating the live sites: capturing GA4 requests, finding the dmg CMP, its geo-IP lookup and the blocked CMP UI host, New Scientist's lazy-loaded CMP, the appearance switch markup | AI, run with throwaway Playwright scripts that I directed |
| Implementation of page objects, components, fixtures, `Ga4Recorder`, network utils, both specs, final config and CI workflow | AI-generated, then reviewed and run by me |
| README design notes and the three written answers (third-party reliance, failure triage, cross-browser/devices) | AI-drafted, reviewed and edited by me |
| Verification: typecheck, full run, `--repeat-each=3` stability run, headed run | Run locally by me with AI assistance (all passed) |

What I checked myself, and can explain:

- **Why the GA4 matcher is host-agnostic.** The post-consent hit goes to `analytics.google.com`, not `www.google-analytics.com`.
- **Why the "next hit" cursor is taken *before* clicking Accept.** The `user_engagement` hit is sent within milliseconds of the click.
- **Why the geo lookup is mocked.** The CMP only shows the TCF banner to UK/EU IPs, and the CI runners are in the US.
- **Why the CMP UI bundle can fall back to a mirror.** Akamai blocks `www.dailymail.*` for some IPs. The fallback serves the identical file from `scripts.dailymail.co.uk`, and only when the real host refuses.
- **Why the New Scientist test moves the mouse and has a longer timeout.** Its CMP only loads after interaction.

---

## Reducing reliance on live third-party sites

This exercise deliberately uses production. For long-term CI stability I would split the coverage into layers:

1. **Contract tests on the analytics layer.** Assert on the `dataLayer` / `gtag('consent', …)` calls and the GA4 request *we* build, not on Google's endpoints. Run those against a local or staging build where the consent default and update calls are deterministic.
2. **Owned environments instead of production.** Point `baseURL` at staging or ephemeral preview deployments with a test CMP configuration. Use feature flags so ads, paywalls and A/B tests are off or pinned.
3. **Stub what we don't own.** Use `page.route` to fulfil ad, video and third-party scripts with no-ops, and serve the CMP and GA libraries from pinned, vendored copies, or replay a recorded HAR (`routeFromHAR`). Keep geo mocking (already done here) so the runner's location doesn't change behaviour.
4. **Keep a small live smoke set.** Run it on a schedule (for example hourly) rather than on every PR, and report to a dashboard or alerts channel rather than blocking merges.
5. **Pin the environment.** Use a fixed Chrome version via the Playwright Docker image, a fixed locale/timezone, `serviceWorkers: 'block'` where relevant, and a fresh context per test.

## Telling "selectors broke" vs "genuine regression" vs "flake"

- **Classify automatically from the failure itself.**
  - A locator timeout on the consent banner or the switch, with the trace showing the element absent or renamed, is **site change / selector drift**.
  - The element was found and clicked but an assertion on *data* failed (wrong `gcs`, `data-theme` not persisted, `localStorage` not written) is a **likely genuine regression**.
  - The test passed on retry is **flake**. Playwright already marks these as `flaky`, and the `junit`/`github` reporters surface them separately.
- **Steps and soft assertions.** `test.step` names make the failing stage obvious in the report. The GA4 timeline attachment shows exactly which hits were sent, so "no hit at all" (tag or CMP not loaded: environment or flake) looks different from "a hit with the wrong values" (regression).
- **Selector health checks.** A tiny pre-flight test that only asserts the key anchors exist (`[data-project="mol-fe-cmp"]`, `header [role=switch]`) fails with a clear "selector drift" label, separate from behavioural tests. Prefer role/ARIA locators, which change less often than CSS classes such as the hashed `button_cVc76`.
- **Trend history.** Track pass/fail/flaky per test over time (Playwright JSON or JUnit in a dashboard, or a tool like Currents/ReportPortal). A test that starts failing deterministically on every run since a known deploy is a regression or a site change. Intermittent failures spread over many days are flake. Re-running the failing commit with `--repeat-each=10` confirms which.
- **Compare against a control.** If both suites fail together at the same step (for example the CMP never loads), suspect the shared dmg CMP or the network rather than either feature.

## Extending beyond emulated Chrome

- **Other engines.** Add `firefox` and `webkit` projects (for example `devices['iPhone 14']` on WebKit for a closer Mobile Safari proxy). The page objects and fixtures need no changes. Trade-offs: roughly linear CI time and cost, and engine-specific differences that are real and worth catching (ITP/cookie partitioning in WebKit affects GA4 and consent cookies), but some sites block or degrade headless WebKit/Firefox, which adds flake.
- **Branded browsers.** `channel: 'msedge'` covers Edge on the same Chromium engine at low extra cost.
- **Real devices.** Use a device cloud (BrowserStack, Sauce Labs, LambdaTest) through their Playwright CDP integrations for real Android Chrome. For iOS Safari, use their real-device offerings or Appium, because Playwright's WebKit is not Mobile Safari. Trade-offs: real-device runs are slower, cost per minute, have queueing and more network variance, and expose fewer hooks. In particular, request interception, used here for geo emulation and GA4 capture, may be limited or unavailable, so GA4 checks may need a proxy (for example the provider's network logs or a MITM proxy) instead of `page.on('request')`.
- **Suggested mix.** Run emulated Chromium on every PR (fast, deterministic), add Firefox/WebKit nightly, and run a small real-device smoke set nightly or pre-release on the top devices from analytics. Emulation alone misses real GPU, OS dark-mode plumbing, and true mobile network behaviour. Real devices alone are too slow and expensive for PR gating.