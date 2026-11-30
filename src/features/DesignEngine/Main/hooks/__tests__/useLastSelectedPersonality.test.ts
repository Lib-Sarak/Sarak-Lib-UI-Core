import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getPersonality } from '../../../../../core/Design/presets/components/personalities';
import { useLastSelectedPersonality } from '../useLastSelectedPersonality';

const GLASS = getPersonality('personality-glass')!;
const ERP = getPersonality('personality-erp')!;

describe('useLastSelectedPersonality', () => {
    it('mantém a última escolha quando o rascunho recebe ajustes manuais', () => {
        const { result, rerender } = renderHook(
            ({ draft }) => useLastSelectedPersonality(draft as never, vi.fn()),
            { initialProps: { draft: GLASS.design } },
        );

        act(() => result.current.setLastSelectedPersonality(ERP));
        rerender({ draft: { ...GLASS.design, sidebarIconSize: 17, navItemRadius: 21 } });

        expect(result.current.lastSelectedPersonality).toBe(ERP);
    });

    it('limpa a referência antes de desfazer a última aplicação', () => {
        const undoLastApply = vi.fn();
        const { result } = renderHook(() => useLastSelectedPersonality(GLASS.design as never, undoLastApply));

        act(() => result.current.setLastSelectedPersonality(ERP));
        act(() => result.current.handleUndoLastApply());

        expect(result.current.lastSelectedPersonality).toBeUndefined();
        expect(undoLastApply).toHaveBeenCalledOnce();
    });
});
