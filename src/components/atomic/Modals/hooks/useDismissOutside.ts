/**
 * useDismissOutside
 *
 * Dispensa de um menu aberto: `pointerdown` fora dos elementos dele (gatilho e painel, inclusive painel em portal) e, se pedido,
 * `Esc` com o foco devolvido ao gatilho. Uma camada (modal, gaveta, confirmação) aberta DEPOIS do menu fica por cima dele:
 * o clique nela e o `Esc` dela não o fecham. O menu não entra na pilha das camadas, então não trava a rolagem da página.
 */

import { useEffect, useRef } from 'react';
import { getOverlayDepth } from './useOverlayLayer';

export interface DismissOutsideOptions {
    isOpen: boolean;
    onDismiss: () => void;
    /** Gatilho e painel: o clique dentro de qualquer um deles não dispensa. */
    insideRefs: ReadonlyArray<React.RefObject<HTMLElement | null>>;
    /** Esc também dispensa e o foco volta ao elemento devolvido; omitido, o menu já trata o Esc por outra via. */
    escapeFocus?: () => HTMLElement | null | undefined;
}

export const useDismissOutside = ({ isOpen, onDismiss, insideRefs, escapeFocus }: DismissOutsideOptions): void => {
    const latest = useRef({ onDismiss, insideRefs, escapeFocus });
    latest.current = { onDismiss, insideRefs, escapeFocus };

    useEffect(() => {
        if (!isOpen) return undefined;
        const baseDepth = getOverlayDepth();
        const isCovered = (): boolean => getOverlayDepth() > baseDepth;

        const onPointerDown = (event: PointerEvent): void => {
            const target = event.target as Node | null;
            if (isCovered() || latest.current.insideRefs.some((ref) => target && ref.current?.contains(target))) return;
            latest.current.onDismiss();
        };
        const onKeyDown = (event: KeyboardEvent): void => {
            if (event.key !== 'Escape' || isCovered() || !latest.current.escapeFocus) return;
            latest.current.onDismiss();
            latest.current.escapeFocus()?.focus();
        };
        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [isOpen]);
};
