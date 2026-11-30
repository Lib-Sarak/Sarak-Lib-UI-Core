import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { beforeEach, describe, it, expect, vi } from 'vitest';
import { ThemeDecisionOptions, type DecisionOptionsContext } from '../ThemeDecisionOptions';
import { DECISIONS } from '../../../utils/decisions';
import { getPresetGroup } from '../../../../../core/Design/presets/components/registry';
import { getPersonality, type Personality } from '../../../../../core/Design/presets/components/personalities';
import type { SarakDesignState } from '../../../../../core/Provider/types';

const mockState = vi.hoisted(() => ({
    personalities: [] as Array<{ id: string; name: string; design: Record<string, unknown> }>,
    themeDesign: {} as Record<string, unknown>,
    confirm: vi.fn(),
}));

// Cada grupo desenha componentes reais; aqui só importa QUAL grupo cada decisão monta.
vi.mock('../../../Canvas/components/PresetsCatalog', () => ({
    PresetsCatalog: ({ group, onApplyPreset }: { group: string; onApplyPreset: (design: Partial<SarakDesignState>, isPartial?: boolean) => void }) => (
        group === 'themes'
            ? <div data-testid={`catalog-${group}`}><button type="button" onClick={() => onApplyPreset(mockState.themeDesign as Partial<SarakDesignState>, false)}>Aplicar tema da galeria</button></div>
            : <div data-testid={`catalog-${group}`} />
    ),
}));
vi.mock('../../../Canvas/components/PersonalityCatalog', () => ({
    PersonalityCatalog: ({ onSelect }: { onSelect: (personality: Personality) => void }) => (
        <div data-testid="catalog-personalities">
            {mockState.personalities.map((personality) => (
                <button key={personality.id} type="button" onClick={() => onSelect(personality as unknown as Personality)}>{personality.name}</button>
            ))}
        </div>
    ),
}));
vi.mock('../PaletteSection', () => ({ PaletteSection: () => <div data-testid="palette-section" /> }));
vi.mock('../ThemeGlobalSettings', () => ({ ThemeGlobalSettings: () => <div data-testid="global-block" /> }));
vi.mock('../../../../../components/atomic/Modals/SarakOverlayProvider', () => ({
    useOverlay: () => ({ open: vi.fn(), close: vi.fn(), confirm: mockState.confirm }),
}));

const context = { sarak: { systemDesign: {} }, draft: {}, updateDraft: vi.fn(), onApplyPreset: vi.fn(), catalogMap: new Map(), previewDevice: 'desktop', currentMode: 'dark', draftMode: 'dark' } as unknown as DecisionOptionsContext;

const groupsOf = (id: string) => DECISIONS.find((decision) => decision.id === id)!.groups;
const corporate = getPersonality('personality-corporate')!;
const glass = getPersonality('personality-glass')!;
const executive = getPersonality('personality-executive')!;

const PersonalityReferenceScenario: React.FC = () => {
    const [draft, setDraft] = useState<Record<string, unknown>>({ ...corporate.design });
    const [referenceDesign, setReferenceDesign] = useState<Record<string, unknown>>({ ...corporate.design });
    const [selectedPersonality, setSelectedPersonality] = useState<Personality | undefined>();
    const applyPreset = (preset: Partial<SarakDesignState>, isPartial?: boolean): void => {
        const design = preset as Record<string, unknown>;
        if (!isPartial) {
            setReferenceDesign(design);
            setDraft(design);
            return;
        }
        setDraft((current) => ({ ...current, ...design }));
    };
    const scenarioContext = {
        ...context,
        sarak: { systemDesign: referenceDesign, allThemes: [] },
        draft,
        onApplyPreset: applyPreset,
        selectedPersonality,
        setSelectedPersonality,
    } as unknown as DecisionOptionsContext;

    return (
        <>
            <ThemeDecisionOptions groups={['themes', 'personalities']} context={scenarioContext} openAll />
            <button type="button" onClick={() => setDraft((current) => ({ ...current, btnBorderRadius: 99 }))}>Editar token manual</button>
            <output data-testid="manual-token">{String(draft.btnBorderRadius)}</output>
        </>
    );
};

