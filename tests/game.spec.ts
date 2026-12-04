import { expect, test, type Page } from '@playwright/test';

const VIEWPORTS = [
  { width: 360, height: 640 },
  { width: 640, height: 360 },
  { width: 412, height: 915 },
  { width: 915, height: 412 },
  { width: 800, height: 1280 },
  { width: 1280, height: 800 },
  { width: 1024, height: 600 },
] as const;

type Overflow = {
  v: number;
  h: number;
  offenders: string[];
};

async function speaks(page: Page): Promise<string[]> {
  return page.evaluate(() => (window as unknown as { __speaks: string[] }).__speaks);
}

async function expectNoOverflow(page: Page, label: string) {
  const result = await page.evaluate(() => {
    const offenders: string[] = [];
    for (const node of document.querySelectorAll('body *')) {
      const el = node as HTMLElement;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      if (el.tagName === 'CANVAS') continue;
        if (el.closest('.card') && el.dataset.testid !== 'card') continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;
      const slop = 2;
      const outside = rect.right > window.innerWidth + slop || rect.bottom > window.innerHeight + slop || rect.left < -slop || rect.top < -slop;
      if (!outside) continue;
      const name = el.dataset.testid || (typeof el.className === 'string' ? el.className : el.tagName);
      offenders.push(`${el.tagName} ${name} ${Math.round(rect.left)},${Math.round(rect.top)}-${Math.round(rect.right)},${Math.round(rect.bottom)}`);
    }
    const root = document.scrollingElement ?? document.documentElement;
    return {
      v: root.scrollHeight - window.innerHeight,
      h: root.scrollWidth - window.innerWidth,
      offenders: offenders.slice(0, 12),
    } satisfies Overflow;
  });
  expect(result.offenders, `${label} ${JSON.stringify(result)}`).toEqual([]);
  expect(result.v, `${label} vertical ${JSON.stringify(result)}`).toBeLessThanOrEqual(2);
  expect(result.h, `${label} horizontal ${JSON.stringify(result)}`).toBeLessThanOrEqual(2);
}

async function choosePrincessIfNeeded(page: Page) {
  if (await page.getByTestId('screen-princess').isVisible()) {
    await page.getByTestId('princess-heart').click();
    await page.getByTestId('princess-confirm').click();
  }
  await expect(page.getByTestId('screen-setup')).toBeVisible();
}

async function openHayoung(page: Page, query = 'fast=1&seed=3') {
  await page.goto(query ? `?${query}` : './');
  await page.getByTestId('profile-hayoung').click();
  await expect(page.getByTestId('screen-princess').or(page.getByTestId('screen-setup'))).toBeVisible();
  await choosePrincessIfNeeded(page);
}

async function waitFaceDown(page: Page) {
  await page.waitForFunction(() => {
    const cards = [...document.querySelectorAll('[data-testid="card"]')];
    return cards.length > 0 && cards.every((card) => card.getAttribute('data-up') === '0');
  });
}

async function startGame(page: Page, pairs: 4 | 6 | 8) {
  await page.getByTestId(`pairs-${pairs}`).click();
  await page.getByTestId('start').click();
  await expect(page.getByTestId('screen-game')).toBeVisible();
  await waitFaceDown(page);
}

async function cardInfo(page: Page) {
  return page.locator('[data-testid="card"]').evaluateAll((nodes) =>
    nodes.map((node) => ({
      kana: node.getAttribute('data-kana') ?? '',
      face: node.getAttribute('data-face') ?? '',
      up: node.getAttribute('data-up') ?? '',
      matched: node.getAttribute('data-matched') ?? '',
    })),
  );
}

async function matchPair(page: Page) {
  const cards = page.locator('[data-testid="card"]');
  const info = await cardInfo(page);
  const first = info.findIndex((card) => card.matched === '0');
  const mate = info.findIndex((card, index) => index !== first && card.matched === '0' && card.kana === info[first]?.kana);
  expect(mate).toBeGreaterThan(-1);
  const before = (await speaks(page)).length;
  await cards.nth(first).click();
  await cards.nth(mate).click();
  await expect(cards.nth(first)).toHaveAttribute('data-matched', '1');
  await expect(cards.nth(mate)).toHaveAttribute('data-matched', '1');
  const said = await speaks(page);
  expect(said.length).toBe(before + 1);
  expect(said.at(-1)?.length).toBeGreaterThan(0);
  await expect(page.getByTestId('pronounce')).toBeVisible();
  return info[first]?.kana ?? '';
}

