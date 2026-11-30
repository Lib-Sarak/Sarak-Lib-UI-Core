import { useCallback, useMemo, useState } from 'react';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SARAK_DEFAULT_THEME_ID } from '../../../../../core/Design/presets/themes';
import { composeThemeDesign } from '../../../../../core/Design/presets/themes/compose';
import { getPersonality } from '../../../../../core/Design/presets/components/personalities';
import type { SarakDesignState, SarakThemeEntry } from '../../../../../core/Provider/types';
import { usePersonalitySelection } from '../usePersonalitySelection';
import { useLastSelectedPersonality } from '../useLastSelectedPersonality';
import { useThemeCustomizationActions } from '../useThemeCustomizationActions';

const { loadReferenceThemes, confirmOverlay, availableReferenceThemes } = vi.hoisted(() => ({
    loadReferenceThemes: vi.fn(),
    confirmOverlay: vi.fn(),
    availableReferenceThemes: { current: [] as unknown[] },
}));

vi.mock('../../../../../core/Design/presets/themes/reference', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../../../../../core/Design/presets/themes/reference')>();
    availableReferenceThemes.current = await actual.sarakLoadReferenceThemes();
    return { ...actual, sarakLoadReferenceThemes: loadReferenceThemes };
});

vi.mock('../../../../../components/atomic/Modals/SarakOverlayProvider', () => ({
    useOverlay: () => ({ confirm: confirmOverlay }),
}));

vi.mock('../../../../../core/i18n/useLibraryText', () => ({
    useLibraryText: () => (key: string) => `translated:${key}`,
    useLibraryLanguage: () => 'pt',
}));

vi.mock('../../utils/exportTheme', () => ({
    getThemeCounterpartForMode: vi.fn(() => undefined),
}));

vi.mock('../useThemePersistenceHandlers', () => ({
    useThemePersistenceHandlers: vi.fn(() => ({
        handleExportTheme: vi.fn(),
        handleSaveTheme: vi.fn(),
        handleApplyGlobalChanges: vi.fn(),
    })),
}));

