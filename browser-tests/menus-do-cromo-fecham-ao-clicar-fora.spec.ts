/**
 * Em navegador real, no cromo de fábrica, o ⚙ de preferências, o seletor de idioma e as notificações fecham com um clique num ponto
 * vazio do conteúdo, e o ⚙ e as notificações também com Esc.
 *
 * -------------------------------------------------------------------------
 * LIMITES DECLARADOS (R18) — o que esta medição NÃO vê
 * -------------------------------------------------------------------------
 * 1. Só a 1440×900, em Chromium headless, com o mouse; toque e a gaveta do celular ficam de fora.
 * 2. Dois temas, um de cada orientação de barra (lateral e topo), pela `navigationStyle` declarada na cena.
 * 3. O clique é num ponto vazio da área de conteúdo (900,600); outros alvos de clique fora não entram.
 * -------------------------------------------------------------------------
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { buildHarness } from './build-harness.mjs';

const ENTRY = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'barra-lateral-anatomia-entry.tsx');
const IN_MENU = { preferenceFontSizePosition: 'menu', preferenceNavigationStylePosition: 'menu', preferenceModePosition: 'menu' };
const BARS = ['sidebar', 'topbar'] as const;

let harnessDirectory: string;
let harnessUrl: string;

test.beforeAll(async () => {
    const harness = await buildHarness(ENTRY, { useSourceLibrary: true });
    harnessDirectory = harness.outDir;
    harnessUrl = pathToFileURL(harness.htmlPath).href;
});

test.afterAll(() => {
    if (harnessDirectory) fs.rmSync(harnessDirectory, { recursive: true, force: true });
});

interface MenuCase {
    name: string;
    /** O gatilho na barra (a lateral e o topo nomeiam o botão de formas diferentes). */
    trigger: (page: Page) => Locator;
    /** O que aparece quando o menu está aberto. */
    opened: (page: Page) => Locator;
}

const MENUS: MenuCase[] = [
    { name: '⚙ de preferências', trigger: (page) => page.getByRole('button', { name: 'Preferências' }), opened: (page) => page.getByRole('menu', { name: 'Preferências' }) },
    { name: 'idioma', trigger: (page) => page.locator('button[aria-haspopup="menu"]', { hasText: /\bpt\b|PT/ }).first(), opened: (page) => page.getByText('English') },
    { name: 'notificações', trigger: (page) => page.getByRole('button', { name: 'Notificações' }), opened: (page) => page.getByRole('menu', { name: 'Notificações' }) },
];

const openScene = async (page: Page, theme: string, bar: (typeof BARS)[number]): Promise<void> => {
    const query = new URLSearchParams({ design: JSON.stringify({ navigationStyle: bar, ...IN_MENU }) });
    if (theme) query.set('theme', theme);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${harnessUrl}?${query.toString()}`);
    await expect(page.getByTestId('content')).toBeVisible();
    await page.waitForFunction(() => document.querySelector('[aria-current="page"]') !== null);
};

for (const theme of ['corporate-ledger', '']) {
    for (const bar of BARS) {
        for (const menu of MENUS) {
            test(`${theme || 'padrao'}, ${bar === 'sidebar' ? 'lateral' : 'topo'}: ${menu.name} fecha ao clicar fora`, async ({ page }) => {
                await openScene(page, theme, bar);
                await menu.trigger(page).click();
                await expect(menu.opened(page)).toBeVisible();

                await page.mouse.click(900, 600);

                await expect(menu.opened(page)).toHaveCount(0);
            });
        }
    }
}

for (const menu of MENUS.filter((entry) => entry.name !== 'idioma')) {
    test(`${menu.name} fecha com Esc e o foco volta ao gatilho`, async ({ page }) => {
        await openScene(page, '', 'topbar');
        await menu.trigger(page).click();
        await expect(menu.opened(page)).toBeVisible();

        await page.keyboard.press('Escape');

        await expect(menu.opened(page)).toHaveCount(0);
        await expect(menu.trigger(page)).toBeFocused();
    });
}
