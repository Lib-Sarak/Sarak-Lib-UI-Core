/**
 * Texto de cartão do painel de customização: nenhum nome ou descrição fica cortado. Percorre as decisões do painel e
 * mede todo texto dentro de um cartão (botão, radio ou item de lista): `scrollWidth > clientWidth` sem reticências, ou
 * recortado por um ancestral `overflow: hidden`.
 *
 * LIMITES DECLARADOS (R18): Chromium headless; lê `src/` pelo esbuild do harness; mede os textos folha de cada
 * decisão aberta, não cada estado interativo (hover, foco); fontes do Google Fonts (sem rede, cai na reserva).
 */
import { test, expect, chromium, type Browser, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildHarness } from './build-harness.mjs';
import { prazoDeTeste } from '../src/shared/testing/prazoDeTeste';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ENTRY = path.join(HERE, 'fixtures', 'cartoes-do-painel-entry.tsx');
const THEMES = ['sarak-sovereign', 'editorial-ink', 'neumorphic-mobile', 'golden-hour'];
const WIDTHS = [1440, 1280, 1024, 390];

let browser: Browser;
let harnessDirectory: string;
let harnessUrl: string;

interface Clipped { text: string; client: number; scroll: number; why: string }

test.beforeAll(async () => {
    const executablePath = process.env.SARAK_CHROMIUM_EXECUTABLE_PATH;
    browser = await chromium.launch(executablePath ? { executablePath } : {});
    const harness = await buildHarness(ENTRY);
    harnessDirectory = harness.outDir;
    harnessUrl = pathToFileURL(harness.htmlPath).href;
});

test.afterAll(async () => {
    if (browser) await browser.close();
    if (harnessDirectory) fs.rmSync(harnessDirectory, { recursive: true, force: true });
});

const measureClipped = (page: Page): Promise<Clipped[]> => page.evaluate(() => {
    const found: Clipped[] = [];
    (window as unknown as { __medidos: number }).__medidos = (window as unknown as { __medidos?: number }).__medidos ?? 0;
    const leaves = Array.from(document.querySelectorAll<HTMLElement>('.sarak-panel-column *'))
        .filter((node) => node.children.length === 0 && (node.textContent ?? '').trim().length > 0);
    for (const leaf of leaves) {
        const style = getComputedStyle(leaf);
        if (style.display === 'none' || leaf.getClientRects().length === 0 || leaf.closest('.sr-only') || style.visibility === 'hidden') continue;
        (window as unknown as { __medidos: number }).__medidos += 1;
        const text = (leaf.textContent ?? '').trim();
        if (leaf.scrollWidth > leaf.clientWidth + 1 && style.textOverflow !== 'ellipsis') {
            found.push({ text, client: leaf.clientWidth, scroll: leaf.scrollWidth, why: 'scrollWidth > clientWidth' });
            continue;
        }
        const box = leaf.getBoundingClientRect();
        for (let ancestor = leaf.parentElement; ancestor && ancestor !== document.body; ancestor = ancestor.parentElement) {
            const overflow = getComputedStyle(ancestor).overflowX;
            if (overflow !== 'hidden' && overflow !== 'clip') continue;
            const clip = ancestor.getBoundingClientRect();
            if (box.right > clip.right + 1 || box.left < clip.left - 1) {
                found.push({ text, client: Math.round(clip.width), scroll: Math.round(box.width), why: 'recortado por ancestral overflow:hidden' });
                break;
            }
        }
    }
    return found;
});

