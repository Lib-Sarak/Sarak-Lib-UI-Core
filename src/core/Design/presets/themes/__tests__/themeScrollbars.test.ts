// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { ScrollbarsSchema } from '../../../schema/scrollbars';
import { SARAK_ALL_THEMES } from '../all';

/** O tom do polegar que cada tema declara: combina com a identidade e com a Personalidade mais próxima dele. */
const THUMB_TONE: Readonly<Record<string, 'neutral' | 'primary' | 'text'>> = {
    'sarak-sovereign': 'primary', 'cyberpunk-neon': 'primary', 'industrial-terminal': 'text', 'neo-brutalism': 'text', 'nebula-space': 'primary',
    'kinetic-flow': 'primary', 'cyber-retro-wave': 'primary', 'minimalist-airy': 'text', 'data-terminal': 'text', 'neumorphic-mobile': 'text',
    'golden-hour': 'text', 'aurora-veil': 'primary', 'blueprint-protocol': 'primary', 'editorial-ink': 'text', 'organic-clay': 'text',
    'high-contrast': 'text', 'corporate-ledger': 'text', 'playful-pastel': 'primary', 'sarak-sovereign-classic': 'primary',
    'cyberpunk-neon-classic': 'primary', 'industrial-terminal-classic': 'primary', 'cyber-retro-wave-classic': 'primary', 'nature-breeze': 'primary',
    'neo-brutalism-classic': 'text', 'dot-matrix-elegant': 'primary',
    mostarda: 'text', grafite: 'text', ardosia: 'primary', musgo: 'primary',
};
/** O polegar de menos de 2 px de cor some na tela: a rolagem existiria sem que se visse. */
const MIN_COLOR_AREA = 2;
/** Os cinco temas cuja rolagem fina mantém os 6 px de largura de sempre no desktop (a área de cor é de 4 px). */
const DESKTOP_SIX = ['sarak-sovereign', 'nebula-space', 'minimalist-airy', 'editorial-ink', 'aurora-veil'];
const BREAKPOINTS = ['mob', 'tab', 'desk'] as const;

type Responsive = { mob: number; tab: number; desk: number };
const asResponsive = (value: unknown): Responsive => (typeof value === 'number' ? { mob: value, tab: value, desk: value } : (value as Responsive));
const schemaDefault = (id: string): Responsive => asResponsive(ScrollbarsSchema.tokens.find((token) => token.id === id)!.defaultValue);

describe('rolagem dos temas embarcados', () => {
    it('todo tema embarcado declara o tom do polegar, e nenhum sobra', () => {
        expect(SARAK_ALL_THEMES.map((theme) => theme.id).sort()).toEqual(Object.keys(THUMB_TONE).sort());
    });

    it.each(SARAK_ALL_THEMES.map((theme) => [theme.id, theme] as const))('%s declara o tom aprovado, o polegar com área de cor em todo tamanho e o hover sem ficar abaixo do repouso', (id, theme) => {
        const design = theme.design as Record<string, unknown>;
        expect(design.scrollThumbTone, `${id}.scrollThumbTone`).toBe(THUMB_TONE[id]);
        const width = asResponsive(design.scrollWidth);
        const padding = asResponsive(design.scrollPadding);
        BREAKPOINTS.forEach((breakpoint) => expect(width[breakpoint] - 2 * padding[breakpoint], `${id} ${breakpoint}`).toBeGreaterThanOrEqual(MIN_COLOR_AREA));
        for (const block of [theme.design, theme.contraparte] as Array<Record<string, number> | undefined>) {
            if (!block) continue;
            expect(block.scrollThumbHoverOpacity, `${id}.hover`).toBeGreaterThanOrEqual(block.scrollThumbOpacity);
        }
    });

    it.each(DESKTOP_SIX)('%s mantém 6 px de largura no desktop', (id) => {
        const design = SARAK_ALL_THEMES.find((theme) => theme.id === id)!.design as Record<string, unknown>;
        expect(asResponsive(design.scrollWidth).desk).toBe(6);
    });

    it('o padrão do schema também deixa o polegar com área de cor em todo tamanho', () => {
        const width = schemaDefault('scrollWidth');
        const padding = schemaDefault('scrollPadding');
        BREAKPOINTS.forEach((breakpoint) => expect(width[breakpoint] - 2 * padding[breakpoint], breakpoint).toBeGreaterThanOrEqual(MIN_COLOR_AREA));
    });
});
