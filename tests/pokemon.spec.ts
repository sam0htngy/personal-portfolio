import { expect, test, type BrowserContext, type Page } from '@playwright/test';

// Contexts created with browser.newContext() do not inherit the config baseURL.
const baseURL = process.env.BASE_URL ?? 'http://localhost:8787';

// The first-launch intro plays once per session. Existing tests assert the resting
// state, so they start as a returning visitor; the intro tests start fresh.
const markIntroPlayed = (target: Page | BrowserContext) =>
  target.addInitScript(() => sessionStorage.setItem('pokemon-intro-played', 'true'));
test.beforeEach(async ({ page }, info) => {
  if (!info.title.startsWith('intro:')) await markIntroPlayed(page);
});

test('each sprite animates only on hover and resets when leaving', async ({ page }) => {
  await page.goto('/');
  const slots = page.locator('.pokemon-slot');
  await expect(slots).toHaveCount(6);
  for (const slot of await slots.all()) {
    const animation = slot.locator('.pokemon-animation');
    await expect(animation).toHaveCSS('animation-name', 'none');
    await slot.hover();
    await expect(animation).not.toHaveCSS('animation-name', 'none');
    await expect(slot.locator('img')).toHaveCSS('opacity', '0');
    const initial = await animation.evaluate(el => getComputedStyle(el).backgroundPosition);
    await expect.poll(() => animation.evaluate(el => getComputedStyle(el).backgroundPosition)).not.toBe(initial);
    await page.locator('h1').hover();
    await expect(animation).toHaveCSS('animation-name', 'none');
    await expect(animation).toHaveCSS('background-position', /^(0%|0px) (0%|0px)$/);
    await expect(slot.locator('img')).toHaveCSS('opacity', '1');
  }
});

test('keyboard focus animates each pair and preserves navigation', async ({ page }) => {
  await page.goto('/');
  for (const target of ['about', 'experience', 'projects']) {
    const link = page.locator(`.team-column[href="#${target}"]`);
    await link.focus();
    for (const animation of await link.locator('.pokemon-animation').all()) {
      await expect(animation).not.toHaveCSS('animation-name', 'none');
    }
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(baseURL + '/');
    await expect(page.locator(`#${target}`)).toBeInViewport();
  }
});

test('reduced motion is static before load and when changed during playback', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const slot = page.locator('.pokemon-slot').first();
  await slot.hover();
  await expect(slot.locator('img')).toHaveCSS('opacity', '1');
  await expect(slot.locator('.pokemon-animation')).toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(slot.locator('.pokemon-animation')).not.toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(slot.locator('.pokemon-animation')).toHaveCSS('animation-name', 'none');
  await expect(slot.locator('img')).toHaveCSS('opacity', '1');
});

test('failed sheets preserve visible idle artwork', async ({ page }) => {
  await page.route('**/sprites/animated/*.png', route => route.abort());
  await page.goto('/');
  const slot = page.locator('.pokemon-slot').first();
  await slot.hover();
  await expect(slot.locator('img')).toHaveCSS('opacity', '1');
  await expect(slot.locator('.pokemon-animation')).toHaveCSS('animation-name', 'none');
  await slot.click();
  await expect(page).toHaveURL(baseURL + '/');
  await expect(page.locator('#about')).toBeInViewport();
});

test('without JavaScript the six idle images and links work', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  await markIntroPlayed(context);
  const page = await context.newPage();
  await page.goto(baseURL);
  await expect(page.locator('.pokemon-slot img')).toHaveCount(6);
  await page.locator('.pokemon-slot').first().hover();
  await expect(page.locator('.pokemon-slot img').first()).toHaveCSS('opacity', '1');
  await page.locator('.team-column').first().click();
  await expect(page).toHaveURL(/#about$/);
  await context.close();
});

