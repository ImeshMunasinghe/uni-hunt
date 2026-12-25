import { expect, test, type Page } from '@playwright/test';

const FOUND = 'Found it! Now look at the right side of the chest.';

test.beforeEach(async ({ page }) => {
  await page.route('/api/events/demo', (route) =>
    route.fulfill({ json: { name: 'Test Hunt', slug: 'demo', status: 'live' } }),
  );
  // Remember every camera stream, so a test can ask whether any is still on.
  await page.addInitScript(() => {
    const tracks: MediaStreamTrack[] = [];
    Object.assign(window, { tracks });
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async (constraints) => {
      const stream = await real(constraints);
      tracks.push(...stream.getTracks());
      return stream;
    };
  });
});

const camera = (page: Page) =>
  page.evaluate(() => {
    const { tracks } = window as unknown as { tracks: MediaStreamTrack[] };
    return { opened: tracks.length, live: tracks.filter((track) => track.readyState === 'live').length };
  });

test('finds the poster, turns the camera off on close, and works a second time', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');

  for (let round = 0; round < 2; round++) {
    await page.getByRole('button', { name: 'Open camera' }).click();
    await expect(page.getByText(FOUND)).toBeVisible({ timeout: 40_000 });
    expect((await camera(page)).live).toBe(1);

    await page.getByRole('button', { name: 'Close camera' }).click();
    await expect(page.getByRole('button', { name: 'Open camera' })).toBeVisible();
    expect((await camera(page)).live).toBe(0);
  }
  expect(page.workers()).toHaveLength(0);
  expect(errors).toEqual([]);
});

test('turns the camera off when closed while still starting', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open camera' }).click();
  // The second stream is the one MindAR opens, so it is now in the middle of starting.
  await expect.poll(async () => (await camera(page)).opened, { timeout: 30_000 }).toBe(2);
  await page.getByRole('button', { name: 'Close camera' }).click();

  await expect.poll(async () => (await camera(page)).live).toBe(0);
  await expect.poll(() => page.workers().length, { timeout: 30_000 }).toBe(0);
  expect((await camera(page)).live).toBe(0);
});

for (const [name, message] of [
  ['NotAllowedError', 'Camera access is blocked'],
  ['NotFoundError', 'No camera was found'],
  ['NotReadableError', 'Another app is using the camera'],
]) {
  test(`explains ${name} and lets the player retry`, async ({ page }) => {
    await page.addInitScript((errorName) => {
      const real = navigator.mediaDevices.getUserMedia;
      let failed = false;
      navigator.mediaDevices.getUserMedia = (constraints) => {
        if (failed) return real(constraints);
        failed = true;
        return Promise.reject(new DOMException('', errorName));
      };
    }, name);
    await page.goto('/');
    await page.getByRole('button', { name: 'Open camera' }).click();
    await expect(page.getByRole('alert')).toContainText(message);

    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByText(FOUND)).toBeVisible({ timeout: 40_000 });
  });
}

test('explains a failed poster download', async ({ page }) => {
  await page.route('**/*.mind', (route) => route.abort());
  await page.goto('/');
  await page.getByRole('button', { name: 'Open camera' }).click();
  await expect(page.getByRole('alert')).toContainText('could not be downloaded');
  expect((await camera(page)).live).toBe(0);
});
