import { expect, test, type Page, type Route } from '@playwright/test';

// API stubs shaped like src/neuroflow/api/server.py responses. Test fixtures only:
// the app itself never shows these values; it reads the live API.
const TELEMETRY = {
  telemetry: { evaluation: { combined: { icc_2_1: 0.5 } } },
  ds006545: { median_raw_icc_2_1: 0.1, median_fm_icc_2_1: 0.3, p75_fm_icc_2_1: 0.6, recordings: [{ n_channels: 100 }] },
};
const PROVENANCE = {
  entries: [
    { id: 'a', plain_label: 'Fixture claim A', value: '0.1', evidence_basis: 'Simulated benchmark', what_this_does_not_show: 'Fixture' },
    { id: 'b', plain_label: 'Fixture claim B', value: '0.2', evidence_basis: 'Measured on real humans', what_this_does_not_show: 'Fixture' },
  ],
};

async function stubApi(page: Page, overrides: Record<string, (route: Route) => Promise<void> | void> = {}) {
  // The original Control room opens /ws/stream on load; accept it without a backend.
  await page.routeWebSocket(/\/ws\/stream/, () => {});
  await page.route('**/api/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (overrides[path]) return overrides[path](route);
    const json = (body: unknown) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    if (path === '/api/health') return json({ status: 'ok', version: 'test' });
    if (path === '/api/telemetry') return json(TELEMETRY);
    if (path === '/api/provenance') return json(PROVENANCE);
    if (path === '/api/physics/dtof') {
      const rho = JSON.parse(route.request().postData() ?? '{}').rho_mm;
      return json({ m1_ps: rho === 10 ? 100 : 400, std_ps: 1 });
    }
    if (path === '/api/clinical/trial-power') {
      const icc = JSON.parse(route.request().postData() ?? '{}').biomarker_icc;
      return json({ unstratified_n_total: 300, enriched_n_total: 200, net_savings_musd: icc > 0.25 ? 1 : -1 });
    }
    return route.fulfill({ status: 404, body: '{}' });
  });
}

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

const ROUTES = ['home', 'how', 'signals', 'answer', 'evidence', 'calculator', 'console', 'docs', 'whitepaper', 'deck', 'about', 'offer', 'story', 'mechanism', 'control', 'decision'];

for (const r of ROUTES) {
  test(`page #${r} loads with no console errors and no sideways scroll`, async ({ page }) => {
    const errors = collectErrors(page);
    await stubApi(page);
    await page.goto(`/#${r}`);
    await expect(page.locator('#main h1').first()).toBeVisible();
    await page.waitForTimeout(500);
    const width = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(width).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('unknown route shows the not-found page', async ({ page }) => {
  await stubApi(page);
  await page.goto('/#nowhere');
  await expect(page).toHaveTitle(/Not found/);
});

test.describe('evidence: the four request states', () => {
  test('loading shows ghost rows', async ({ page }) => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    await stubApi(page, { '/api/provenance': async (route) => { await gate; await route.fulfill({ json: PROVENANCE }); } });
    await page.goto('/#evidence');
    await expect(page.locator('#evBody .skel').first()).toBeVisible();
    release();
    await expect(page.locator('#evCount')).toHaveText('2 of 2 shown');
  });

  test('error offers a retry that recovers', async ({ page }) => {
    let fail = true;
    await stubApi(page, {
      '/api/provenance': (route) => (fail ? route.fulfill({ status: 500, json: { detail: 'Registry unavailable' } }) : route.fulfill({ json: PROVENANCE })),
    });
    await page.goto('/#evidence');
    await expect(page.locator('#evBody')).toContainText('Registry unavailable');
    fail = false;
    await page.locator('#evBody button', { hasText: 'Retry' }).click();
    await expect(page.locator('#evCount')).toHaveText('2 of 2 shown');
  });

  test('empty registry says so', async ({ page }) => {
    await stubApi(page, { '/api/provenance': (route) => route.fulfill({ json: { entries: [] } }) });
    await page.goto('/#evidence');
    await expect(page.locator('#evBody')).toContainText('The registry has no entries yet.');
  });

  test('populated rows come from the API and filter', async ({ page }) => {
    await stubApi(page);
    await page.goto('/#evidence');
    await expect(page.locator('#evBody tr')).toHaveCount(2);
    await expect(page.locator('#main h1 em')).toHaveText('One is measured on real people.');
    await page.locator('#evFilter').selectOption('Measured on real humans');
    await expect(page.locator('#evBody tr')).toHaveCount(1);
    await expect(page.locator('#evBody')).toContainText('Fixture claim B');
  });
});

test('calculator shows the server result and flips below the break point', async ({ page }) => {
  await stubApi(page);
  await page.goto('/#calculator');
  await expect(page.locator('#saving')).toHaveText('$1.00M');
  await expect(page.locator('#iccFlip')).toContainText('breaks at 0.250');
  await page.locator('#icc').fill('0.2');
  await expect(page.locator('#stampTxt')).toHaveText('FLIPS');
});

test('console rejects a non-.snirf file before sending it', async ({ page }) => {
  await stubApi(page);
  await page.goto('/#console');
  await page.locator('#file').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('x') });
  await page.locator('#upForm button[type=submit]').click();
  await expect(page.locator('#errMsg')).toContainText('Not a .snirf file');
  await page.locator('#retry').click();
  await expect(page.locator('#stEmpty')).toBeVisible();
});

test('offer form validates inline and sends nothing', async ({ page }) => {
  await stubApi(page);
  await page.goto('/#offer');
  await page.locator('#offerForm button[type=submit]').click();
  await expect(page.locator('#emailErr')).toBeVisible();
  await page.locator('#org').selectOption({ index: 1 });
  await page.locator('#people').fill('12');
  await page.locator('#email').fill('lab@example.org');
  await page.locator('#consent').check();
  await page.locator('#offerForm button[type=submit]').click();
  await expect(page.locator('#offerOk')).toContainText('nothing sent');
});

test('first Tab stop is the skip link', async ({ page }) => {
  await stubApi(page);
  await page.goto('/#how');
  await page.keyboard.press('Tab');
  await expect(page.locator('.s2v-skip')).toBeFocused();
});