test('touch follows the link on first tap and stays static', async ({ browser }) => {
  const context = await browser.newContext({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
  await markIntroPlayed(context);
  const page = await context.newPage();
  await page.goto(baseURL);
  await page.locator('.pokemon-slot').first().tap();
  await expect(page).toHaveURL(baseURL + '/');
  await expect(page.locator('#about')).toBeInViewport();
  // Wait for the mobile on-load intro loop to run and finish, then confirm tapping stays static.
  await expect(page.locator('.pokemon-animation').first()).not.toHaveCSS('animation-name', 'none');
  await expect(page.locator('.pokemon-animation').first()).toHaveCSS('animation-name', 'none', { timeout: 6000 });
  await expect(page.locator('.pokemon-slot img').first()).toHaveCSS('opacity', '1');
  await page.locator('.pokemon-slot').first().tap();
  await expect(page.locator('.pokemon-animation').first()).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.pokemon-slot img').first()).toHaveCSS('opacity', '1');
  await context.close();
});

test('hybrid input uses pointer type rather than sticky CSS hover', async ({ page }) => {
  await page.goto('/');
  const slot = page.locator('.pokemon-slot').first();
  await slot.hover();
  await expect(slot.locator('.pokemon-animation')).not.toHaveCSS('animation-name', 'none');
  // The mouse remains over the slot (:hover still matches), then touch takes over.
  await slot.dispatchEvent('pointerdown', { pointerType: 'touch', buttons: 1 });
  await expect(slot.locator('.pokemon-animation')).toHaveCSS('animation-name', 'none');
  await slot.dispatchEvent('pointerenter', { pointerType: 'touch', buttons: 0 });
  await expect(slot.locator('img')).toHaveCSS('opacity', '1');
  await slot.dispatchEvent('pointerenter', { pointerType: 'mouse', buttons: 0 });
  await expect(slot.locator('.pokemon-animation')).not.toHaveCSS('animation-name', 'none');
});

test('a secondary mouse works on touch-primary devices after reduced motion changes', async ({ browser }) => {
  const context = await browser.newContext({ isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await markIntroPlayed(context);
  const page = await context.newPage();
  await page.goto(baseURL);
  const slot = page.locator('.pokemon-slot').first();
  expect(await page.evaluate(() => matchMedia('(hover: hover)').matches)).toBe(false);
  await slot.dispatchEvent('pointerenter', { pointerType: 'mouse', buttons: 0 });
  await expect(slot.locator('img')).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(slot.locator('.pokemon-animation')).not.toHaveCSS('animation-name', 'none');
  await slot.dispatchEvent('pointerleave', { pointerType: 'mouse' });
  await expect(slot.locator('.pokemon-animation')).toHaveCSS('animation-name', 'none');
  await context.close();
});

test('animation frames fit slots at desktop and narrow breakpoints', async ({ page }) => {
  for (const width of [1280, 700, 440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const trainerBox = await page.locator('.trainer-stage img').boundingBox();
    expect(trainerBox).not.toBeNull();
    expect(Math.abs(trainerBox!.width - trainerBox!.height)).toBeLessThan(0.5);
    for (const slot of await page.locator('.pokemon-slot').all()) {
      const bounds = await slot.boundingBox();
      const frame = await slot.locator('.pokemon-frame').boundingBox();
      expect(bounds).not.toBeNull();
      expect(frame).not.toBeNull();
      expect(frame!.width).toBeLessThanOrEqual(bounds!.width - 6 + 0.1);
      expect(frame!.height).toBeLessThanOrEqual(bounds!.height - 6 + 0.1);
      await slot.hover();
      await expect(slot.locator('.pokemon-animation')).not.toHaveCSS('animation-name', 'none');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('delayed sheets never hide the idle image before decoding', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/sprites/animated/*.png', async route => {
    await gate;
    await route.continue();
  });
  await page.goto('/');
  const slot = page.locator('.pokemon-slot').first();
  await slot.hover();
  await expect(slot.locator('img')).toHaveCSS('opacity', '1');
  release();
  await expect(slot.locator('.pokemon-animation')).not.toHaveCSS('animation-name', 'none');
  await expect(slot.locator('img')).toHaveCSS('opacity', '0');
});

test('Cloudflare serves assets and navigation on a custom-domain Host', async ({ request }) => {
  const response = await request.get('/', { headers: { Host: 'duckin.dev' } });
  expect(response.status()).toBe(200);
  for (const name of ['sceptile', 'altaria', 'gardevoir', 'aggron', 'torkoal', 'manectric']) {
    const asset = await request.get(`/sprites/animated/${name}.png`, { headers: { Host: 'duckin.dev' } });
    expect(asset.status()).toBe(200);
    expect(asset.headers()['content-type']).toContain('image/png');
    expect(asset.headers()['cache-control']).toContain('max-age=86400');
  }
  expect((await request.get('/experience/solidigm/')).status()).toBe(200);
  expect((await request.get('/missing-sprite-test')).status()).toBe(404);
});

const names = ['sceptile', 'altaria', 'gardevoir', 'aggron', 'torkoal', 'manectric'];

test('intro: every Pokémon animates together on first launch, then returns to idle', async ({ page }) => {
  await page.goto('/');
  const animations = page.locator('.pokemon-animation');
  for (const animation of await animations.all()) {
    await expect(animation).not.toHaveCSS('animation-name', 'none');
  }
  await expect(page.locator('.pokemon-slot img').first()).toHaveCSS('opacity', '0');
  for (const animation of await animations.all()) {
    await expect(animation).toHaveCSS('animation-name', 'none', { timeout: 6000 });
  }
  for (const image of await page.locator('.pokemon-slot img').all()) {
    await expect(image).toHaveCSS('opacity', '1');
  }
  expect(names).toHaveLength(await page.locator('.pokemon-slot').count());
});

test('intro: plays once per session and not again on reload', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.pokemon-animation').first()).not.toHaveCSS('animation-name', 'none');
  await expect(page.locator('.pokemon-animation').first()).toHaveCSS('animation-name', 'none', { timeout: 6000 });
  await page.reload();
  await expect(page.locator('.pokemon-slot[data-ready]')).toHaveCount(6);
  await expect(page.locator('.pokemon-animation').first()).toHaveCSS('animation-name', 'none');
});

test('intro: plays on mobile on first load and replays after every refresh', async ({ browser }) => {
  const context = await browser.newContext({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(baseURL);
  expect(await page.evaluate(() => matchMedia('(hover: hover)').matches)).toBe(false);

  const assertMobileIntroCycle = async () => {
    for (const animation of await page.locator('.pokemon-animation').all()) {
      await expect(animation).not.toHaveCSS('animation-name', 'none');
    }
    await expect(page.locator('.pokemon-slot img').first()).toHaveCSS('opacity', '0');
    for (const animation of await page.locator('.pokemon-animation').all()) {
      await expect(animation).toHaveCSS('animation-name', 'none', { timeout: 6000 });
    }
    for (const image of await page.locator('.pokemon-slot img').all()) {
      await expect(image).toHaveCSS('opacity', '1');
    }
  };

  await assertMobileIntroCycle();
  await page.reload();
  await assertMobileIntroCycle();
  // Even if the desktop session flag was previously set, mobile still replays on refresh.
  await page.evaluate(() => sessionStorage.setItem('pokemon-intro-played', 'true'));
  await page.reload();
  await assertMobileIntroCycle();
  await context.close();
});

test('intro: stays static with reduced motion and does not consume the session flag', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(baseURL);
  await page.waitForTimeout(500);
  await expect(page.locator('.pokemon-animation').first()).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.pokemon-slot img').first()).toHaveCSS('opacity', '1');
  expect(await page.evaluate(() => sessionStorage.getItem('pokemon-intro-played'))).toBeNull();
  await context.close();
});

test('intro: failed sheets keep idle artwork visible and retry on the next visit', async ({ page }) => {
  await page.route('**/sprites/animated/*.png', route => route.abort());
  await page.goto('/');
  await page.waitForTimeout(500);
  await expect(page.locator('.pokemon-slot img').first()).toHaveCSS('opacity', '1');
  await expect(page.locator('.pokemon-animation').first()).toHaveCSS('animation-name', 'none');
  expect(await page.evaluate(() => sessionStorage.getItem('pokemon-intro-played'))).toBeNull();
});

test('intro: hovering during the intro keeps that Pokémon looping afterwards', async ({ page }) => {
  await page.goto('/');
  const slot = page.locator('.pokemon-slot').first();
  await expect(slot.locator('.pokemon-animation')).not.toHaveCSS('animation-name', 'none');
  await slot.hover();
  await page.waitForTimeout(3500);
  await expect(slot.locator('.pokemon-animation')).not.toHaveCSS('animation-name', 'none');
  await page.locator('h1').hover();
  await expect(slot.locator('.pokemon-animation')).toHaveCSS('animation-name', 'none');
});
