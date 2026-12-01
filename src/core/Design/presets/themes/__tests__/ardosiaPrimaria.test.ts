// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { deriveCategoricalPalette } from '../../../../../components/engines/charts/SubEngines/categoricalPalette';
import { SARAK_ALL_THEMES } from '../all';
import { composeThemeForMode } from '../compose';

/**
 * A primária que o dono aprovou para a Ardósia (índigo, H237) tem de chegar à tela, e não só ao token `primaryColor`:
 * o botão primário, o título, o gráfico, o anel de foco e o item ativo da barra saem de papéis que a paleta calcula da base
 * dela (H214) e que o tema sobrescreve. Sem a sobrescrita, a Ardósia vira o azul do `blueprint-protocol` (H211).
 */
const VISIBLE_PRIMARY_ROLES = [
    'primaryColor', 'btnPrimaryBg', 'titleColor', 'cardTitleColor', 'chartColorPalette', 'inputFocusBorderColor',
    'navItemActiveColor', 'navActiveMarkerColor', 'switchTrackActiveBg', 'checkboxActiveColor',
] as const;
/** Os papéis que a paleta também calcula da base H214 e que aparecem na vitrine: destaque, terciária, balão, pulso e véu do hover. */
const FAMILY_ROLES = ['accentColor', 'tertiaryColor', 'chatUserBg', 'switchPulseColor', 'sidebarHoverColor'] as const;
const MIN_HUE = 234;
const MAX_HUE = 240;
const FAMILY_MIN_HUE = 228;
const FAMILY_MAX_HUE = 242;
const BLUEPRINT_HUE = 211;
const MIN_DISTANCE_FROM_BLUEPRINT = 20;
const TEXT_MIN = 4.5;
const ICON_MIN = 3;

const channels = (color: string): [number, number, number] => {
    const rgba = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
    if (rgba) return [Number(rgba[1]), Number(rgba[2]), Number(rgba[3])];
    const n = parseInt(color.slice(1, 7), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
};

const hueOf = (color: string): number => {
    const [red, green, blue] = channels(color).map((value) => value / 255);
    const max = Math.max(red, green, blue);
    const delta = max - Math.min(red, green, blue);
    const sector = max === red ? ((green - blue) / delta) % 6 : max === green ? (blue - red) / delta + 2 : (red - green) / delta + 4;
    return Math.round((sector * 60 + 360) % 360);
};

const luminance = (color: string): number => {
    const [red, green, blue] = channels(color).map((value) => {
        const unit = value / 255;
        return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrast = (foreground: string, background: string): number => {
    const [high, low] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return (high + 0.05) / (low + 0.05);
};

const ardosia = SARAK_ALL_THEMES.find((theme) => theme.id === 'ardosia')!;
const compose = (mode: 'dark' | 'light') => composeThemeForMode(ardosia as never, mode) as unknown as Record<string, string>;

describe('Ardósia — a primária aprovada chega à tela nos dois modos', () => {
    it.each(['dark', 'light'] as const)('modo %s: os papéis visíveis da primária ficam no índigo, longe do azul de H211 do blueprint-protocol', (mode) => {
        const design = compose(mode);
        VISIBLE_PRIMARY_ROLES.forEach((role) => {
            const hue = hueOf(design[role]);
            expect(hue, `${mode} ${role} = ${design[role]} (H${hue})`).toBeGreaterThanOrEqual(MIN_HUE);
            expect(hue, `${mode} ${role} = ${design[role]} (H${hue})`).toBeLessThanOrEqual(MAX_HUE);
            expect(Math.abs(hue - BLUEPRINT_HUE), `${mode} ${role}`).toBeGreaterThanOrEqual(MIN_DISTANCE_FROM_BLUEPRINT);
        });
    });

    it.each(['dark', 'light'] as const)('modo %s: destaque, terciária, balão, pulso do interruptor e véu do hover seguem a família da primária', (mode) => {
        const design = compose(mode);
        FAMILY_ROLES.forEach((role) => {
            const hue = hueOf(design[role]);
            expect(hue, `${mode} ${role} = ${design[role]} (H${hue})`).toBeGreaterThanOrEqual(FAMILY_MIN_HUE);
            expect(hue, `${mode} ${role} = ${design[role]} (H${hue})`).toBeLessThanOrEqual(FAMILY_MAX_HUE);
        });
    });

    it.each(['dark', 'light'] as const)('modo %s: a 1ª série que o motor de gráfico pinta (e não só o token de entrada) fica no índigo', (mode) => {
        const design = compose(mode);
        // as mesmas entradas de `resolvePalette` em `useEChartsTheme`: o motor ajusta cada cor de marca ao contraste e ao croma da superfície
        const palette = deriveCategoricalPalette({
            brand: [design.chartColorPalette, design.secondaryColor, design.accentColor, design.tertiaryColor],
            mode,
            surface: design.colorBgBody,
        });
        const hue = hueOf(palette[0]);
        expect(hue, `${mode} 1ª série = ${palette[0]} (H${hue})`).toBeGreaterThanOrEqual(MIN_HUE);
        expect(hue, `${mode} 1ª série = ${palette[0]} (H${hue})`).toBeLessThanOrEqual(MAX_HUE);
    });

    it.each(['dark', 'light'] as const)('modo %s: o botão primário é exatamente a primária que o tema declara', (mode) => {
        const design = compose(mode);
        expect(design.btnPrimaryBg).toBe(design.primaryColor);
    });
});

describe('Ardósia — a barra lateral', () => {
    it('o tema declara a barra lateral no tom `surface`', () => {
        expect((ardosia.design as Record<string, unknown>).sidebarTone).toBe('surface');
    });

    it('no escuro a barra lateral não é mais escura que o fundo: segue a família da superfície, e não a escala 900 da paleta (quase preta)', () => {
        const design = compose('dark');
        expect(luminance(design.sidebarColor), `barra ${design.sidebarColor} contra o fundo ${design.colorBgBody}`).toBeGreaterThanOrEqual(luminance(design.colorBgBody));
        expect(design.sidebarColor).toBe(design.surfaceColor);
    });

    it.each(['dark', 'light'] as const)('modo %s: item e cargo do usuário passam de 4,5:1 e o ícone de 3:1 sobre a barra e o rodapé dela', (mode) => {
        const design = compose(mode);
        (['sidebarColor', 'sidebarFooterBackground'] as const).forEach((surface) => {
            expect(contrast(design.sidebarItemTextColor, design[surface]), `${mode} sidebarItemTextColor sobre ${surface}`).toBeGreaterThanOrEqual(TEXT_MIN);
            expect(contrast(design.sidebarIconColor, design[surface]), `${mode} sidebarIconColor sobre ${surface}`).toBeGreaterThanOrEqual(ICON_MIN);
        });
    });
});
