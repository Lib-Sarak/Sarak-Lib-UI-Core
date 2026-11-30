import { useCallback } from 'react';
import type { useDesignDraft } from '../../hooks/useDesignDraft';

interface DraftStructureRewriteActionsProps {
    handleThemePreview: ReturnType<typeof useDesignDraft>['handleThemePreview'];
    discardDraft: ReturnType<typeof useDesignDraft>['discardDraft'];
    clearPersonalityReference: () => void;
}

export const useDraftStructureRewriteActions = ({
    handleThemePreview: applyThemePreview,
    discardDraft: discardDraftAction,
    clearPersonalityReference,
}: DraftStructureRewriteActionsProps) => {
    const handleThemePreview = useCallback((...args: Parameters<typeof applyThemePreview>) => {
        clearPersonalityReference();
        applyThemePreview(...args);
    }, [applyThemePreview, clearPersonalityReference]);
    const discardDraft = useCallback(() => {
        clearPersonalityReference();
        discardDraftAction();
    }, [clearPersonalityReference, discardDraftAction]);

    return { handleThemePreview, discardDraft };
};
