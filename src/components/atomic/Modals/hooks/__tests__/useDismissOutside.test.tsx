import React, { useRef, useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { useDismissOutside } from '../useDismissOutside';
import { resetOverlayLayersForTests, useOverlayLayer } from '../useOverlayLayer';

const Menu = ({ escape }: { escape: boolean }): React.ReactElement => {
    const [open, setOpen] = useState(true);
    const trigger = useRef<HTMLButtonElement | null>(null);
    const panel = useRef<HTMLDivElement | null>(null);
    useDismissOutside({ isOpen: open, onDismiss: () => setOpen(false), insideRefs: [trigger, panel], escapeFocus: escape ? () => trigger.current : undefined });
    return (
        <>
            <button ref={trigger} type="button" onClick={() => setOpen((v) => !v)}>gatilho</button>
            {open && <div ref={panel}>painel</div>}
            <p>fora</p>
        </>
    );
};

const LayerAbove = (): React.ReactElement => {
    useOverlayLayer(true);
    return <button type="button">por cima</button>;
};

describe('useDismissOutside', () => {
    afterEach(() => resetOverlayLayersForTests());

    it('pointerdown fora fecha; no gatilho e no painel, não', () => {
        render(<Menu escape={false} />);
        fireEvent.pointerDown(screen.getByText('painel'));
        fireEvent.pointerDown(screen.getByText('gatilho'));
        expect(screen.getByText('painel')).toBeInTheDocument();

        fireEvent.pointerDown(screen.getByText('fora'));
        expect(screen.queryByText('painel')).toBeNull();
    });

    it('Esc fecha e devolve o foco ao gatilho só quando o foco foi pedido', () => {
        const view = render(<Menu escape={false} />);
        fireEvent.keyDown(document, { key: 'Escape' });
        expect(screen.getByText('painel')).toBeInTheDocument();
        view.unmount();

        render(<Menu escape />);
        fireEvent.keyDown(document, { key: 'Escape' });
        expect(screen.queryByText('painel')).toBeNull();
        expect(screen.getByText('gatilho')).toHaveFocus();
    });

    it('uma camada aberta depois do menu o cobre: nem o clique nela nem o Esc o fecham', () => {
        const view = render(<Menu escape />);
        view.rerender(<><Menu escape /><LayerAbove /></>);

        fireEvent.pointerDown(screen.getByText('por cima'));
        fireEvent.keyDown(document, { key: 'Escape' });

        expect(screen.getByText('painel')).toBeInTheDocument();
    });
});
