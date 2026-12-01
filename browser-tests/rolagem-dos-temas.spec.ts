/**
 * A rolagem de cada um dos 29 temas, nos dois modos e nos três tamanhos: o polegar tem a cor do tom que o tema declara
 * (`scrollThumbTone`), área de cor de pelo menos 2 px, contraste de pelo menos 2:1 contra o fundo em repouso e 3:1 com o ponteiro
 * em cima, e a largura de desktop não encolheu em relação à de antes da fase 2.
 *
 * Critério de contraste: o polegar (cor computada, com a opacidade de repouso ou de hover) composto sobre o trilho composto sobre
 * o fundo do escopo, contra o próprio fundo (razão de luminância WCAG). Não há norma para barra de rolagem: 2:1 e 3:1 são o piso
 * que o dono aprovou para a proposta da fase 2.
 *
 * LIMITES DECLARADOS (R18): Chromium headless; mede o estilo computado de `::-webkit-scrollbar-*`, não o pixel; o `:hover` do
 * pseudo-elemento não é computável, então a opacidade de hover vem da variável `--scroll-thumb-hover` do escopo e a cor é a do
 * polegar em repouso; lê o `dist/` só para o CSS global, então sem `npm run build` recente mede o build anterior; Firefox não é medido.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, expect, test } from '@playwright/test';
import { buildHarness } from './build-harness.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENTRY = path.join(ROOT, 'browser-tests', 'fixtures', 'rolagem-dos-temas-entry.tsx');
const MIN_COLOR_AREA = 2;
const MIN_REST_RATIO = 2;
const MIN_HOVER_RATIO = 3;
const CHANNEL_TOLERANCE = 2;
/** O tom aprovado de cada tema (o mesmo de `themeScrollbars.test.ts`, lido aqui do estilo computado, não do dado). */
const TONE: Record<string, 'neutral' | 'primary' | 'text'> = {
    'sarak-sovereign': 'primary', 'cyberpunk-neon': 'primary', 'industrial-terminal': 'text', 'neo-brutalism': 'text', 'nebula-space': 'primary',
    'kinetic-flow': 'primary', 'cyber-retro-wave': 'primary', 'minimalist-airy': 'text', 'data-terminal': 'text', 'neumorphic-mobile': 'text',
    'golden-hour': 'text', 'aurora-veil': 'primary', 'blueprint-protocol': 'primary', 'editorial-ink': 'text', 'organic-clay': 'text',
    'high-contrast': 'text', 'corporate-ledger': 'text', 'playful-pastel': 'primary', 'sarak-sovereign-classic': 'primary',
    'cyberpunk-neon-classic': 'primary', 'industrial-terminal-classic': 'primary', 'cyber-retro-wave-classic': 'primary', 'nature-breeze': 'primary',
    'neo-brutalism-classic': 'text', 'dot-matrix-elegant': 'primary',
    mostarda: 'text', grafite: 'text', ardosia: 'primary', musgo: 'primary',
};
/** A largura de desktop de antes da fase 2 era de 6 px ou mais em todos os temas, menos neste (4 px). */
const NARROW_DESKTOP_BEFORE = 'dot-matrix-elegant';
const DESKTOP_MIN_WIDTH = 6;
const VIEWPORTS = [{ name: 'celular', width: 390 }, { name: 'tablet', width: 800 }, { name: 'desktop', width: 1400 }] as const;

interface Measure { thumb: number[]; expected: number[]; width: number; border: number; restRatio: number; hoverRatio: number }

