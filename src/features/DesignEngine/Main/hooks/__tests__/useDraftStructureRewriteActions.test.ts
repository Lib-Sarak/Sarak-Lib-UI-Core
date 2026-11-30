import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useDraftStructureRewriteActions } from '../useDraftStructureRewriteActions';

describe('useDraftStructureRewriteActions', () => {
    it('clears the personality reference before applying a theme preview', () => {
        const clearPersonalityReference = vi.fn();
        const handleThemePreview = vi.fn();
        const { result } = renderHook(() => useDraftStructureRewriteActions({
            handleThemePreview: handleThemePreview as never,
            discardDraft: vi.fn(),
            clearPersonalityReference,
        }));

        act(() => result.current.handleThemePreview({ mode: 'light' }));

        expect(clearPersonalityReference.mock.invocationCallOrder[0]).toBeLessThan(handleThemePreview.mock.invocationCallOrder[0]);
        expect(handleThemePreview).toHaveBeenCalledWith({ mode: 'light' });
    });

    it('clears the personality reference before discarding the draft', () => {
        const clearPersonalityReference = vi.fn();
        const discardDraft = vi.fn();
        const { result } = renderHook(() => useDraftStructureRewriteActions({
            handleThemePreview: vi.fn() as never,
            discardDraft,
            clearPersonalityReference,
        }));

        act(() => result.current.discardDraft());

        expect(clearPersonalityReference.mock.invocationCallOrder[0]).toBeLessThan(discardDraft.mock.invocationCallOrder[0]);
        expect(discardDraft).toHaveBeenCalledOnce();
    });
});