async function solveGate(page: Page) {
  const gear = page.getByTestId('gear');
  const box = await gear.boundingBox();
  if (!box) throw new Error('gear missing');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(2200);
  await page.mouse.up();
  await expect(page.getByTestId('gate')).toBeVisible();
  await page.getByTestId('digit-1').click();
  await page.getByTestId('gate-ok').click();
  await expect(page.getByTestId('gate')).toBeVisible();
  const question = await page.getByTestId('gate-question').innerText();
  const [left, right] = question.split('+').map((part) => Number.parseInt(part.trim(), 10));
  for (const digit of String(left + right)) {
    await page.getByTestId(`digit-${digit}`).click();
  }
  await page.getByTestId('gate-ok').click();
  await expect(page.getByTestId('screen-settings')).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const target = window as unknown as { __speaks: string[] };
    target.__speaks = [];
    const synth = window.speechSynthesis;
    if (!synth) return;
    const original = synth.speak.bind(synth);
    synth.speak = (utterance: SpeechSynthesisUtterance) => {
      target.__speaks.push(utterance.text);
      try {
        original(utterance);
      } catch {
        /* headless engines can reject a test voice */
      }
    };
    const voice = {
      lang: 'ja-JP',
      name: 'Google 日本語',
      default: true,
      localService: true,
      voiceURI: 'ja-JP',
    } as SpeechSynthesisVoice;
    synth.getVoices = () => [voice];
  });
});

test('layouts fit portrait and landscape on phones and tablets', async ({ page }) => {
  test.setTimeout(120_000);
  for (const viewport of VIEWPORTS) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    for (const pairs of [4, 6, 8] as const) {
      const label = `${pairs} ${viewport.width}x${viewport.height}`;
      await openHayoung(page);
      await expectNoOverflow(page, `setup ${label}`);
      await startGame(page, pairs);
      await expectNoOverflow(page, `board ${label}`);
      expect(await page.getByTestId('card').count()).toBe(pairs * 2);
      const metrics = await page.evaluate(() => {
        const cards = [...document.querySelectorAll('[data-testid="card"]')].map((node) => {
          const rect = node.getBoundingClientRect();
          return Math.min(rect.width, rect.height);
        });
        const board = document.querySelector('[data-testid="board"]')?.getBoundingClientRect();
        const dock = document.querySelector('[data-testid="dock"]')?.getBoundingClientRect();
        return {
          minCard: Math.min(...cards),
          boardLeft: board?.left ?? 0,
          dockLeft: dock?.left ?? 0,
          dockWidth: dock?.width ?? 0,
          dockHeight: dock?.height ?? 0,
        };
      });
      expect(metrics.minCard, label).toBeGreaterThanOrEqual(60);
      if (viewport.width > viewport.height) {
        expect(metrics.dockLeft, label).toBeGreaterThan(metrics.boardLeft);
        expect(metrics.dockWidth, label).toBeGreaterThan(90);
        expect(metrics.dockHeight, label).toBeGreaterThan(80);
      }
    }
  }
});

test('match, mismatch, hint, and mixed pairs', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 915 });
  await openHayoung(page, 'fast=1&seed=4&hint=700');
  await page.getByTestId('mode-mixed').click();
  await startGame(page, 4);
  const info = await cardInfo(page);
  const byKana = new Map<string, string[]>();
  for (const card of info) {
    const faces = byKana.get(card.kana) ?? [];
    faces.push(card.face);
    byKana.set(card.kana, faces);
  }
  for (const faces of byKana.values()) expect(faces.sort()).toEqual(['hira', 'kata']);

  const cards = page.locator('[data-testid="card"]');
  const fresh = await cardInfo(page);
  const first = fresh.findIndex((card) => card.matched === '0');
  const different = fresh.findIndex((card) => card.matched === '0' && card.kana !== fresh[first]?.kana);
  const third = fresh.findIndex((card, index) => index !== first && index !== different && card.kana !== fresh[first]?.kana && card.kana !== fresh[different]?.kana);
  const before = (await speaks(page)).length;
  await cards.nth(first).click();
  await cards.nth(different).click();
  await expect(page.getByTestId('screen-game')).toHaveAttribute('data-locked', '1');
  await cards.nth(third).click();
  await expect(cards.nth(third)).toHaveAttribute('data-up', '0');
  expect((await speaks(page)).length).toBe(before);
  await expect(cards.nth(first)).toHaveAttribute('data-up', '0');
  await expect(cards.nth(different)).toHaveAttribute('data-up', '0');

  await page.getByTestId('hint').click();
  await expect.poll(async () => page.locator('[data-up="1"]').count()).toBeGreaterThan(0);
  await expect.poll(async () => page.locator('[data-matched="0"][data-up="1"]').count()).toBe(0);

  await matchPair(page);
  await expect(page.getByTestId('item-popup')).toContainText('새 옷');
  await expect(page.getByTestId('princess')).not.toHaveAttribute('data-dress', '');
});