/** Mede a decisão aberta e rola a coluna passo a passo medindo de novo: os cartões entram na tela sob demanda. */
const measureScrolling = async (page: Page): Promise<Clipped[]> => {
    const found: Clipped[] = [...(await measureClipped(page))];
    const steps = await page.evaluate(() => {
        const column = document.querySelector<HTMLElement>('.sarak-panel-column');
        const inside = Array.from(column?.querySelectorAll<HTMLElement>('*') ?? []);
        const outside: HTMLElement[] = [];
        for (let node = column; node; node = node.parentElement) outside.push(node);
        const scroller = [...inside, ...outside]
            .find((node) => ['auto', 'scroll'].includes(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight + 8);
        scroller?.setAttribute('data-rolagem-193', '');
        return scroller ? Math.ceil(scroller.scrollHeight / Math.max(1, scroller.clientHeight * 0.7)) : 0;
    });
    for (let step = 1; step <= Math.min(steps, 40); step += 1) {
        await page.evaluate(() => {
            const scroller = document.querySelector<HTMLElement>('[data-rolagem-193]');
            scroller?.scrollBy(0, scroller.clientHeight * 0.7);
        });
        await page.waitForTimeout(PAINT_MS);
        found.push(...(await measureClipped(page)));
    }
    await page.evaluate(() => document.querySelector('[data-rolagem-193]')?.removeAttribute('data-rolagem-193'));
    return found;
};

const PAINT_MS = 150;
const PANEL_READY_MS = prazoDeTeste(90_000);
const CLICK_MS = prazoDeTeste(5_000);

/** Abre todo grupo recolhido da decisão aberta (famílias de paleta, listas de tema), para o texto dele entrar na medida. */
const expandCollapsed = async (page: Page): Promise<void> => {
    const collapsed = page.locator('.sarak-panel-column [data-group-toggle][aria-expanded="false"]');
    for (let guard = 0; guard < 30 && (await collapsed.count()) > 0; guard += 1) {
        await collapsed.first().click({ timeout: CLICK_MS });
    }
};

for (const theme of THEMES) {
    for (const width of WIDTHS) {
        for (const light of width === 1440 || width === 390 ? [false, true] : [false]) {
            test(`cartões do painel sem texto cortado — ${theme}, ${width}px, ${light ? 'claro' : 'escuro'}`, async () => {
                const page = await browser.newPage({ viewport: { width, height: 900 } });
                await page.goto(`${harnessUrl}?tema=${theme}${light ? '&claro=1' : ''}`);
                const column = page.locator('.sarak-panel-column');
                const rows = column.locator('[data-decision-row]');
                await expect(rows.first()).toBeVisible({ timeout: PANEL_READY_MS });
                await page.evaluate(() => document.fonts.ready);
                const back = page.getByRole('button', { name: 'Voltar para a lista de decisões' });
                const decisionCount = await rows.count();
                expect(decisionCount, 'o painel deve listar as decisões').toBeGreaterThan(5);
                const clipped: Clipped[] = await measureClipped(page);
                const report: string[] = [];
                for (let index = 0; index < decisionCount; index += 1) {
                    if (await back.isVisible()) await back.click({ timeout: CLICK_MS });
                    const row = rows.nth(index);
                    const id = (await row.getAttribute('data-decision-row')) ?? String(index);
                    await row.click({ timeout: CLICK_MS });
                    await expect(back).toBeVisible({ timeout: CLICK_MS });
                    await expect(rows, `a decisão ${id} não carregou`).toHaveCount(0, { timeout: PANEL_READY_MS });
                    await expandCollapsed(page);
                    await page.evaluate(() => document.fonts.ready);
                    const before = await page.evaluate(() => (window as unknown as { __medidos: number }).__medidos);
                    clipped.push(...(await measureScrolling(page)).map((item) => ({ ...item, text: `[${id}] ${item.text}` })));
                    const after = await page.evaluate(() => (window as unknown as { __medidos: number }).__medidos);
                    expect(after - before, `a decisão ${id} não mediu texto`).toBeGreaterThan(0);
                    report.push(`${id}=${after - before}`);
                }
                console.log(`${theme} ${width} ${light ? 'claro' : 'escuro'}: ${report.join(' ')}`);
                await page.close();
                const unique = Array.from(new Map(clipped.map((item) => [`${item.text}|${item.why}`, item])).values());
                expect(unique, JSON.stringify(unique, null, 1)).toEqual([]);
            });
        }
    }
}
