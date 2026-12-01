import { test as base, expect, type BrowserContext, type Locator, type Page } from '@playwright/test';
import { fixtures, noPageOverflow, trackBrowserErrors } from './helpers';

/*
 * Dose presentation contracts: responsive Menu, type roles, states, table
 * containment, layouts, target sizes and the loading/empty/error/forbidden
 * displays. Read-only against the runner's disposable database: no test here
 * creates, edits or pays for anything. Failure displays use test-only request
 * interception; real transactions stay covered by the other suites.
 */

type StorageState = Awaited<ReturnType<BrowserContext['storageState']>>;
type Account = 'owner' | 'cashier';
type RGB = [number, number, number];

/**
 * Waits until React has hydrated the element. The dev server keeps an HMR
 * channel busy, so `networkidle` is not a usable readiness signal here.
 */
async function hydrated(locator: Locator) {
  await expect(locator).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => locator.evaluate(element => Object.keys(element).some(key => key.startsWith('__reactProps'))), { timeout: 30_000 }).toBe(true);
}

/** Retries once when the dev server swallows the first submit before hydration (known flake). */
async function signIn(page: Page, email: string, password: string) {
  for (let attempt = 1; ; attempt++) {
    await page.goto('/login');
    await hydrated(page.getByRole('button', { name: 'Masuk', exact: true }));
    await page.getByLabel('Email', { exact: true }).fill(email);
    await page.getByLabel('Kata sandi', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Masuk', exact: true }).click();
    try {
      await page.waitForURL(/\/kasir/, { timeout: 20_000 });
      return;
    } catch (error) {
      if (attempt >= 2) throw error;
    }
  }
}

const test = base.extend<{ account: Account }, { sessions: Record<Account, StorageState> }>({
  account: ['owner', { option: true }],
  sessions: [
    async ({ browser }, provide, workerInfo) => {
      const baseURL = workerInfo.project.use.baseURL;
      const states = {} as Record<Account, StorageState>;
      for (const [account, email, password] of [
        ['owner', fixtures.email, fixtures.password],
        ['cashier', fixtures.cashier.email, fixtures.cashier.password],
      ] as [Account, string, string][]) {
        const context = await browser.newContext({ baseURL });
        await signIn(await context.newPage(), email, password);
        states[account] = await context.storageState();
        await context.close();
      }
      await provide(states);
    },
    { scope: 'worker', timeout: 120_000 },
  ],
  storageState: async ({ sessions, account }, provide) => provide(sessions[account]),
});

async function visit(page: Page, path: string, heading: string) {
  await page.goto(path);
  await hydrated(page.getByRole('heading', { level: 1, name: heading, exact: true }));
}

/** Resolves a computed colour (oklch, oklab, rgb…) to the sRGB pixel the browser paints. */
async function resolve(page: Page, colours: string[]): Promise<RGB[]> {
  return page.evaluate(values => {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true })!;
    return values.map(value => {
      if (!CSS.supports('color', value)) throw new Error(`Not a colour: ${value}`);
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
      return [r, g, b] as [number, number, number];
    });
  }, colours);
}

/** The computed value of `color: var(--token)` on a probe, i.e. the token as the browser resolves it. */
async function tokenColours(page: Page, tokens: string[]): Promise<RGB[]> {
  const computed = await page.evaluate(names => {
    const probe = document.createElement('span');
    document.body.append(probe);
    const values = names.map(name => {
      probe.style.color = `var(${name})`;
      return getComputedStyle(probe).color;
    });
    probe.remove();
    return values;
  }, tokens);
  return resolve(page, computed);
}

async function elementColours(locator: Locator, properties: ('color' | 'backgroundColor' | 'borderBottomColor')[]): Promise<RGB[]> {
  const values = await locator.evaluate((element, names) => names.map(name => getComputedStyle(element)[name]), properties);
  return resolve(locator.page(), values);
}