test('dress-up persists and profiles stay separate', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 915 });
  await openHayoung(page);
  await startGame(page, 4);
  await matchPair(page);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('kana-princess-v1') ?? '{}') as {
    profiles: Array<{ unlocked: string[]; outfit: { dress?: string } }>;
  });
  expect(saved.profiles[0]?.unlocked).toHaveLength(1);
  expect(saved.profiles[1]?.unlocked).toHaveLength(0);
  const dress = saved.profiles[0]?.outfit.dress ?? '';
  expect(dress).not.toBe('');

  await page.reload();
  await page.getByTestId('profile-hayoung').click();
  await expect(page.getByTestId('screen-setup')).toBeVisible();
  await page.getByTestId('start').click();
  await waitFaceDown(page);
  await expect(page.getByTestId('princess')).toHaveAttribute('data-dress', dress);
  await page.getByTestId('wardrobe-open').click();
  await expect(page.getByTestId('wardrobe')).toBeVisible();
  await expect(page.locator('[data-owned="1"]')).toHaveCount(1);
  await expectNoOverflow(page, 'wardrobe');
  await page.locator('[data-owned="1"]').click();
  await expect(page.getByTestId('princess')).toHaveAttribute('data-dress', '');
  await page.getByRole('button', { name: '닫기' }).click();
  await expect(page.getByTestId('wardrobe')).toHaveCount(0);
  await page.getByTestId('quit').click();
  await page.getByTestId('quit-home').click();
  await expect(page.getByTestId('screen-home')).toBeVisible();

  await page.getByTestId('profile-hanna').click();
  await page.getByTestId('princess-star').click();
  await page.getByTestId('princess-confirm').click();
  await page.getByTestId('start').click();
  await waitFaceDown(page);
  await expect(page.getByTestId('princess')).toHaveAttribute('data-princess', 'star');
  await expect(page.getByTestId('princess')).toHaveAttribute('data-dress', '');
  await page.getByTestId('wardrobe-open').click();
  await expect(page.locator('[data-owned="1"]')).toHaveCount(0);
});

test('parent gate, sound test, rows, and back button', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('?fast=1&seed=5');
  await expectNoOverflow(page, 'home');
  await solveGate(page);
  await expectNoOverflow(page, 'settings');
  await page.getByTestId('tab-sound').click();
  await page.getByTestId('sound-test').click();
  expect(await speaks(page)).toContain('あいうえお');
  await page.getByTestId('tab-rows').click();
  await expectNoOverflow(page, 'rows');
  await page.getByTestId('tab-help').click();
  await expectNoOverflow(page, 'help');
  await page.getByTestId('back').click();
  await expect(page.getByTestId('screen-home')).toBeVisible();

  await openHayoung(page);
  await page.getByTestId('row-a').click();
  await page.getByTestId('row-ka').click();
  await page.getByTestId('row-ya').click();
  await expect(page.getByTestId('setup-note')).toContainText('모자라');
  await expect(page.getByTestId('start')).toBeDisabled();
  await page.getByTestId('row-ya').click();
  await page.getByTestId('row-a').click();
  await page.getByTestId('pairs-8').click();
  await expect(page.getByTestId('setup-note')).toContainText('4쌍');
  await page.getByTestId('start').click();
  await waitFaceDown(page);
  expect(await page.getByTestId('card').count()).toBe(8);

  await page.getByTestId('quit').click();
  await expect(page.getByTestId('quit-confirm')).toBeVisible();
  await expect(page.getByTestId('screen-game')).toBeVisible();
  await page.getByTestId('keep-playing').click();
  await expect(page.getByTestId('quit-confirm')).toHaveCount(0);
  await page.goBack();
  await expect(page.getByTestId('quit-confirm')).toBeVisible();
  await expect(page.getByTestId('screen-game')).toBeVisible();
  await page.getByTestId('quit-home').click();
  await expect(page.getByTestId('screen-home')).toBeVisible();
  await expect(page).toHaveURL(/127\.0\.0\.1/);
});

test('manifest is a portrait standalone app', async ({ page }) => {
  const response = await page.request.get('manifest.webmanifest');
  expect(response.ok()).toBeTruthy();
  const manifest = (await response.json()) as {
    display: string;
    orientation: string;
    lang: string;
    start_url: string;
    scope: string;
  };
  expect(manifest.display).toBe('standalone');
  expect(manifest.orientation).toBe('any');
  expect(manifest.lang).toBe('ko');
  expect(manifest.start_url).toBe('/kana-princess/');
  expect(manifest.scope).toBe('/kana-princess/');
});

test('works offline after the first load', async ({ page, context }) => {
  await page.goto('./');
  await expect(page.getByTestId('screen-home')).toBeVisible();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 20_000 });
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: '가나 공주' })).toBeVisible();
});