test('a rolagem de cada tema bate com o tom aprovado, é visível e tem área de cor nos três tamanhos', async () => {
    const { outDir, htmlPath } = await buildHarness(ENTRY);
    const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
    try {
        for (const viewport of VIEWPORTS) {
            const page = await browser.newPage({ viewport: { width: viewport.width, height: 900 } });
            await page.goto(pathToFileURL(htmlPath).href);
            await expect(page.locator('[data-case="sarak-sovereign/native"] [data-scroller]')).toBeVisible();
            const measures = await page.evaluate((toneByTheme) => {
                const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
                const parse = (color: string): number[] => {
                    pixel.clearRect(0, 0, 1, 1);
                    pixel.fillStyle = color;
                    pixel.fillRect(0, 0, 1, 1);
                    const data = pixel.getImageData(0, 0, 1, 1).data;
                    return [data[0], data[1], data[2], data[3] / 255];
                };
                const over = (top: number[], base: number[]): number[] => [0, 1, 2].map((index) => top[index] * top[3] + base[index] * (1 - top[3]));
                const luminance = (color: number[]): number => {
                    const channel = (value: number): number => { const unit = value / 255; return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4; };
                    return 0.2126 * channel(color[0]) + 0.7152 * channel(color[1]) + 0.0722 * channel(color[2]);
                };
                const ratio = (a: number[], b: number[]): number => { const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (light + 0.05) / (dark + 0.05); };
                const roleColor: Record<string, string> = { neutral: 'var(--scroll-thumb)', primary: 'var(--sarak-color-primary, var(--theme-primary))', text: 'var(--text-main, var(--sarak-text-main))' };
                const result: Record<string, Measure> = {};
                document.querySelectorAll('[data-case]').forEach((scope) => {
                    const id = scope.getAttribute('data-case')!;
                    const scroller = scope.querySelector('[data-scroller]') as HTMLElement;
                    const probe = document.createElement('i');
                    probe.style.color = roleColor[toneByTheme[id.split('/')[0]]];
                    scope.appendChild(probe);
                    const expected = parse(getComputedStyle(probe).color);
                    probe.remove();
                    const background = parse(getComputedStyle(scope).backgroundColor);
                    const base = background[3] === 1 ? background : [...over(background, [128, 128, 128, 1]), 1];
                    const track = [...over(parse(getComputedStyle(scroller, '::-webkit-scrollbar-track').backgroundColor), base), 1];
                    const thumbStyle = getComputedStyle(scroller, '::-webkit-scrollbar-thumb');
                    const thumb = parse(thumbStyle.backgroundColor);
                    const hoverAlpha = Number.parseFloat(getComputedStyle(scope).getPropertyValue('--scroll-thumb-hover'));
                    result[id] = {
                        thumb, expected,
                        width: Number.parseFloat(getComputedStyle(scroller, '::-webkit-scrollbar').width),
                        border: Number.parseFloat(thumbStyle.borderTopWidth),
                        restRatio: ratio(over(thumb, track), base),
                        hoverRatio: ratio(over([thumb[0], thumb[1], thumb[2], hoverAlpha], track), base),
                    };
                });
                return result;
            }, TONE);
            console.log('MEDIDA', viewport.name, JSON.stringify(measures));
            expect(Object.keys(measures)).toHaveLength(Object.keys(TONE).length * 2);
            for (const [id, measure] of Object.entries(measures)) {
                const [themeId, which] = id.split('/');
                const label = `${viewport.name} ${themeId} (${which})`;
                [0, 1, 2].forEach((channel) => expect(Math.abs(measure.thumb[channel] - measure.expected[channel]), `${label}: o polegar tem a cor do tom ${TONE[themeId]}`).toBeLessThanOrEqual(CHANNEL_TOLERANCE));
                expect(measure.width - 2 * measure.border, `${label}: área de cor do polegar`).toBeGreaterThanOrEqual(MIN_COLOR_AREA);
                expect(measure.restRatio, `${label}: contraste do polegar em repouso`).toBeGreaterThanOrEqual(MIN_REST_RATIO);
                expect(measure.hoverRatio, `${label}: contraste do polegar com o ponteiro`).toBeGreaterThanOrEqual(MIN_HOVER_RATIO);
                if (viewport.name === 'desktop' && themeId !== NARROW_DESKTOP_BEFORE) expect(measure.width, `${label}: a largura de desktop não encolheu`).toBeGreaterThanOrEqual(DESKTOP_MIN_WIDTH);
            }
            await page.close();
        }
    } finally {
        await browser.close();
        fs.rmSync(outDir, { recursive: true, force: true });
    }
});