function contrast(a: RGB, b: RGB) {
  const luminance = (rgb: RGB) => {
    const [r, g, bl] = rgb.map(value => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

async function heights(locator: Locator) {
  return locator.evaluateAll(elements => elements
    .filter(element => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden')
    .map(element => ({ text: (element.textContent ?? '').trim().slice(0, 40), height: element.getBoundingClientRect().height })));
}

/** noPageOverflow plus, on failure, the elements that escape every clipping ancestor (names the overflow source). */
async function contained(page: Page, label: string) {
  const report = await page.evaluate(() => {
    const viewport = document.documentElement.clientWidth;
    const width = document.documentElement.scrollWidth;
    if (width <= viewport + 1) return { viewport, width, culprits: [] as string[] };
    const name = (element: Element) => `${element.tagName.toLowerCase()}${[...element.classList].map(entry => `.${entry}`).join('')}`;
    // An element is contained when some ancestor clips or scrolls it. An absolutely
    // positioned element escapes every scroller that sits outside its containing block.
    const held = (element: Element) => {
      let escaping = getComputedStyle(element).position === 'absolute';
      for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (escaping) {
          if (style.position === 'static') continue;
          escaping = false;
        }
        if (style.overflowX !== 'visible') return true;
      }
      return false;
    };
    const culprits = [...document.body.querySelectorAll('*')]
      .filter(element => element.getBoundingClientRect().right > viewport + 1 && !held(element))
      .filter((element, _index, all) => !all.includes(element.parentElement!))
      .map(element => {
        const scroller = element.closest('.table-wrap');
        return `${name(element)} (position ${getComputedStyle(element).position}, right ${Math.round(element.getBoundingClientRect().right)}px${scroller ? ', inside .table-wrap' : ''}) in ${element.parentElement ? name(element.parentElement) : '?'}`;
      });
    const summary = [...new Set(culprits)].slice(0, 3).concat(culprits.length > 3 ? [`…${culprits.length} elements`] : []);
    return { viewport, width, culprits: summary };
  });
  // Soft, so one run reports every overflowing screen instead of stopping at the first.
  expect.soft(report.width, `${label}: page ${report.width}px in ${report.viewport}px; ${report.culprits.join('; ')}`).toBeLessThanOrEqual(report.viewport + 1);
  if (report.width <= report.viewport + 1) await noPageOverflow(page);
}

async function withinViewport(page: Page, locator: Locator) {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  const viewport = page.viewportSize()!;
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height + 1);
}

async function addFixtureProduct(page: Page) {
  await page.getByLabel('Cari produk', { exact: true }).fill('Produk kasir');
  const card = page.getByRole('region', { name: /^Produk/ }).getByRole('button', { name: /Tambah.*Produk kasir ke pesanan/ });
  await card.click();
  await expect(card).toHaveAttribute('data-selected', 'true');
}

const mainNav = (page: Page) => page.locator('nav[aria-label="Navigasi utama"]');
const menuToggle = (page: Page) => page.getByRole('button', { name: 'Menu', exact: true });
const categoryChips = (page: Page) => page.getByRole('group', { name: 'Saring produk menurut kategori', exact: true });

test.describe('responsive Menu', () => {
  test('at 360px the single main navigation opens from Menu, closes on Escape and survives a resize', async ({ page }) => {
    const errors = trackBrowserErrors(page);
    await page.setViewportSize({ width: 360, height: 780 });
    await visit(page, '/kasir', 'Kasir');
    const nav = mainNav(page);
    const toggle = menuToggle(page);
    await expect(nav).toHaveCount(1);
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(await toggle.getAttribute('aria-controls')).toBe(await nav.getAttribute('id'));
    const links = nav.locator('.nav-link');
    expect(await links.count()).toBeGreaterThan(1);
    await expect(nav.getByRole('link', { name: 'Struk', exact: true })).toBeHidden();
    await expect(page.getByRole('navigation', { name: 'Navigasi utama' })).toHaveCount(0);

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('navigation', { name: 'Navigasi utama' })).toHaveCount(1);
    for (const link of await links.all()) await expect(link).toBeVisible();
    await noPageOverflow(page);

    // Escape from inside the open menu closes it and puts focus back on the toggle.
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.closest('nav')?.getAttribute('aria-label'))).toBe('Navigasi utama');
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
    await expect(nav.getByRole('link', { name: 'Struk', exact: true })).toBeHidden();

    // Escape on the toggle itself also closes.
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await toggle.focus();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');

    // Choosing a destination navigates and closes the menu.
    await toggle.click();
    await nav.getByRole('link', { name: 'Struk', exact: true }).click();
    await expect(page).toHaveURL(/\/struk$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Struk', exact: true })).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');

    // Open at 360, then widen: navigation stays visible and the toggle goes away.
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(toggle).toBeHidden();
    for (const link of await links.all()) await expect(link).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Navigasi utama' })).toHaveCount(1);
    await expect(mainNav(page)).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test('from 40rem the toggle is not shown and every destination is visible', async ({ page }) => {
    const errors = trackBrowserErrors(page);
    await visit(page, '/kasir', 'Kasir');
    for (const viewport of [{ width: 768, height: 1024 }, { width: 1024, height: 768 }, { width: 1440, height: 900 }]) {
      await page.setViewportSize(viewport);
      await expect(menuToggle(page)).toBeHidden();
      await expect(page.getByRole('navigation', { name: 'Navigasi utama' })).toHaveCount(1);
      await expect(mainNav(page)).toHaveCount(1);
      const links = mainNav(page).locator('.nav-link');
      expect(await links.count()).toBeGreaterThan(1);
      for (const link of await links.all()) await expect(link).toBeVisible();
      await noPageOverflow(page);
    }
    expect(errors).toEqual([]);
  });
});

test('Dose type roles use the bundled faces and nothing is fetched from Google Fonts', async ({ page }) => {
  const errors = trackBrowserErrors(page);
  const external: string[] = [];
  page.on('request', request => {
    if (/fonts\.(googleapis|gstatic)\.com/.test(request.url())) external.push(request.url());
  });
  const firstFamily = (locator: Locator) => locator.evaluate(element => getComputedStyle(element).fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, ''));
  const loadedFace = (family: string, weight: string) => page.evaluate(([name, wanted]) => {
    const faces = [...document.fonts].filter(face => face.family.replace(/^["']|["']$/g, '') === name);
    return faces.some(face => face.status === 'loaded' && face.weight === wanted) && document.fonts.check(`${wanted} 16px "${name}"`);
  }, [family, weight]);

  await visit(page, '/kasir', 'Kasir');
  const title = page.getByRole('heading', { level: 1, name: 'Kasir', exact: true });
  const display = await firstFamily(title);
  expect(display).toMatch(/schibsted/i);
  expect(await title.evaluate(element => getComputedStyle(element).fontWeight)).toBe('700');
  await expect.poll(() => loadedFace(display, '700')).toBe(true);

  const body = await firstFamily(page.locator('body'));
  expect(body).toMatch(/instrument/i);
  expect(await firstFamily(page.getByLabel('Cari produk', { exact: true }))).toBe(body);
  expect(await firstFamily(page.getByRole('button', { name: 'Lanjut ke pembayaran', exact: true }))).toBe(body);
  expect(await firstFamily(categoryChips(page).getByRole('button', { name: 'Semua', exact: true }))).toBe(body);
  await expect.poll(() => loadedFace(body, '400')).toBe(true);
  await expect.poll(() => loadedFace(body, '500')).toBe(true);

  await visit(page, '/katalog', 'Katalog');
  await page.getByRole('tab', { name: 'Produk', exact: true }).click();
  const sku = page.locator('.data-table td.mono').first();
  await expect(sku).toBeVisible();
  const mono = await firstFamily(sku);
  expect(mono).toMatch(/dm ?mono/i);
  await expect.poll(() => loadedFace(mono, '400')).toBe(true);
  expect(await firstFamily(page.getByRole('heading', { level: 1, name: 'Katalog', exact: true }))).toBe(display);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});

test.describe('states', () => {
  test('selected chip keeps ink on mint while hovered, with aria-pressed and a non-colour cue', async ({ page }) => {
    const errors = trackBrowserErrors(page);
    await visit(page, '/kasir', 'Kasir');
    const chips = categoryChips(page);
    const food = chips.getByRole('button', { name: 'Makanan', exact: true });
    const all = chips.getByRole('button', { name: 'Semua', exact: true });
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    await food.click();
    await expect(food).toHaveAttribute('aria-pressed', 'true');
    await expect(all).toHaveAttribute('aria-pressed', 'false');
    await food.hover();
    const [ink, soft] = await tokenColours(page, ['--color-ink', '--color-accent-soft']);
    // Chips ease background/border over 120ms, so wait for the settled colours.
    await expect.poll(async () => {
      const [color, background] = await elementColours(food, ['color', 'backgroundColor']);
      return { color, background };
    }).toEqual({ color: ink, background: soft });
    expect(contrast(ink, soft)).toBeGreaterThanOrEqual(4.5);
    // Not colour alone: the selected chip carries an inset ink line the others lack.
    expect(await food.evaluate(element => getComputedStyle(element).boxShadow)).toContain('inset');
    expect(await all.evaluate(element => getComputedStyle(element).boxShadow)).toBe('none');
    expect(errors).toEqual([]);
  });

  test('selected tab is marked by aria-selected and an underline only it carries', async ({ page }) => {
    const errors = trackBrowserErrors(page);
    await visit(page, '/katalog', 'Katalog');
    const products = page.getByRole('tab', { name: 'Produk', exact: true });
    const categories = page.getByRole('tab', { name: 'Kategori', exact: true });
    await products.click();
    await expect(products).toHaveAttribute('aria-selected', 'true');
    await expect(categories).toHaveAttribute('aria-selected', 'false');
    const underline = (tab: Locator) => tab.evaluate(element => {
      const style = getComputedStyle(element);
      return { width: style.borderBottomWidth, style: style.borderBottomStyle, colour: style.borderBottomColor };
    });
    const selected = await underline(products);
    const other = await underline(categories);
    expect(selected.width).toBe('3px');
    expect(selected.style).toBe('solid');
    const [accent] = await tokenColours(page, ['--color-accent']);
    expect(await resolve(page, [selected.colour])).toEqual([accent]);
    // The unselected tab reserves the same 3px but paints it transparent.
    expect(other.colour).toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
    expect(errors).toEqual([]);
  });

  test('keyboard focus shows a solid ring of at least 2px at once on chips, nav links and buttons', async ({ page }) => {
    const errors = trackBrowserErrors(page);
    await visit(page, '/kasir', 'Kasir');
    await page.getByLabel('Cari produk', { exact: true }).click();
    const focused = () => page.evaluate(() => {
      const element = document.activeElement as HTMLElement;
      const style = getComputedStyle(element);
      return {
        className: element.className, visible: element.matches(':focus-visible'),
        outlineStyle: style.outlineStyle, outlineWidth: parseFloat(style.outlineWidth),
        // Longest transition that could animate the ring (outline or all); 0 means instant.
        ringTransition: Math.max(0, ...style.transitionProperty.split(',').map((property, index) => {
          const durations = style.transitionDuration.split(',');
          return /^\s*(all|outline)/.test(property) ? parseFloat(durations[index % durations.length]) : 0;
        })),
      };
    });
    const reach = async (key: 'Tab' | 'Shift+Tab', selector: RegExp) => {
      for (let step = 0; step < 25; step++) {
        await page.keyboard.press(key);
        const state = await focused();
        if (selector.test(String(state.className))) return state;
      }
      throw new Error(`No ${selector} reached with ${key}`);
    };
    for (const [key, selector] of [['Tab', /\bchip\b/], ['Shift+Tab', /\bnav-link\b/], ['Shift+Tab', /\bbtn\b/]] as ['Tab' | 'Shift+Tab', RegExp][]) {
      // Read straight after the key press: the ring must already be there.
      const state = await reach(key, selector);
      expect(state.visible).toBe(true);
      expect(state.outlineStyle).toBe('solid');
      expect(state.outlineWidth).toBeGreaterThanOrEqual(2);
      expect(state.ringTransition).toBe(0);
    }
    expect(errors).toEqual([]);
  });

  test('disabled primary is a neutral plate with a not-allowed cursor', async ({ page }) => {
    const errors = trackBrowserErrors(page);
    await visit(page, '/kasir', 'Kasir');
    const pay = page.getByRole('button', { name: 'Lanjut ke pembayaran', exact: true });
    await expect(pay).toBeDisabled();
    const style = await pay.evaluate(element => {
      const computed = getComputedStyle(element);
      return { cursor: computed.cursor, opacity: computed.opacity, background: computed.backgroundColor, boxShadow: computed.boxShadow };
    });
    expect(style.cursor).toBe('not-allowed');
    expect(Number(style.opacity)).toBeLessThan(1);
    expect(style.boxShadow).toBe('none');
    const [paper3, accent, deep] = await tokenColours(page, ['--color-paper-3', '--color-accent', '--color-accent-deep']);
    const [background] = await resolve(page, [style.background]);
    expect(background).toEqual(paper3);
    expect(background).not.toEqual(accent);
    expect(background).not.toEqual(deep);
    // Enabled, the same control turns green, so the disabled plate is a real state change.
    await addFixtureProduct(page);
    await expect(pay).toBeEnabled();
    await expect.poll(async () => (await elementColours(pay, ['backgroundColor']))[0]).toEqual(accent);
    expect(await pay.evaluate(element => getComputedStyle(element).cursor)).toBe('pointer');
    expect(errors).toEqual([]);
  });
});

test.describe('table containment', () => {
  const screens: [string, string, ((page: Page) => Promise<void>) | null][] = [
    ['/katalog', 'Katalog', async page => {
      await page.getByRole('tab', { name: 'Produk', exact: true }).click();
      await expect(page.locator('.table-wrap .data-table tbody tr').first()).toBeVisible();
    }],
    ['/pengguna', 'Pengguna', async page => { await expect(page.locator('.table-wrap .data-table tbody tr').first()).toBeVisible(); }],
    ['/rekonsiliasi', 'Rekonsiliasi', null],
    ['/laporan', 'Laporan', null],
  ];

  for (const width of [360, 1024, 1440]) {
    test(`table screens keep the page inside ${width}px`, async ({ page }) => {
      const errors = trackBrowserErrors(page);
      await page.setViewportSize({ width, height: 900 });
      for (const [path, heading, ready] of screens) {
        await visit(page, path, heading);
        if (ready) await ready(page);
        await contained(page, `${path} at ${width}px`);
        if (width === 1024 && ready) {
          // COR fix 2: the action column fits the register at 1024 instead of hiding behind a scroll.
          const wrap = page.locator('.table-wrap').first();
          const box = (await wrap.boundingBox())!;
          expect(await wrap.evaluate(element => element.scrollLeft)).toBe(0);
          const actions = wrap.locator('td.actions .btn');
          expect(await actions.count()).toBeGreaterThan(0);
          for (const action of await actions.all()) {
            const button = (await action.boundingBox())!;
            expect(button.x, `${path} action left edge`).toBeGreaterThanOrEqual(box.x - 1);
            expect(button.x + button.width, `${path} action right edge`).toBeLessThanOrEqual(box.x + box.width + 1);
          }
        }
      }
      expect(errors).toEqual([]);
    });
  }

  test('200% root text keeps kasir and a register inside the page', async ({ page }) => {
    const errors = trackBrowserErrors(page);
    for (const viewport of [{ width: 360, height: 780 }, { width: 1024, height: 768 }]) {
      await page.setViewportSize(viewport);
      for (const [path, heading] of [['/kasir', 'Kasir'], ['/pengguna', 'Pengguna']]) {
        await visit(page, path, heading);
        await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
        await contained(page, `${path} at ${viewport.width}px, 200% text`);
        await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
      }
    }
    expect(errors).toEqual([]);
  });
});

test.describe('kasir layouts', () => {
  // One test per size: the draft lives in sessionStorage, so each size starts from an empty order.
  for (const viewport of [{ width: 360, height: 780 }, { width: 768, height: 1024 }]) {
    test(`${viewport.width}x${viewport.height} uses the catalogue/order toggle and review bar`, async ({ page }) => {
      const errors = trackBrowserErrors(page);
      await page.setViewportSize(viewport);
      await visit(page, '/kasir', 'Kasir');
      const checkout = page.locator('.checkout');
      const review = page.getByRole('button', { name: 'Tinjau pesanan', exact: true });
      await expect(checkout).toHaveAttribute('data-phone-view', 'catalog');
      await expect(page.getByRole('heading', { name: 'Pesanan', exact: true })).toBeHidden();
      await expect(page.locator('.review-bar')).toBeVisible();
      await expect(review).toBeDisabled();
      await addFixtureProduct(page);
      await expect(review).toBeEnabled();
      await expect(page.locator('.review-bar')).toContainText('1 item');
      expect((await review.boundingBox())!.height).toBeGreaterThanOrEqual(56);
      await noPageOverflow(page);
      await review.click();
      await expect(checkout).toHaveAttribute('data-phone-view', 'order');
      await expect(page.getByRole('heading', { name: 'Pesanan', exact: true })).toBeVisible();
      await expect(page.locator('.review-bar')).toHaveCount(0);
      await expect(page.getByRole('region', { name: 'Pilihan produk', exact: true })).toBeHidden();
      await noPageOverflow(page);
      await page.getByRole('button', { name: 'Kembali ke katalog', exact: true }).click();
      await expect(checkout).toHaveAttribute('data-phone-view', 'catalog');
      await expect(page.getByRole('heading', { name: 'Pesanan', exact: true })).toBeHidden();
      expect(errors).toEqual([]);
    });
  }

  test('1440 and 1920 show two panes; at 1920 the workspace is capped at 100rem and centred', async ({ page }) => {
    const errors = trackBrowserErrors(page);
    for (const viewport of [{ width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
      await page.setViewportSize(viewport);
      await visit(page, '/kasir', 'Kasir');
      const catalog = (await page.getByRole('region', { name: /^Produk/ }).boundingBox())!;
      const order = (await page.getByRole('region', { name: 'Pesanan', exact: true }).boundingBox())!;
      expect(catalog.x + catalog.width).toBeLessThanOrEqual(order.x);
      await expect(page.locator('.review-bar')).toBeHidden();
      await withinViewport(page, page.getByRole('button', { name: 'Lanjut ke pembayaran', exact: true }));
      await noPageOverflow(page);
    }
    const shell = await page.locator('main.pos-main').evaluate(element => {
      const box = element.getBoundingClientRect();
      return { left: box.left, width: box.width, right: document.documentElement.clientWidth - box.right };
    });
    expect(shell.width).toBeLessThanOrEqual(1600);
    expect(shell.left).toBeGreaterThan(0);
    expect(Math.abs(shell.left - shell.right)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });

  test('payment dialog footer stays reachable at 1024x400', async ({ page }) => {
    const errors = trackBrowserErrors(page);
    await page.setViewportSize({ width: 1024, height: 400 });
    await visit(page, '/kasir', 'Kasir');
    await addFixtureProduct(page);
    await page.getByRole('button', { name: 'Lanjut ke pembayaran', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Pembayaran', exact: true });
    await expect(dialog).toBeVisible();
    await page.getByLabel('Uang diterima', { exact: true }).fill('10000');
    const submit = dialog.getByRole('button', { name: 'Selesaikan pembayaran', exact: true });
    await expect(submit).toBeEnabled();
    await withinViewport(page, submit);
    expect((await submit.boundingBox())!.height).toBeGreaterThanOrEqual(64);
    await noPageOverflow(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    expect(errors).toEqual([]);
  });

  test.describe('touch tablet 1024x768', () => {
    test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true });

    test('two panes, reachable pay action and payment footer', async ({ page }) => {
      const errors = trackBrowserErrors(page);
      await visit(page, '/kasir', 'Kasir');
      const catalog = (await page.getByRole('region', { name: /^Produk/ }).boundingBox())!;
      const order = (await page.getByRole('region', { name: 'Pesanan', exact: true }).boundingBox())!;
      expect(catalog.x + catalog.width).toBeLessThanOrEqual(order.x);
      await expect(page.locator('.review-bar')).toBeHidden();
      await expect(page.getByRole('button', { name: 'Kembali ke katalog', exact: true })).toBeHidden();
      await page.getByLabel('Cari produk', { exact: true }).fill('Produk kasir');
      await page.getByRole('region', { name: /^Produk/ }).getByRole('button', { name: /Tambah.*Produk kasir ke pesanan/ }).tap();
      const pay = page.getByRole('button', { name: 'Lanjut ke pembayaran', exact: true });
      await expect(pay).toBeEnabled();
      await withinViewport(page, pay);
      await pay.tap();
      const dialog = page.getByRole('dialog', { name: 'Pembayaran', exact: true });
      await page.getByRole('button', { name: 'Uang pas', exact: true }).tap();
      const submit = dialog.getByRole('button', { name: 'Selesaikan pembayaran', exact: true });
      await expect(submit).toBeEnabled();
      await withinViewport(page, submit);
      await noPageOverflow(page);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      expect(errors).toEqual([]);
    });
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('buttons and chips drop their transitions', async ({ page }) => {
      const errors = trackBrowserErrors(page);
      await visit(page, '/kasir', 'Kasir');
      const durations = () => page.evaluate(() => ['.btn', '.chip'].map(selector => {
        const element = document.querySelector(selector);
        if (!element) throw new Error(`Missing ${selector}`);
        return Math.max(...getComputedStyle(element).transitionDuration.split(',').map(value => parseFloat(value)));
      }));
      expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
      for (const duration of await durations()) expect(duration).toBeLessThanOrEqual(0.001);
      // Control: without the preference the same rules do animate, so the check above is meaningful.
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      for (const duration of await durations()) expect(duration).toBeGreaterThan(0.05);
      expect(errors).toEqual([]);
    });
  });
});

test('target sizes: 56px controls, 64px checkout action', async ({ page }) => {
  const errors = trackBrowserErrors(page);
  await visit(page, '/kasir', 'Kasir');
  await addFixtureProduct(page);
  for (const entry of await heights(page.locator('.btn'))) expect(entry.height, `.btn "${entry.text}"`).toBeGreaterThanOrEqual(56);
  for (const entry of await heights(page.locator('.chip'))) expect(entry.height, `.chip "${entry.text}"`).toBeGreaterThanOrEqual(56);
  for (const entry of await heights(page.locator('.nav-link'))) expect(entry.height, `.nav-link "${entry.text}"`).toBeGreaterThanOrEqual(56);
  expect((await page.locator('.btn-pay').boundingBox())!.height).toBeGreaterThanOrEqual(64);
  expect((await page.getByRole('button', { name: 'Lanjut ke pembayaran', exact: true }).boundingBox())!.height).toBeGreaterThanOrEqual(64);
  await visit(page, '/katalog', 'Katalog');
  const tabs = await heights(page.getByRole('tab'));
  expect(tabs.length).toBeGreaterThan(1);
  for (const entry of tabs) expect(entry.height, `tab "${entry.text}"`).toBeGreaterThanOrEqual(56);
  for (const entry of await heights(page.locator('.btn'))) expect(entry.height, `.btn "${entry.text}"`).toBeGreaterThanOrEqual(56);
  await page.setViewportSize({ width: 360, height: 780 });
  await menuToggle(page).click();
  for (const entry of await heights(mainNav(page).locator('.nav-link'))) expect(entry.height, `phone .nav-link "${entry.text}"`).toBeGreaterThanOrEqual(56);
  expect((await menuToggle(page).boundingBox())!.height).toBeGreaterThanOrEqual(56);
  expect(errors).toEqual([]);
});

test.describe('loading, empty, error and forbidden displays', () => {
  const failure = (status: number, message: string) => ({
    status, contentType: 'application/json', body: JSON.stringify({ error: { code: status === 403 ? 'FORBIDDEN' : 'UPSTREAM_UNAVAILABLE', message } }),
  });

  test('kasir catalogue announces loading, then a solid-bounded alert with retry', async ({ page }) => {
    const errors = trackBrowserErrors(page);
    let release!: () => void;
    const gate = new Promise<void>(resolveGate => { release = resolveGate; });
    await page.route('**/api/pos/products?**', async route => {
      await gate;
      await route.fulfill(failure(502, '[UJI E2E] katalog tidak tersedia'));
    });
    await page.goto('/kasir');
    const loading = page.getByRole('status').filter({ hasText: 'Memuat produk…' });
    await expect(loading).toBeVisible();
    await expect(page.locator('.catalog-results')).toHaveAttribute('aria-busy', 'true');
    release();
    const alert = page.getByRole('alert').filter({ hasText: 'Daftar produk belum dapat dimuat.' });
    await expect(alert).toBeVisible();
    await expect(loading).toHaveCount(0);
    await expect(alert).toHaveClass(/\bnotice-error\b/);
    const boundary = await alert.evaluate(element => ({ style: getComputedStyle(element).borderTopStyle, width: parseFloat(getComputedStyle(element).borderTopWidth) }));
    expect(boundary).toEqual({ style: 'solid', width: 2 });
    await expect(page.locator('.catalog-item')).toHaveCount(0);
    await page.unroute('**/api/pos/products?**');
    await alert.getByRole('button', { name: 'Coba lagi', exact: true }).click();
    await expect(alert).toHaveCount(0);
    await expect(page.locator('.catalog-item').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('struk register shows its empty, forbidden and error states with their own wording', async ({ page }) => {
    const errors = trackBrowserErrors(page);
    const isList = (url: URL) => url.pathname === '/api/pos/sales' && url.searchParams.has('businessLineId');
    let reply: 'empty' | 'forbidden' | 'error' = 'empty';
    await page.route(isList, async route => {
      if (route.request().method() !== 'GET') { await route.continue(); return; }
      if (reply === 'empty') await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } }) });
      else if (reply === 'forbidden') await route.fulfill(failure(403, '[UJI E2E] akses ditolak'));
      else await route.fulfill(failure(502, '[UJI E2E] daftar tidak tersedia'));
    });

    await visit(page, '/struk', 'Struk');
    const empty = page.locator('.notice').filter({ hasText: 'Tidak ada transaksi untuk filter ini.' });
    await expect(empty).toBeVisible();
    expect(await empty.getAttribute('role')).toBeNull();
    await expect(empty).not.toHaveClass(/notice-(error|warning|success)/);
    await expect(page.locator('main').getByRole('alert')).toHaveCount(0);

    reply = 'forbidden';
    await visit(page, '/struk', 'Struk');
    await expect(page.getByText('Akun ini tidak memiliki akses ke daftar transaksi unit usaha ini.', { exact: true })).toBeVisible();
    await expect(page.locator('main').getByRole('alert')).toHaveCount(0);

    reply = 'error';
    await visit(page, '/struk', 'Struk');
    const alert = page.getByRole('alert').filter({ hasText: 'Daftar struk belum dapat dimuat.' });
    await expect(alert).toBeVisible();
    await expect(alert.getByRole('button', { name: 'Coba lagi', exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test.describe('cashier', () => {
    test.use({ account: 'cashier' });

    test('owner-only and manager-only screens show a dashed permission notice, not an alert', async ({ page }) => {
      const errors = trackBrowserErrors(page);
      await visit(page, '/kasir', 'Kasir');
      await expect(mainNav(page).getByRole('link', { name: 'Pengguna', exact: true })).toHaveCount(0);
      await expect(mainNav(page).getByRole('link', { name: 'Katalog', exact: true })).toHaveCount(0);
      for (const [path, heading, wording] of [
        ['/pengguna', 'Pengguna', /Pengelolaan akun hanya dapat dibuka oleh pemilik\./],
        ['/katalog', 'Katalog', /Pengaturan katalog hanya dapat dibuka oleh pemilik dan admin\./],
      ] as [string, string, RegExp][]) {
        await visit(page, path, heading);
        const notice = page.locator('.notice').filter({ hasText: 'Akun ini tidak memiliki akses' });
        await expect(notice).toBeVisible();
        await expect(notice).toContainText(wording);
        await expect(notice).toHaveClass(/\bnotice-warning\b/);
        expect(await notice.getAttribute('role')).toBeNull();
        await expect(page.locator('main').getByRole('alert')).toHaveCount(0);
        const boundary = await notice.evaluate(element => ({ style: getComputedStyle(element).borderTopStyle, width: parseFloat(getComputedStyle(element).borderTopWidth) }));
        expect(boundary).toEqual({ style: 'dashed', width: 1 });
        await expect(page.locator('.data-table')).toHaveCount(0);
        await noPageOverflow(page);
      }
      expect(errors).toEqual([]);
    });
  });
});
