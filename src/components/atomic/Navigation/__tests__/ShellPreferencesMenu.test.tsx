import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { afterEach, describe, it, expect, vi } from 'vitest';
import SarakUIProvider from '../../../../core/Provider/SarakUIProvider';
import { ShellPreferencesMenu } from '../ShellPreferencesMenu';
import { resetOverlayLayersForTests, useOverlayLayer } from '../../Modals/hooks/useOverlayLayer';

vi.mock('../shellPreferenceRow', () => ({
    renderShellPreferenceRow: (id: string) => <button key={id}>{`item-${id}`}</button>,
}));

// `SarakIcon` (ícone do ⚙) lê `useSarakUI` mandatório — exige o Provider real.
const renderMenu = (ui: React.ReactElement) => render(<SarakUIProvider>{ui}</SarakUIProvider>);

describe('ShellPreferencesMenu', () => {
    it('menu vazio: NÃO monta o botão ⚙', () => {
        renderMenu(<ShellPreferencesMenu menuIds={[]} isNavHidden={false} onToggleNavCollapsed={vi.fn()} />);
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('jornada só-teclado: Enter no gatilho abre o menu com os itens oferecidos, ESC fecha e devolve o foco ao ⚙', async () => {
        const user = userEvent.setup();
        renderMenu(<ShellPreferencesMenu menuIds={['colorMode', 'fontSize']} isNavHidden={false} onToggleNavCollapsed={vi.fn()} />);

        const trigger = screen.getByRole('button', { name: 'Preferências' });
        trigger.focus();
        await user.keyboard('{Enter}');

        expect(trigger).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByRole('menu')).toBeInTheDocument();
        expect(screen.getByText('item-colorMode')).toBeInTheDocument();
        expect(screen.getByText('item-fontSize')).toBeInTheDocument();

        await user.keyboard('{Escape}');

        expect(screen.queryByRole('menu')).toBeNull();
        expect(trigger).toHaveFocus();
    });

    describe('dispensa', () => {
        afterEach(() => resetOverlayLayersForTests());

        const LayerAbove = (): React.ReactElement => {
            useOverlayLayer(true);
            return <button type="button">confirmar</button>;
        };
        const menu = <ShellPreferencesMenu menuIds={['colorMode']} isNavHidden={false} onToggleNavCollapsed={vi.fn()} />;

        it('o clique fora fecha o menu', async () => {
            const user = userEvent.setup();
            renderMenu(<>{menu}<p>conteúdo</p></>);
            await user.click(screen.getByRole('button', { name: 'Preferências' }));
            expect(screen.getByRole('menu')).toBeInTheDocument();

            await user.click(screen.getByText('conteúdo'));

            expect(screen.queryByRole('menu')).toBeNull();
        });

        it('o clique no gatilho com o menu aberto fecha, e não fecha e reabre', async () => {
            const user = userEvent.setup();
            renderMenu(menu);
            await user.click(screen.getByRole('button', { name: 'Preferências' }));
            await user.click(screen.getByRole('button', { expanded: true }));

            expect(screen.queryByRole('menu')).toBeNull();
        });

        it('o clique dentro do painel não fecha', async () => {
            const user = userEvent.setup();
            renderMenu(menu);
            await user.click(screen.getByRole('button', { name: 'Preferências' }));
            await user.click(screen.getByText('item-colorMode'));

            expect(screen.getByRole('menu')).toBeInTheDocument();
        });

        it('com uma confirmação aberta por cima, o clique nela não fecha o menu de baixo', async () => {
            const user = userEvent.setup();
            const view = renderMenu(menu);
            await user.click(screen.getByRole('button', { name: 'Preferências' }));
            view.rerender(<SarakUIProvider>{menu}<LayerAbove /></SarakUIProvider>);

            await user.click(screen.getByRole('button', { name: 'confirmar' }));

            expect(screen.getByRole('menu')).toBeInTheDocument();
        });
    });
});