const mounted = (id: string): string[] => {
    const { container, unmount } = render(<ThemeDecisionOptions groups={groupsOf(id)} context={context} openAll />);
    const ids = Array.from(container.querySelectorAll('[data-testid]')).map((node) => node.getAttribute('data-testid') as string);
    unmount();
    return ids;
};

describe('ThemeDecisionOptions', () => {
    beforeEach(() => {
        mockState.personalities = [corporate, executive];
        mockState.themeDesign = { ...glass.design };
        mockState.confirm.mockReset().mockResolvedValue(false);
    });

    it.each([
        ['theme', ['catalog-personalities', 'catalog-themes']],
        ['colors', ['palette-section']],
        ['fonts', ['catalog-fontPairs', 'catalog-typeScale', 'catalog-fonts']],
        ['shape', ['catalog-cards', 'catalog-corners', 'catalog-density', 'catalog-shadow', 'catalog-shadowDirection', 'catalog-border', 'catalog-material', 'catalog-glass', 'catalog-atmosphere', 'catalog-gradient', 'catalog-cardTextures', 'catalog-textures']],
        ['components', ['catalog-buttons', 'catalog-inputs', 'catalog-tables', 'catalog-charts', 'catalog-modal', 'catalog-notice', 'catalog-switch', 'catalog-badge', 'catalog-emptyState', 'catalog-motion', 'catalog-pageTransition', 'catalog-icons']],
        ['bars', ['catalog-barTone', 'catalog-sidebar', 'catalog-topbar', 'catalog-scroll', 'catalog-scrollTone']],
        ['layout', ['catalog-contentWidth', 'global-block']],
        ['advanced', []],
    ])('a decisão %s monta os grupos de opção dela', (id, expected) => {
        expect(mounted(id)).toEqual(expected);
    });

    it('os grupos de catálogo ganham título legível; paleta e bloco global trazem o próprio', () => {
        render(<ThemeDecisionOptions groups={groupsOf('shape')} context={context} />);

        expect(screen.getByRole('heading', { level: 3, name: 'Estilo dos cards' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 3, name: 'Atmosfera' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 3, name: 'Textura do card' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 3, name: 'Textura do fundo' })).toBeInTheDocument();
    });

    it('os grupos abrem fechados e só o primeiro fica aberto; clicar no título abre e fecha o grupo', () => {
        const { container } = render(<ThemeDecisionOptions groups={groupsOf('shape')} context={context} />);
        const toggles = Array.from(container.querySelectorAll<HTMLElement>('[data-group-toggle]'));
        expect(toggles.map((toggle) => toggle.getAttribute('aria-expanded'))).toEqual(['true', ...toggles.slice(1).map(() => 'false')]);
        expect(screen.queryByTestId('catalog-corners')).toBeNull();

        fireEvent.click(screen.getByRole('button', { name: /Cantos/ }));
        expect(screen.getByTestId('catalog-corners')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: /Cantos/ }));
        expect(screen.queryByTestId('catalog-corners')).toBeNull();
    });

    it('o grupo com opção aplicada no rascunho é o que abre, e não o primeiro', () => {
        const cornersPreset = getPresetGroup('corners')!.presets[0];
        const applied = { ...context, draft: { ...cornersPreset.design } } as unknown as DecisionOptionsContext;
        render(<ThemeDecisionOptions groups={groupsOf('shape')} context={applied} />);
        expect(screen.getByTestId('catalog-corners')).toBeInTheDocument();
        expect(screen.queryByTestId('catalog-cards')).toBeNull();
    });

    it('tema da galeria encerra a referência anterior e a próxima Personalidade conta só o token editado à mão', async () => {
        render(<PersonalityReferenceScenario />);

        fireEvent.click(screen.getByRole('button', { name: corporate.name }));
        fireEvent.click(screen.getByRole('button', { name: 'Aplicar tema da galeria' }));
        fireEvent.click(screen.getByRole('button', { name: 'Editar token manual' }));
        fireEvent.click(screen.getByRole('button', { name: executive.name }));

        expect(mockState.confirm).toHaveBeenCalledTimes(1);
        expect(mockState.confirm.mock.calls[0][0].message).toContain('1 item');
        expect(screen.getByTestId('manual-token')).toHaveTextContent('99');
    });
});
