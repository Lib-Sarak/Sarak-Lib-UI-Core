/**
 * A barra de rolagem na decisão Barras: o trilho segue o texto do tema (aparece no claro e no escuro) e o tom do polegar
 * (`scrollThumbTone`) muda a cor computada nos dois modos, com o padrão `neutral` igual à cor neutra da paleta de sempre.
 * A rolagem da prévia do painel (`.custom-scrollbar`) dá, para o mesmo tema, a mesma cor de polegar e de trilho que a do sistema,
 * e o `:hover` das duas leva o tom.
 *
 * Critério do trilho: o trilho, composto sobre o fundo do escopo, difere dele em pelo menos `TRACK_MIN_DELTA` por canal (o mesmo
 * piso de área grande de `previa-mostra-a-opcao.spec.ts`). O trilho branco fixo de antes, sobre um fundo claro, dá diferença zero.
 *
 * LIMITES DECLARADOS (R18): Chromium headless, um tema escuro (`sarak-sovereign`) e um claro (`minimalist-airy`); lê o `dist/`
 * (CSS) — sem `npm run build` recente mede o build anterior; mede o estilo computado de `::-webkit-scrollbar-*`, não o pixel.
 * O `:hover` do pseudo-elemento não é computável: a prova é a leitura da regra (a global, no texto de `dist/sarak.css`; a da
 * prévia, no texto do `<style>` dela). Firefox não é medido.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, expect, test } from '@playwright/test';
import { buildHarness } from './build-harness.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENTRY = path.join(ROOT, 'browser-tests', 'fixtures', 'rolagem-em-barras-entry.tsx');
const DIST_CSS = path.join(ROOT, 'dist', 'sarak.css');
const TRACK_MIN_DELTA = 6;
const THEMES = ['sarak-sovereign', 'minimalist-airy'];
const TONES = ['neutral', 'primary', 'text'];
const CASES = THEMES.flatMap((theme) => TONES.map((tone) => `${theme}/${tone}`));

interface Colors { scrollbarColor: string; thumb: string; thumbSemAtributo: string; track: string }
interface Measure { sistema: Colors; previa: Colors; body: string }

/** `color(srgb r g b / a)`, `#rrggbb`, `rgb(...)` ou `rgba(...)`, em canais 0-255 e alfa. */
const parse = (value: string): { rgb: number[]; alpha: number } => {
    const hex = /^#([0-9a-f]{6})$/i.exec(value);
    if (hex) return { rgb: [0, 2, 4].map((at) => parseInt(hex[1].slice(at, at + 2), 16)), alpha: 1 };
    const legacy = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/.exec(value);
    if (legacy) return { rgb: [Number(legacy[1]), Number(legacy[2]), Number(legacy[3])], alpha: legacy[4] === undefined ? 1 : Number(legacy[4]) };
    const modern = /^color\(srgb ([\d. ]+?)(?: \/ ([\d.]+))?\)$/.exec(value);
    if (!modern) throw new Error(`cor ilegível: ${value}`);
    return { rgb: modern[1].trim().split(/\s+/).map((channel) => Number(channel) * 255), alpha: modern[2] === undefined ? 1 : Number(modern[2]) };
};

/** A maior diferença de canal entre o trilho composto sobre o fundo e o próprio fundo. */
const trackDelta = (track: string, background: string): number => {
    const over = parse(track);
    const base = parse(background);
    return Math.max(...base.rgb.map((channel, index) => Math.abs(over.rgb[index] * over.alpha + channel * (1 - over.alpha) - channel)));
};

/** O corpo da regra `::-webkit-scrollbar-thumb:hover` mais próximo do fim (a global) no texto do CSS publicado. */
const globalHoverRule = (): string => {
    const rules = [...fs.readFileSync(DIST_CSS, 'utf8').matchAll(/::-webkit-scrollbar-thumb:hover\s*\{([^}]*)\}/g)].map((match) => match[1]);
    return rules.find((body) => body.includes('--scroll-thumb-hover')) ?? '';
};

test('o trilho aparece nos dois modos, os três tons mudam o polegar e a prévia dá a mesma cor do sistema', async () => {
    const { outDir, htmlPath } = await buildHarness(ENTRY);
    const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
    const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
    try {
        await page.goto(pathToFileURL(htmlPath).href);
        await expect(page.locator('[data-case="sarak-sovereign/neutral"] [data-scroller="sistema"]')).toBeVisible();
        const measures: Record<string, Measure> = {};
        for (const id of CASES) {
            measures[id] = await page.locator(`[data-case="${id}"]`).evaluate((scope) => {
                const read = (kind: string): Colors => {
                    const scroller = scope.querySelector(`[data-scroller="${kind}"]`)!;
                    const thumb = (): string => getComputedStyle(scroller, '::-webkit-scrollbar-thumb').backgroundColor;
                    const had = scope.getAttribute('data-sx-scroll-thumb-tone');
                    const withTone = thumb();
                    scope.removeAttribute('data-sx-scroll-thumb-tone');
                    const without = thumb();
                    if (had !== null) scope.setAttribute('data-sx-scroll-thumb-tone', had);
                    return { scrollbarColor: getComputedStyle(scroller).scrollbarColor, thumb: withTone, thumbSemAtributo: without, track: getComputedStyle(scroller, '::-webkit-scrollbar-track').backgroundColor };
                };
                return { sistema: read('sistema'), previa: read('previa'), body: getComputedStyle(scope).getPropertyValue('--sarak-bg-body').trim() };
            });
        }
        console.log('MEDIDA', JSON.stringify(measures, null, 1));
        for (const theme of THEMES) {
            const [neutral, primary, text] = TONES.map((tone) => measures[`${theme}/${tone}`]);
            expect(neutral.sistema.scrollbarColor, `${theme}: o Chromium não recebe scrollbar-color (ele desligaria o ::-webkit-scrollbar)`).toBe('auto');
            expect(primary.sistema.thumb, `${theme}: da marca difere da neutra`).not.toBe(neutral.sistema.thumb);
            expect(text.sistema.thumb, `${theme}: discreta difere da neutra`).not.toBe(neutral.sistema.thumb);
            expect(text.sistema.thumb, `${theme}: discreta difere da da marca`).not.toBe(primary.sistema.thumb);
            expect(neutral.sistema.thumb, `${theme}: o padrão é a cor da paleta de sempre (sem o atributo, a mesma)`).toBe(neutral.sistema.thumbSemAtributo);
            expect(trackDelta(neutral.sistema.track, neutral.body), `${theme}: o trilho aparece sobre o fundo`).toBeGreaterThanOrEqual(TRACK_MIN_DELTA);
        }
        for (const id of CASES) {
            expect(measures[id].previa.thumb, `${id}: polegar da prévia = polegar do sistema`).toBe(measures[id].sistema.thumb);
            expect(measures[id].previa.track, `${id}: trilho da prévia = trilho do sistema`).toBe(measures[id].sistema.track);
        }
        expect(globalHoverRule(), 'o :hover global lê o tom escolhido').toContain('--scroll-thumb-picked');
        // O CSSOM esvazia o shorthand `background` com `var()`; o texto do `<style>` é o que a regra declara.
        const previewCss = await page.locator('#preview-scrollbar-css').textContent();
        const previewHover = /thumb:hover\s*\{([^}]*)\}/.exec(previewCss ?? '')?.[1] ?? '';
        expect(previewHover, 'o :hover da prévia lê o tom escolhido').toContain('--scroll-thumb-picked');
    } finally {
        await page.close();
        await browser.close();
        fs.rmSync(outDir, { recursive: true, force: true });
    }
});
