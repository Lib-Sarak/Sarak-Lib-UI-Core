import { beforeAll, describe, expect, it } from 'vitest';
import { SIDEBAR_PRESETS, TOPBAR_PRESETS } from '../layout';
import { sarakLoadThemePreset } from '../../themes/registry';
import { findThemeEntry, replaceDesignChoice, recomposeDesignChoices } from '../../../../Provider/utils/designChoices';

const SOVEREIGN = 'sarak-sovereign';
const preset = (id: string) => SIDEBAR_PRESETS.find((entry) => entry.id === id)!;

describe('presets da barra lateral', () => {
    beforeAll(async () => { await sarakLoadThemePreset(SOVEREIGN); });

    it('a Compacta traz o tom Superfície da lateral, que a separa da Limpa', () => {
        expect(preset('sidebar-compact').design.sidebarTone).toBe('surface');
        expect(preset('sidebar-clean').design.sidebarTone).toBeUndefined();
    });

    it('aplicada a Compacta, a lateral pinta o fundo de superfície e não o neutro', () => {
        const theme = findThemeEntry(undefined, SOVEREIGN)!;
        const draft = recomposeDesignChoices({}, theme) as unknown as Record<string, unknown>;
        const applied = Object.entries(preset('sidebar-compact').design).reduce(
            (current, [key, value]) => replaceDesignChoice(current as unknown as Record<string, unknown>, { [key]: value }, theme) as unknown as Record<string, unknown>,
            draft,
        );
        const neutral = replaceDesignChoice(draft, { sidebarTone: 'neutral' }, theme) as unknown as Record<string, unknown>;
        expect(applied.sidebarTone).toBe('surface');
        expect(applied.sidebarColor).toBeDefined();
        expect(applied.sidebarColor).not.toBe(neutral.sidebarColor);
    });
});

describe('presets da barra de topo que se distinguem pela aparência', () => {
    const topbar = (id: string) => TOPBAR_PRESETS.find((entry) => entry.id === id)!.design as Record<string, unknown>;

    it('a Texturizada mostra o grão e uma linha tracejada grossa o bastante para se separar do fundo, sem escrever cor (a paleta decide)', () => {
        const textured = topbar('topbar-textured');
        expect(textured.topbarBackgroundStyle).toBe('texture');
        expect(Number(textured.topbarNoiseOpacity)).toBeGreaterThanOrEqual(0.5);
        expect(textured.topbarBorderStyle).toBe('dashed');
        expect(Number(textured.topbarBorderWidth)).toBeGreaterThanOrEqual(3);
        expect(Object.keys(textured).filter((key) => /Color$/.test(key))).toEqual([]);
    });

    it('o Vidro usa o fundo de vidro (a cor da paleta, translúcida) com o desfoque, e não escreve cor: reprova se voltar a `solid`', () => {
        const glass = topbar('topbar-glass');
        expect(glass.topbarBackgroundStyle).toBe('glass');
        expect(Number(glass.topbarBlur)).toBeGreaterThan(0);
        expect(Object.keys(glass).filter((key) => /Color$/.test(key))).toEqual([]);
    });

    it('a Texturizada e o Vidro se distinguem pelos tokens: grão, espessura e traço da borda diferem', () => {
        const [textured, glass] = [topbar('topbar-textured'), topbar('topbar-glass')];
        expect(textured.topbarNoiseOpacity).not.toBe(glass.topbarNoiseOpacity);
        expect(textured.topbarBorderStyle).not.toBe(glass.topbarBorderStyle);
        expect(Number(textured.topbarBorderWidth)).toBeGreaterThan(Number(glass.topbarBorderWidth));
    });
});