describe('useThemeCustomizationActions', () => {
    const importerTheme: SarakThemeEntry = {
        id: 'tema-cliente',
        name: 'Tema do cliente',
        design: { mode: 'dark', primaryColor: '#123456' },
    };

    const CORPORATE = getPersonality('personality-corporate')!;
    const ERP = getPersonality('personality-erp')!;
    const EDITED_TOKEN = Object.keys(ERP.design).find((tokenId) => tokenId in CORPORATE.design)!;
    const MANUAL_VALUE = 'manual-adjustment';

    const useRewriteScenario = (
        initialDraft: Partial<SarakDesignState>,
        appliedDesign: Record<string, unknown>,
        referenceTheme?: SarakThemeEntry,
    ) => {
        const [draft, setDraft] = useState(initialDraft);
        const [draftThemeId, setDraftThemeId] = useState<string | undefined>();
        const [baseProps] = useState(() => createProps());
        const undoLastApply = useCallback(() => undefined, []);
        const sarak = useMemo(() => ({
            ...baseProps.sarak,
            systemDesign: appliedDesign,
            allThemes: [...baseProps.sarak.allThemes, ...(referenceTheme ? [referenceTheme] : [])],
        }), [appliedDesign, baseProps.sarak, referenceTheme]);
        const personalityReference = useLastSelectedPersonality(draft, undoLastApply);
        const handleThemePreview = useCallback((design: Partial<SarakDesignState>, _presetKeyId?: string, themeId?: string) => {
            setDraft((current) => themeId
                ? composeThemeDesign(design, current as SarakDesignState, sarak.getHostConfig?.())
                : { ...current, ...design });
            setDraftThemeId(themeId);
        }, [sarak]);
        const discardDraft = useCallback(() => {
            setDraft(appliedDesign as Partial<SarakDesignState>);
            setDraftThemeId(undefined);
        }, [appliedDesign]);
        const applyPersonality = useCallback((patch: Partial<SarakDesignState>) => {
            setDraft((current) => ({ ...current, ...patch }));
        }, []);
        const actions = useThemeCustomizationActions({
            ...baseProps,
            sarak,
            draft,
            handleThemePreview,
            discardDraft,
            setDraftThemeId,
            clearPersonalityReference: personalityReference.clearLastSelectedPersonality,
        } as never);
        const { selectPersonality } = usePersonalitySelection({
            draft,
            sarak: sarak as never,
            draftThemeId,
            personalityReferenceTheme: actions.sourceThemeOverride,
            onApplyPreset: applyPersonality,
            selectedPersonality: personalityReference.lastSelectedPersonality,
            setSelectedPersonality: personalityReference.setLastSelectedPersonality,
        });

        return { actions, draft, draftThemeId, lastSelectedPersonality: personalityReference.lastSelectedPersonality, selectPersonality, setDraft, setDraftThemeId };
    };

    const createProps = (resolvedThemeId = importerTheme.id) => {
        const defaultTheme: SarakThemeEntry = {
            id: SARAK_DEFAULT_THEME_ID,
            name: 'Tema padrão',
            design: { mode: 'dark', primaryColor: '#654321' },
        };
        const sarak = {
            resolvedThemeId,
            allThemes: [importerTheme, defaultTheme],
            getHostConfig: vi.fn(() => ({})),
            themeCatalog: [{ id: importerTheme.id }, { id: SARAK_DEFAULT_THEME_ID }],
            options: { theme: { onSave: vi.fn() } },
            saveTheme: vi.fn().mockResolvedValue(undefined),
            deleteTheme: vi.fn().mockResolvedValue(undefined),
            setResolvedThemeId: vi.fn(),
            applyFullConfigRaw: vi.fn(),
            persistDesign: vi.fn().mockResolvedValue(undefined),
        };

        return {
            sarak,
            draft: { mode: 'dark', primaryColor: '#abcdef' } as SarakDesignState,
            handleApplyToSystem: vi.fn(),
            handleThemePreview: vi.fn(),
            discardDraft: vi.fn(),
            clearPersonalityReference: vi.fn(),
            setDraftThemeId: vi.fn(),
            showToast: vi.fn(),
            setCurrentThemeName: vi.fn(),
            setIsSaveModalOpen: vi.fn(),
            setIsSaving: vi.fn(),
        };
    };

    beforeEach(() => vi.clearAllMocks());

    it('selects replacement only for an importer theme', () => {
        const importerProps = createProps();
        const importerHook = renderHook(() => useThemeCustomizationActions(importerProps as never));

        act(() => importerHook.result.current.handleOpenRuntimeSave());

        expect(importerHook.result.current.isImporterTheme).toBe(true);
        expect(importerHook.result.current.initialSaveAction).toBe('replace');
        expect(importerProps.setIsSaveModalOpen).toHaveBeenCalledWith(true);

        const embeddedProps = createProps(SARAK_DEFAULT_THEME_ID);
        const embeddedHook = renderHook(() => useThemeCustomizationActions(embeddedProps as never));

        act(() => embeddedHook.result.current.handleOpenRuntimeSave());

        expect(embeddedHook.result.current.isImporterTheme).toBe(false);
        expect(embeddedHook.result.current.initialSaveAction).toBe('new');
    });

    it('treats an importer theme marked readOnly like a catalog theme: duplicate only, no replace, no delete', async () => {
        const props = createProps();
        props.sarak.allThemes[0] = { ...importerTheme, readOnly: true };
        const { result } = renderHook(() => useThemeCustomizationActions(props as never));

        expect(result.current.isReadOnlyTheme).toBe(true);
        expect(result.current.isImporterTheme).toBe(false);

        act(() => result.current.handleOpenDuplicate());
        expect(result.current.initialSaveAction).toBe('duplicate');
        expect(props.setIsSaveModalOpen).toHaveBeenCalledWith(true);

        await act(async () => { await result.current.handleDeleteTheme(); });
        expect(confirmOverlay).not.toHaveBeenCalled();
        expect(props.sarak.deleteTheme).not.toHaveBeenCalled();
        expect(props.sarak.options.theme.onSave).not.toHaveBeenCalled();
    });

    it('creates a new theme from the reference matching the current mode', async () => {
        const lightReference: SarakThemeEntry = {
            id: 'referencia-clara',
            name: 'Referência Clara',
            design: { mode: 'light', primaryColor: '#ffffff' },
        };
        const props = createProps();
        props.draft = { ...props.draft, mode: 'light' };
        loadReferenceThemes.mockResolvedValue([{
            id: 'referencia-escura',
            name: 'Referência Escura',
            design: { mode: 'dark', primaryColor: '#000000' },
        }, lightReference]);
        const { result } = renderHook(() => useThemeCustomizationActions(props as never));

        await act(async () => result.current.handleCreateTheme());

        expect(loadReferenceThemes).toHaveBeenCalledOnce();
        expect(result.current.sourceTheme).toEqual(lightReference);
        expect(props.handleThemePreview).toHaveBeenCalledWith(lightReference.design, undefined, lightReference.id);
        expect(props.clearPersonalityReference).toHaveBeenCalledOnce();
        expect(props.clearPersonalityReference.mock.invocationCallOrder[0]).toBeLessThan(props.handleThemePreview.mock.invocationCallOrder[0]);
        expect(result.current.initialSaveAction).toBe('new');
        expect(props.setIsSaveModalOpen).toHaveBeenCalledWith(true);
    });

    it('counts only manual edits after creating a theme and choosing another personality', async () => {
        confirmOverlay.mockResolvedValue(false);
        const referenceTheme = availableReferenceThemes.current.find((theme) => (theme as SarakThemeEntry).id === 'sarak-sovereign') as SarakThemeEntry;
        loadReferenceThemes.mockResolvedValue([referenceTheme]);
        const appliedDesign = { mode: 'dark', ...CORPORATE.design };
        const { result } = renderHook(() => useRewriteScenario(appliedDesign, appliedDesign, referenceTheme));

        await act(async () => result.current.actions.handleCreateTheme());
        act(() => {
            result.current.setDraft((current) => ({ ...current, [EDITED_TOKEN]: MANUAL_VALUE }));
        });
        await act(async () => result.current.selectPersonality(ERP));

        expect(result.current.draftThemeId).toBeUndefined();
        expect(result.current.actions.sourceThemeOverride).toEqual(referenceTheme);
        expect(confirmOverlay).toHaveBeenCalledOnce();
        expect(confirmOverlay.mock.calls[0][0].message).toContain('1 item');
        expect(result.current.lastSelectedPersonality).toBe(ERP);
        expect((result.current.draft as Record<string, unknown>)[EDITED_TOKEN]).toBe(MANUAL_VALUE);
    });

    it('does not count a discarded personality as a manual edit after deleting a theme', async () => {
        confirmOverlay.mockResolvedValue(true);
        const appliedDesign = { mode: 'dark', primaryColor: '#abcdef' };
        const initialDraft = { ...appliedDesign, ...CORPORATE.design };
        const { result } = renderHook(() => useRewriteScenario(initialDraft, appliedDesign));

        act(() => result.current.setDraft((current) => ({ ...current, [EDITED_TOKEN]: MANUAL_VALUE })));
        await act(async () => result.current.actions.handleDeleteTheme());
        expect(result.current.lastSelectedPersonality).toBeUndefined();
        confirmOverlay.mockClear();
        await act(async () => result.current.selectPersonality(ERP));

        expect(result.current.lastSelectedPersonality).toBe(ERP);
        expect(confirmOverlay).not.toHaveBeenCalled();
    });

    it('clears the personality reference before applying a full theme', () => {
        const props = createProps();
        const { result } = renderHook(() => useThemeCustomizationActions(props as never));

        act(() => result.current.handleApplyFullTheme({ mode: 'light' }, 'tema-novo'));

        expect(props.clearPersonalityReference).toHaveBeenCalledOnce();
        expect(props.clearPersonalityReference.mock.invocationCallOrder[0]).toBeLessThan(props.handleThemePreview.mock.invocationCallOrder[0]);
    });

    it('confirms deletion through the overlay and selects the library default after success', async () => {
        confirmOverlay.mockResolvedValue(true);
        const props = createProps();
        const { result } = renderHook(() => useThemeCustomizationActions(props as never));

        await act(async () => result.current.handleDeleteTheme());

        expect(confirmOverlay).toHaveBeenCalledWith(expect.objectContaining({ tone: 'danger' }));
        expect(props.sarak.deleteTheme).toHaveBeenCalledWith(importerTheme.id);
        expect(props.clearPersonalityReference).toHaveBeenCalledOnce();
        expect(props.clearPersonalityReference.mock.invocationCallOrder[0]).toBeLessThan(props.discardDraft.mock.invocationCallOrder[0]);
        expect(props.setCurrentThemeName).toHaveBeenCalledWith('Tema padrão');
        expect(props.showToast).toHaveBeenCalledWith('success', 'translated:themeDeletedAndDefaultActivated');
    });
});
