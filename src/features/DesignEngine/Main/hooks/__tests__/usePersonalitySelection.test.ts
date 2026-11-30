import React, { useState } from 'react';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { usePersonalitySelection } from '../usePersonalitySelection';
import { getPersonality, type Personality } from '../../../../../core/Design/presets/components/personalities';
import type { SarakDesignState } from '../../../../../core/Provider/types';
import { findAppliedPersonality } from '../../utils/personalityDraft';

const confirmOverlay = vi.fn();
vi.mock('../../../../../components/atomic/Modals/SarakOverlayProvider', () => ({
    useOverlay: () => ({ open: vi.fn(), close: vi.fn(), confirm: confirmOverlay }),
}));

const CORPORATE = getPersonality('personality-corporate')!;
const TECHNICAL = getPersonality('personality-technical')!;
const GLASS = getPersonality('personality-glass')!;
const ERP = getPersonality('personality-erp')!;
const SYSTEM = { mode: 'dark', colorPalette: 'oceano', sidebarItemDensity: 'comfortable', btnBorderRadius: 12 };
const sharedErpTokens = Object.keys(ERP.design).filter((tokenId) => tokenId in GLASS.design).slice(0, 3);
const manualEdits = Object.fromEntries(sharedErpTokens.map((tokenId, index) => [tokenId, `manual-${index}`]));

interface PersonalityControlProps {
    draft: Record<string, unknown>;
    selectedPersonality?: Personality;
    setSelectedPersonality: (personality: Personality) => void;
    onApplyPreset: (presetDesign: Partial<SarakDesignState>, isPartial?: boolean) => void;
}

const PersonalityControl: React.FC<PersonalityControlProps> = (props) => {
    const { selectPersonality } = usePersonalitySelection({
        ...props,
        draft: props.draft as never,
        sarak: { systemDesign: SYSTEM, allThemes: [] } as never,
    });
    return React.createElement(React.Fragment, null,
        React.createElement('button', { type: 'button', onClick: () => { void selectPersonality(GLASS); } }, 'Escolher Vidro'),
        React.createElement('button', { type: 'button', onClick: () => { void selectPersonality(ERP); } }, 'Escolher ERP'),
    );
};

const PersistentSelectionHarness: React.FC<{ showCatalog: boolean; onApplyPreset: PersonalityControlProps['onApplyPreset'] }> = ({ showCatalog, onApplyPreset }) => {
    const [draft, setDraft] = useState<Record<string, unknown>>(SYSTEM);
    const [selectedPersonality, setSelectedPersonality] = useState<Personality | undefined>();
    const applyPreset = (patch: Partial<SarakDesignState>, isPartial?: boolean): void => {
        onApplyPreset(patch, isPartial);
        setDraft((current) => ({ ...current, ...patch }));
    };
    return React.createElement(React.Fragment, null,
        React.createElement('output', { 'data-testid': 'selected-personality' }, selectedPersonality?.id ?? ''),
        React.createElement('button', { type: 'button', onClick: () => setDraft((current) => ({ ...current, ...manualEdits })) }, 'Editar tokens'),
        showCatalog && React.createElement(PersonalityControl, { draft, selectedPersonality, setSelectedPersonality, onApplyPreset: applyPreset }),
    );
};

const select = async (personality = CORPORATE, draft: Record<string, unknown> = SYSTEM, system: Record<string, unknown> = SYSTEM) => {
    const onApplyPreset = vi.fn();
    const setSelectedPersonality = vi.fn();
    const { result } = renderHook(() => usePersonalitySelection({ draft: draft as never, sarak: { systemDesign: system, allThemes: [] } as never, onApplyPreset, setSelectedPersonality }));
    await act(async () => result.current.selectPersonality(personality));
    return onApplyPreset;
};

