/**
 * Rodapé do modal: nenhum botão do `overlay.confirm` sai do painel do modal, em tema de fonte larga, em português e
 * alemão, em tela larga e estreita.
 *
 * Prévia para o dono: com `SARAK_PREVIA_193_DIR` definida, grava uma captura por combinação.
 *
 * LIMITES DECLARADOS (R18): Chromium headless; lê `src/` pelo esbuild do harness (não mede o `dist/`); as fontes dos
 * temas vêm do Google Fonts (sem rede, cai na fonte reserva e a medida fica mais branda); mede o diálogo aberto
 * sozinho, não dentro do painel de customização.
 */
import { test, expect, chromium, type Browser } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildHarness } from './build-harness.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ENTRY = path.join(HERE, 'fixtures', 'rodape-do-modal-entry.tsx');
const PREVIEW_DIR = process.env.SARAK_PREVIA_193_DIR;
const THEMES = ['editorial-ink', 'golden-hour'];
const LANGUAGES = ['pt', 'de'];
const WIDTHS = [1440, 390];
const TOLERANCE = 0.5;

let browser: Browser;
let harnessDirectory: string;
let harnessUrl: string;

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

for (const theme of THEMES) {
    for (const language of LANGUAGES) {
        for (const width of WIDTHS) {
            test(`rodapé do diálogo fica dentro do painel — ${theme}, ${language}, ${width}px`, async () => {
                const page = await browser.newPage({ viewport: { width, height: 800 } });
                await page.goto(`${harnessUrl}?tema=${theme}&idioma=${language}`);
                const dialog = page.getByRole('dialog');
                const footerButtons = dialog.locator('.border-t').getByRole('button');
                await expect(footerButtons).toHaveCount(2);
                await page.evaluate(() => document.fonts.ready);
                const panel = await dialog.evaluate((node) => {
                    const box = node.getBoundingClientRect();
                    return { left: box.left, right: box.right };
                });
                const buttons = await footerButtons.evaluateAll((nodes) => nodes.map((node) => {
                    const box = node.getBoundingClientRect();
                    return { name: node.textContent ?? '', left: box.left, right: box.right };
                }));
                if (PREVIEW_DIR) {
                    fs.mkdirSync(PREVIEW_DIR, { recursive: true });
                    await page.screenshot({ path: path.join(PREVIEW_DIR, `${theme}-${language}-${width}.png`) });
                }
                await page.close();
                for (const button of buttons) {
                    expect(button.left, `${button.name} sai pela esquerda (painel ${panel.left})`).toBeGreaterThanOrEqual(panel.left - TOLERANCE);
                    expect(button.right, `${button.name} sai pela direita (painel ${panel.right})`).toBeLessThanOrEqual(panel.right + TOLERANCE);
                }
            });
        }
    }
}
