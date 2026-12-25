import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

const routes = [
  '/', '/tests', '/results', '/ai-interpreter', '/check-in', '/dashboard', '/reflection-tools', '/collections', '/learn',
  '/learn/stress-is-a-signal', '/saved-thoughts', '/profile', '/privacy', '/about', '/safety-plan', '/report',
  '/tests/phq-9', '/tests/c-ssrs', '/tests/ipip-big-five-50', '/tests/attachment-style-test',
  '/reflection-tools/emotion-wheel', '/reflection-tools/values-sorter', '/reflection-tools/decision-helper',
  '/reflection-tools/overthinking-unpacker', '/reflection-tools/why-feel-this', '/reflection-tools/conflict-reflection',
  '/reflection-tools/habit-loop-analyzer', '/reflection-tools/energy-drain-finder', '/reflection-tools/inkblot-reflection',
  '/reflection-tools/breathing-pacer', '/reflection-tools/grounding', '/reflection-tools/three-good-things',
];

/** Collects crashes and console errors (including blocked-by-CSP messages). */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

const noSidewaysScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

for (const locale of ['en', 'ar'] as const) {
  test(`every screen loads cleanly and fits the width in ${locale} @mobile`, async ({ page }) => {
    test.setTimeout(180_000);
    const errors = watchErrors(page);
    await page.addInitScript((value) => localStorage.setItem('happy-healthy-human.locale', value), locale);

    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator('main'), route).toBeVisible();
      expect(await noSidewaysScroll(page), `${route} scrolls sideways`).toBeLessThanOrEqual(1);
      expect(errors, route).toEqual([]);
    }
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).direction)).toBe(locale === 'ar' ? 'rtl' : 'ltr');
  });
}

async function answerAll(page: Page, choice: string) {
  const groups = page.getByRole('radiogroup');
  await expect(groups.first()).toBeVisible();
  for (let index = 0; index < (await groups.count()); index += 1) {
    await groups.nth(index).getByRole('radio', { name: choice, exact: true }).click();
  }
}

test('take a test, save the takeaway and find it again', async ({ page }) => {
  await page.goto('/tests/who-5-well-being-index');
  await answerAll(page, 'All of the time');
  await page.getByRole('button', { name: /view result/i }).click();

  await expect(page).toHaveURL(/\/results\/result-/);
  await expect(page.getByRole('heading', { name: 'Higher well-being range' })).toBeVisible();
  await page.getByRole('button', { name: 'Save takeaway to your thoughts' }).click();

  await page.goto('/dashboard');
  await expect(page.getByText('WHO-5 Well-Being Index').first()).toBeVisible();
  await page.goto('/saved-thoughts');
  await expect(page.getByRole('heading', { name: /WHO-5/ })).toBeVisible();

  // The same stored result reads in Arabic after switching language.
  await page.evaluate(() => localStorage.setItem('happy-healthy-human.locale', 'ar'));
  await page.goto('/results');
  await expect(page.getByText('نطاق رفاه مرتفع')).toBeVisible();
});

test('a crisis answer shows help and links to the safety plan', async ({ page }) => {
  await page.goto('/tests/phq-9');
  await page.getByRole('button', { name: 'I understand, continue' }).click();
  await answerAll(page, 'Several days');
  await page.getByRole('button', { name: /view result/i }).click();
  await expect(page.getByRole('heading', { name: 'Please reach out for support now' }).first()).toBeVisible();
  await page.getByRole('link', { name: 'Make or open your safety plan' }).click();
  await expect(page.getByRole('heading', { name: 'My safety plan' })).toBeVisible();
});

test('check-in, then export, erase and import everything', async ({ page }) => {
  await page.goto('/safety-plan');
  await page.getByRole('textbox', { name: 'What matters to me' }).fill('My family');
  await page.getByRole('textbox', { name: 'What matters to me' }).press('Enter');

  await page.goto('/check-in');
  await page.getByRole('button', { name: 'Save check-in' }).click();
  await expect(page.getByText('Saved · your read')).toBeVisible();

  await page.goto('/profile');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export everything as JSON' }).click()]);
  const file = await download.path();
  const exported = JSON.parse(await readFile(file, 'utf8'));
  expect(exported.checkIns).toHaveLength(1);
  expect(exported.safetyPlan.reasons).toEqual(['My family']);

  await page.getByRole('textbox', { name: 'Type DELETE to confirm erasing local data' }).fill('DELETE');
  await page.getByRole('button', { name: 'Erase everything' }).click();
  await page.goto('/safety-plan');
  await expect(page.getByText('My family')).toHaveCount(0);

  await page.goto('/profile');
  await page.locator('input[type=file][accept*=json]').setInputFiles(file);
  await expect(page.getByText(/New entries imported: 1/)).toBeVisible();
  await page.goto('/safety-plan');
  await expect(page.getByText('My family')).toBeVisible();
});

test('search finds a tool from the keyboard', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox', { name: 'Search' }).fill('breath');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/breathing-pacer/);
});

test('follows the system theme until one is chosen', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Toggle theme' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('works offline after the first visit', async ({ page, context }) => {
  await page.goto('/');
  await page.waitForFunction(async () => Boolean(await caches.match('/safety-plan')), undefined, { timeout: 60_000 });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.goto('/safety-plan');
  await expect(page.getByRole('heading', { name: 'My safety plan' })).toBeVisible();
  await page.goto('/reflection-tools/breathing-pacer');
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByText('Breathe in')).toBeVisible();
});

test('the AI routes reject bad input and report a missing key', async ({ request }) => {
  expect((await request.post('/api/ai/interpret', { data: { nope: true } })).status()).toBe(400);
  const context = { testTitle: 'Sample', pattern: 'Sample', meaning: 'Sample' };
  expect((await request.post('/api/ai/interpret', { data: { mode: 'explain-simply', context } })).status()).toBe(503);
});

test('screeners use their official wording, and others stay in English', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('happy-healthy-human.locale', 'ar'));
  await page.goto('/tests/phq-9');
  await expect(page).toHaveTitle('PHQ-9 | Happy Healthy Human');
  await page.getByRole('button', { name: 'فهمت، تابع' }).click();
  await expect(page.getByText('كم عانيت من المشاكل التالية خلال الأسبوعين الماضيين؟')).toBeVisible();
  await answerAll(page, 'بعض الأيام');
  await page.getByRole('button', { name: 'إرسال وعرض النتيجة' }).click();
  await expect(page).toHaveURL(/\/results\/result-/);
  await expect(page).toHaveTitle('النتيجة | Happy Healthy Human');

  await page.goto('/tests/rosenberg-self-esteem-scale');
  await expect(page.getByText('On the whole, I am satisfied with myself.')).toBeVisible();
});