describe('usePersonalitySelection', () => {
    beforeEach(() => confirmOverlay.mockReset());

    it.each([2, 3])('não infere uma Personalidade sem escolha conhecida, mesmo com %i ajustes', (editedTokenCount) => {
        const editedTokens = sharedErpTokens.slice(0, editedTokenCount);
        const draft = { ...GLASS.design, ...Object.fromEntries(editedTokens.map((tokenId) => [tokenId, manualEdits[tokenId]])) };

        expect(findAppliedPersonality(draft)).toBeUndefined();
    });

    it('sem ajuste manual, aplica a estrutura inteira como preset parcial e não pergunta', async () => {
        const onApplyPreset = await select();
        expect(confirmOverlay).not.toHaveBeenCalled();
        expect(onApplyPreset).toHaveBeenCalledWith(CORPORATE.design, true);
    });

    it('nunca escreve a paleta nem o modo: trocar de Personalidade deixa `colorPalette` como está', async () => {
        const onApplyPreset = await select();
        const written = onApplyPreset.mock.calls[0][0] as Record<string, unknown>;
        expect(written).not.toHaveProperty('colorPalette');
        expect(written).not.toHaveProperty('mode');
    });

    it('com ajuste manual, pergunta; "manter" (cancelar) deixa o token ajustado fora do que se grava', async () => {
        confirmOverlay.mockResolvedValue(false);
        const onApplyPreset = await select(CORPORATE, { ...SYSTEM, sidebarItemDensity: 'spacious' });
        expect(confirmOverlay).toHaveBeenCalledTimes(1);
        expect(confirmOverlay.mock.calls[0][0]).toMatchObject({ confirmLabel: 'Descartar ajustes', cancelLabel: 'Manter ajustes', tone: 'danger' });
        const written = onApplyPreset.mock.calls[0][0] as Record<string, unknown>;
        expect(written).not.toHaveProperty('sidebarItemDensity');
        expect(written.btnBorderRadius).toBe(CORPORATE.design.btnBorderRadius);
    });

    it('só o botão explícito "Descartar ajustes" perde o ajuste', async () => {
        confirmOverlay.mockResolvedValue(true);
        const onApplyPreset = await select(CORPORATE, { ...SYSTEM, sidebarItemDensity: 'spacious' });
        expect((onApplyPreset.mock.calls[0][0] as Record<string, unknown>).sidebarItemDensity).toBe(CORPORATE.design.sidebarItemDensity);
    });

    it('a Personalidade que já está no rascunho não conta como ajuste: trocar de uma para outra não pergunta', async () => {
        const onApplyPreset = await select(TECHNICAL, { ...SYSTEM, ...CORPORATE.design });
        expect(confirmOverlay).not.toHaveBeenCalled();
        expect(onApplyPreset).toHaveBeenCalledWith(TECHNICAL.design, true);
    });

    it('mexer à mão depois de escolher uma Personalidade conta como ajuste', async () => {
        confirmOverlay.mockResolvedValue(false);
        await select(TECHNICAL, { ...SYSTEM, ...CORPORATE.design, btnBorderRadius: 99 });
        expect(confirmOverlay).toHaveBeenCalledTimes(1);
    });

    it('ao trocar de uma Personalidade ajustada, só o token alterado à mão conta como ajuste', async () => {
        confirmOverlay.mockResolvedValue(false);
        const onApplyPreset = vi.fn();
        const { result, rerender } = renderHook(
            ({ draft, selectedPersonality }: { draft: Record<string, unknown>; selectedPersonality?: Personality }) => usePersonalitySelection({
                draft: draft as never,
                sarak: { systemDesign: SYSTEM, allThemes: [] } as never,
                onApplyPreset,
                selectedPersonality,
                setSelectedPersonality: vi.fn(),
            }),
            { initialProps: { draft: SYSTEM, selectedPersonality: undefined as Personality | undefined } },
        );

        await act(async () => result.current.selectPersonality(GLASS));
        rerender({ draft: { ...SYSTEM, ...GLASS.design, btnBorderRadius: 99 }, selectedPersonality: GLASS });
        await act(async () => result.current.selectPersonality(ERP));

        expect(confirmOverlay).toHaveBeenCalledTimes(1);
        expect(confirmOverlay.mock.calls[0][0].message).toContain('1 item');
        const [patch] = onApplyPreset.mock.lastCall!;
        expect(patch).not.toHaveProperty('btnBorderRadius');
        expect(patch.navigationStyle).toBe(ERP.design.navigationStyle);
    });

    it.each([2, 3])('ao trocar de uma Personalidade com %i tokens ajustados, só eles contam', async (editedTokenCount) => {
        confirmOverlay.mockResolvedValue(false);
        const onApplyPreset = vi.fn();
        const setSelectedPersonality = vi.fn();
        const editedTokens = sharedErpTokens.slice(0, editedTokenCount);
        const draft = { ...SYSTEM, ...GLASS.design, ...Object.fromEntries(editedTokens.map((tokenId) => [tokenId, manualEdits[tokenId]])) };
        const { result } = renderHook(() => usePersonalitySelection({
            draft: draft as never,
            sarak: { systemDesign: SYSTEM, allThemes: [] } as never,
            onApplyPreset,
            selectedPersonality: GLASS,
            setSelectedPersonality,
        }));

        await act(async () => result.current.selectPersonality(ERP));

        expect(confirmOverlay.mock.calls[0][0].message).toContain(`${editedTokenCount} itens`);
        const [patch] = onApplyPreset.mock.lastCall!;
        editedTokens.forEach((tokenId) => expect(patch).not.toHaveProperty(tokenId));
    });

    it('mantém a referência da Personalidade ao desmontar e remontar o catálogo', async () => {
        confirmOverlay.mockResolvedValue(false);
        const onApplyPreset = vi.fn();
        const harness = (showCatalog: boolean) => React.createElement(PersistentSelectionHarness, { showCatalog, onApplyPreset });
        const { rerender } = render(harness(true));

        fireEvent.click(screen.getByRole('button', { name: 'Escolher Vidro' }));
        expect(screen.getByTestId('selected-personality')).toHaveTextContent(GLASS.id);
        fireEvent.click(screen.getByRole('button', { name: 'Editar tokens' }));

        rerender(harness(false));
        expect(screen.getByTestId('selected-personality')).toHaveTextContent(GLASS.id);
        rerender(harness(true));
        fireEvent.click(screen.getByRole('button', { name: 'Escolher ERP' }));

        expect(confirmOverlay.mock.calls[0][0].message).toContain('3 itens');
    });

    it('o diálogo escreve "1 item" no singular e "2 itens" no plural', async () => {
        confirmOverlay.mockResolvedValue(false);
        await select(CORPORATE, { ...SYSTEM, sidebarItemDensity: 'spacious' });
        expect(confirmOverlay.mock.calls[0][0].message).toContain('1 item');
        confirmOverlay.mockClear();
        await select(CORPORATE, { ...SYSTEM, sidebarItemDensity: 'spacious', btnBorderRadius: 99 });
        expect(confirmOverlay.mock.calls[0][0].message).toContain('2 itens');
    });
});
