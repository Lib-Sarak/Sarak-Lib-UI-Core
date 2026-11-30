import { useCallback } from 'react';
import { useOverlay } from '../../../../components/atomic/Modals/SarakOverlayProvider';
import type { Personality } from '../../../../core/Design/presets/components/personalities';
import type { SarakDesignState, SarakThemeEntry, SarakUIContextType } from '../../../../core/Provider/types';
import { usePresetText } from '../../hooks/usePresetText';
import {
    buildStructureReference, findAppliedPersonality, findStructureAdjustments, personalityPatch, resolvePendingThemeDesign,
} from '../utils/personalityDraft';

interface UsePersonalitySelectionProps {
    draft: Partial<SarakDesignState>;
    sarak: SarakUIContextType;
    selectedPersonality?: Personality;
    setSelectedPersonality: (personality: Personality) => void;
    /** O tema escolhido na galeria e ainda não aplicado: o que ele trouxe não é ajuste manual. */
    draftThemeId?: string;
    /** A referência que iniciou um tema novo, ainda que não tenha `draftThemeId`. */
    personalityReferenceTheme?: SarakThemeEntry;
    onApplyPreset: (presetDesign: Partial<SarakDesignState>, isPartial?: boolean) => void;
}

/**
 * Escolher uma Personalidade é rascunho: grava os tokens de estrutura dela e nenhuma cor. Havendo estrutura ajustada à
 * mão, pergunta antes — só o botão explícito "Descartar ajustes" os perde; cancelar ou fechar o diálogo (Esc, clique fora)
 * mantém o ajuste sobre a nova Personalidade.
 */
export const usePersonalitySelection = ({ draft, sarak, draftThemeId, personalityReferenceTheme, onApplyPreset, selectedPersonality, setSelectedPersonality }: UsePersonalitySelectionProps) => {
    const overlay = useOverlay();
    const presetText = usePresetText();
    const selectPersonality = useCallback(async (personality: Personality): Promise<void> => {
        const record = draft as Record<string, unknown>;
        const mode = record.mode === 'light' ? 'light' : 'dark';
        const theme = sarak.allThemes?.find((candidate) => candidate.id === draftThemeId) ?? personalityReferenceTheme;
        const themeDesign = resolvePendingThemeDesign(theme, mode, record, sarak.getHostConfig?.() as Record<string, unknown> | undefined);
        const previousPersonality = findAppliedPersonality(record, selectedPersonality);
        const reference = buildStructureReference(sarak.systemDesign as Record<string, unknown> | undefined, themeDesign, previousPersonality);
        const adjusted = findStructureAdjustments(record, reference, personality);
        const discard = adjusted.length > 0 && await overlay.confirm({
            title: presetText.ui('personalityKeepTitle'),
            message: presetText.ui(adjusted.length === 1 ? 'personalityKeepMessageOne' : 'personalityKeepMessageMany', { count: adjusted.length }),
            confirmLabel: presetText.ui('personalityKeepDiscard'),
            cancelLabel: presetText.ui('personalityKeepConfirm'),
            tone: 'danger',
        });
        setSelectedPersonality(personality);
        onApplyPreset(personalityPatch(personality, discard ? [] : adjusted), true);
    }, [draft, sarak, draftThemeId, personalityReferenceTheme, onApplyPreset, overlay, presetText, selectedPersonality, setSelectedPersonality]);

    return { selectedPersonality, selectPersonality };
};