test('screenshots of the main screens', async ({ page }) => {
  const dir = '/opt/cursor/artifacts';
  await page.setViewportSize({ width: 412, height: 915 });
  await page.goto('?fast=1&seed=7&preview=4000');
  await expect(page.getByTestId('screen-home')).toBeVisible();
  await page.screenshot({ path: `${dir}/profile-picker.png` });

  await solveGate(page);
  await page.screenshot({ path: `${dir}/settings.png` });
  await page.getByTestId('back').click();

  await page.getByTestId('profile-hayoung').click();
  await expect(page.getByTestId('screen-princess')).toBeVisible();
  await page.screenshot({ path: `${dir}/princess-picker.png` });
  await page.getByTestId('princess-bloom').click();
  await page.getByTestId('princess-confirm').click();

  await page.setViewportSize({ width: 360, height: 640 });
  await page.getByTestId('pairs-8').click();
  await page.getByTestId('start').click();
  await expect(page.locator('[data-up="1"]').first()).toBeVisible();
  await page.screenshot({ path: `${dir}/board-8.png` });
  await waitFaceDown(page);
  await expectNoOverflow(page, 'screenshot board');
  await page.getByTestId('quit').click();
  await page.getByTestId('quit-home').click();

  await page.setViewportSize({ width: 412, height: 915 });
  await page.getByTestId('profile-hayoung').click();
  await page.getByTestId('pairs-4').click();
  await page.getByTestId('start').click();
  await waitFaceDown(page);
  await matchPair(page);
  await matchPair(page);
  await page.getByTestId('wardrobe-open').click();
  await expect(page.getByTestId('wardrobe')).toBeVisible();
  await page.screenshot({ path: `${dir}/wardrobe.png` });
  await page.getByRole('button', { name: '닫기' }).click();

  await matchPair(page);
  await matchPair(page);
  await expect(page.getByTestId('screen-celebrate')).toBeVisible();
  await expect(page.getByTestId('praise')).toContainText('정말 잘했어');
  await page.screenshot({ path: `${dir}/celebration.png` });
  await expectNoOverflow(page, 'celebration');
});

test('orientation screenshots keep one screen and one match', async ({ page }) => {
  test.setTimeout(240_000);
  const dir = '/opt/cursor/artifacts';
  await page.setViewportSize({ width: 412, height: 915 });
  await openHayoung(page, 'fast=1&seed=11');
  await startGame(page, 4);
  const cards = page.locator('[data-testid="card"]');
  const info = await cardInfo(page);
  const first = info.findIndex((card) => card.matched === '0');
  await cards.nth(first).click();
  const kana = info[first]?.kana;
  await page.setViewportSize({ width: 915, height: 412 });
  await expect(cards.nth(first)).toHaveAttribute('data-up', '1');
  await expect(cards.nth(first)).toHaveAttribute('data-kana', kana ?? '');
  await expectNoOverflow(page, 'rotate mid-game');
  await page.getByTestId('quit').click();
  await page.getByTestId('quit-home').click();

  for (const viewport of VIEWPORTS) {
    const name = `${viewport.width}x${viewport.height}`;
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('?fast=1&seed=11');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.getByTestId('profile-hayoung').click();
    await expect(page.getByTestId('screen-princess')).toBeVisible();
    await expectNoOverflow(page, `princess ${name}`);
    await page.screenshot({ path: `${dir}/princess-${name}.png` });
    await page.getByTestId('princess-heart').click();
    await page.getByTestId('princess-confirm').click();
    for (const pairs of [4, 6, 8] as const) {
      await page.getByTestId(`pairs-${pairs}`).click();
      await page.getByTestId('start').click();
      await waitFaceDown(page);
      await expectNoOverflow(page, `board ${pairs} ${name}`);
      await page.screenshot({ path: `${dir}/board-${pairs}-${name}.png` });
      await page.getByTestId('quit').click();
      await page.getByTestId('quit-home').click();
      await page.getByTestId('profile-hayoung').click();
    }
    await page.getByTestId('pairs-4').click();
    await page.getByTestId('start').click();
    await waitFaceDown(page);
    await matchPair(page);
    await matchPair(page);
    await page.getByTestId('wardrobe-open').click();
    await page.waitForTimeout(500);
    await expectNoOverflow(page, `wardrobe ${name}`);
    await page.screenshot({ path: `${dir}/wardrobe-${name}.png` });
    await page.getByRole('button', { name: '닫기' }).click();
    await matchPair(page);
    await matchPair(page);
    await expect(page.getByTestId('screen-celebrate')).toBeVisible();
    await expectNoOverflow(page, `celebration ${name}`);
    await page.screenshot({ path: `${dir}/celebration-${name}.png` });
  }
});
