import { useCallback, useState } from 'react';
import type { Personality } from '../../../../core/Design/presets/components/personalities';
import type { SarakDesignState } from '../../../../core/Provider/types';
import { findAppliedPersonality } from '../utils/personalityDraft';

/** Mantém a referência da Personalidade enquanto as decisões do painel desmontam e remontam. */
export const useLastSelectedPersonality = (
    draft: Partial<SarakDesignState>,
    undoLastApply: () => void,
) => {
    const [lastSelectedPersonality, setLastSelectedPersonality] = useState<Personality | undefined>(() =>
        findAppliedPersonality(draft as Record<string, unknown>),
    );
    const clearLastSelectedPersonality = useCallback(() => {
        setLastSelectedPersonality(undefined);
    }, []);
    const handleUndoLastApply = useCallback(() => {
        clearLastSelectedPersonality();
        undoLastApply();
    }, [clearLastSelectedPersonality, undoLastApply]);

    return { lastSelectedPersonality, setLastSelectedPersonality, clearLastSelectedPersonality, handleUndoLastApply };
};
