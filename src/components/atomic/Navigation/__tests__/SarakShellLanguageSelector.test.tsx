import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { resetOverlayLayersForTests, useOverlayLayer } from '../../Modals/hooks/useOverlayLayer';
import { SarakShellLanguageSelector } from '../SarakShellLanguageSelector';
import '@testing-library/jest-dom';
import { SarakUIProvider, useSarakUI } from '../../../../core/Provider/SarakUIProvider';

const TWO_LANGUAGES = { enabledLanguages: ['pt', 'en'] };

const renderWithProvider = (ui: React.ReactElement, config: Record<string, unknown> = TWO_LANGUAGES) =>
    render(<SarakUIProvider config={config}>{ui}</SarakUIProvider>);

beforeEach(() => {
    localStorage.clear();
});

afterEach(() => {
    resetOverlayLayersForTests();
    delete (window as Window & { __SARAK_OVERRIDES__?: unknown }).__SARAK_OVERRIDES__;
});

describe('ShellLanguageSelector', () => {
    it('mantém a intensidade discreta fora de um tom contrastante', () => {
        const { container } = renderWithProvider(<SarakShellLanguageSelector variant="horizontal" />);
        const languageCode = container.querySelector('.text-3xs');

        expect(languageCode?.className).toContain('opacity-60');
    });

    it('usa opacidade total quando a topbar tem um tom contrastante', () => {
        const { container } = renderWithProvider(
            <SarakShellLanguageSelector variant="horizontal" />,
            { ...TWO_LANGUAGES, colorPalette: 'oceano', topbarTone: 'primary' },
        );
        const languageCode = container.querySelector('.text-3xs');

        expect(languageCode?.className).toContain('opacity-100');
    });

    it.each([
        ['no tom do tema', TWO_LANGUAGES],
        ['numa topbar contrastante', { ...TWO_LANGUAGES, colorPalette: 'oceano', topbarTone: 'primary' }],
    ])('o botão da topbar não tem tinta e se distingue pelo contorno na cor do texto de item da barra (%s)', (_caso, config) => {
        renderWithProvider(<SarakShellLanguageSelector variant="horizontal" />, config);
        const button = screen.getByText('pt').closest('button') as HTMLElement;

        expect(button.className).toContain('bg-transparent');
        expect(button.className).toContain('outline-[color:var(--sarak-topbar-item-text-color,var(--theme-muted))]');
        expect(button.className).not.toContain('bg-[var(--theme-muted)]/10');
    });

    it('renderiza com variante horizontal, listando os idiomas habilitados no tema', () => {
        renderWithProvider(<SarakShellLanguageSelector variant="horizontal" />);
        expect(screen.getByText('pt')).toBeInTheDocument();
    });

    it('abre e fecha o dropdown ao clicar no seletor horizontal', () => {
        renderWithProvider(<SarakShellLanguageSelector variant="horizontal" />);
        const button = screen.getByRole('button');

        fireEvent.click(button);
        expect(screen.getByText('English')).toBeInTheDocument();
    });

    it('com um idioma habilitado, não monta', () => {
        renderWithProvider(<SarakShellLanguageSelector variant="horizontal" />, { enabledLanguages: ['pt'] });
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('sem nenhum idioma habilitado, não monta', () => {
        // Zero idioma explícito, não `{}` — `{}` dependeria de o tema semente
        // (`GLOBAL_THEMES[0]`) não declarar `enabledLanguages`, um detalhe do
        // catálogo que pode mudar; o comportamento sob teste é o do
        // COMPONENTE (esconder com 0 ou 1 idioma), não o do tema-padrão.
        renderWithProvider(<SarakShellLanguageSelector variant="horizontal" />, { enabledLanguages: [] });
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('escolher um idioma grava a PREFERÊNCIA do usuário, e não o tema', () => {
        const Probe = () => {
            const { preferences, systemDesign } = useSarakUI();
            return (
                <>
                    <span data-testid="pref-language">{String(preferences.language)}</span>
                    <span data-testid="theme-enabled">{String(systemDesign?.enabledLanguages)}</span>
                </>
            );
        };

        renderWithProvider(
            <>
                <SarakShellLanguageSelector variant="horizontal" />
                <Probe />
            </>,
        );

        fireEvent.click(screen.getByRole('button'));
        fireEvent.click(screen.getByText('English'));

        expect(screen.getByTestId('pref-language')).toHaveTextContent('en');
        // o tema (o dado que o painel edita) continua exatamente como configurado — só
        // ganhou a preferência sobreposta, nunca uma gravação nele.
        expect(screen.getByTestId('theme-enabled')).toHaveTextContent('pt,en');
    });

    it('o host lê a troca pelo idioma EFETIVO (`design.language` via `useSarakUI`), sem polling — reage ao re-render', () => {
        // NÃO pela preferência crua (`preferences.language`): o valor que vale é o que a
        // sobreposição produz — o mesmo que o próprio seletor usa para decidir o realce.
        const Consumer = () => {
            const { design } = useSarakUI();
            return <span data-testid="host-language">{design.language ?? 'default-do-host'}</span>;
        };

        renderWithProvider(
            <>
                <SarakShellLanguageSelector variant="horizontal" />
                <Consumer />
            </>,
            { ...TWO_LANGUAGES, preferenceLanguagePosition: 'menu' },
        );

        expect(screen.getByTestId('host-language')).toHaveTextContent('default-do-host');

        fireEvent.click(screen.getByRole('button'));
        fireEvent.click(screen.getByText('English'));

        expect(screen.getByTestId('host-language')).toHaveTextContent('en');
    });

    it('idioma explicitamente desligado: escolher no seletor não muda o idioma efetivo que o host lê', () => {
        // Sem o administrador oferecer a preferência, ela é gravada (existe para quando for
        // oferecida) mas IGNORADA ao montar o design efetivo — ler a crua misturaria dois
        // idiomas na mesma tela.
        const Consumer = () => {
            const { design } = useSarakUI();
            return <span data-testid="host-language">{design.language ?? 'sem-idioma-no-tema'}</span>;
        };

        renderWithProvider(
            <>
                <SarakShellLanguageSelector variant="horizontal" />
                <Consumer />
            </>,
            { ...TWO_LANGUAGES, language: 'pt', preferenceLanguagePosition: 'off' },
        );

        fireEvent.click(screen.getByRole('button'));
        fireEvent.click(screen.getByText('English'));

        expect(screen.getByTestId('host-language')).toHaveTextContent('pt'); // o idioma do TEMA, não 'en'
    });

    it('a preferência salva para um idioma que o administrador DESABILITOU depois deixa de valer', () => {
        // O seletor escolhe 'en' enquanto o tema o habilita; o administrador tira 'en' de
        // `enabledLanguages`; o idioma EFETIVO tem de voltar ao do tema —
        // `overlayPreferences` é quem recusa, não o seletor.
        const Consumer = () => {
            const { design, applyConfigRaw } = useSarakUI();
            return (
                <>
                    <span data-testid="host-language">{design.language}</span>
                    <button data-testid="admin-disable-en" onClick={() => applyConfigRaw({ enabledLanguages: ['pt'] })}>
                        desabilitar en
                    </button>
                </>
            );
        };

        renderWithProvider(
            <>
                <SarakShellLanguageSelector variant="horizontal" />
                <Consumer />
            </>,
            { ...TWO_LANGUAGES, language: 'pt', preferenceLanguagePosition: 'menu' },
        );

        // Dois botões na tela (o toggle do seletor e o do admin) — mira o do seletor pela ordem.
        fireEvent.click(screen.getAllByRole('button')[0]);
        fireEvent.click(screen.getByText('English'));
        expect(screen.getByTestId('host-language')).toHaveTextContent('en');

        fireEvent.click(screen.getByTestId('admin-disable-en'));
        expect(screen.getByTestId('host-language')).toHaveTextContent('pt');
    });

    it('continua lendo o override global do seletor', () => {
        const Override: React.FC<{ variant?: string }> = ({ variant }) => (
            <div data-testid="override-lang">override-{variant}</div>
        );
        (window as Window & {
            __SARAK_OVERRIDES__?: Record<string, React.ComponentType<{ variant?: string }>>;
        }).__SARAK_OVERRIDES__ = { 'shell-language-selector': Override };

        renderWithProvider(<SarakShellLanguageSelector variant="horizontal" />, { enabledLanguages: [] });

        const override = screen.getByTestId('override-lang');
        expect(override).toHaveTextContent('override-horizontal');

        const wrapper = override.closest('.sarak-language-override-wrapper');
        expect(wrapper).toHaveClass('sarak-language-override-wrapper', 'horizontal-variant');
    });

});

describe('ShellLanguageSelector — teclado', () => {
    it.each(['horizontal', 'vertical'] as const)('na %s, o Esc fecha a lista e devolve o foco ao botão', (variant) => {
        renderWithProvider(<SarakShellLanguageSelector variant={variant} />);
        const button = screen.getAllByRole('button')[0];
        button.focus();
        fireEvent.click(button);
        expect(button).toHaveAttribute('aria-expanded', 'true');

        fireEvent.keyDown(document, { key: 'Escape' });

        expect(button).toHaveAttribute('aria-expanded', 'false');
        expect(document.activeElement).toBe(button);
    });

    it('o botão da barra expõe aria-haspopup', () => {
        renderWithProvider(<SarakShellLanguageSelector variant="horizontal" />);
        expect(screen.getAllByRole('button')[0]).toHaveAttribute('aria-haspopup', 'menu');
    });
});

describe('ShellLanguageSelector — dispensa do menu', () => {
    const LayerAbove = (): React.ReactElement => {
        useOverlayLayer(true);
        return <button type="button">confirmar</button>;
    };
    const openMenu = (): HTMLElement => {
        renderWithProvider(<><SarakShellLanguageSelector variant="horizontal" /><p>conteúdo</p></>);
        const trigger = screen.getByText('pt').closest('button') as HTMLElement;
        fireEvent.click(trigger);
        expect(screen.getByText('English')).toBeInTheDocument();
        return trigger;
    };

    it('o clique fora fecha a lista', async () => {
        openMenu();
        fireEvent.pointerDown(screen.getByText('conteúdo'));
        await waitFor(() => expect(screen.queryByText('English')).toBeNull());
    });

    it('o clique no gatilho com a lista aberta fecha, e não fecha e reabre', async () => {
        const trigger = openMenu();
        fireEvent.pointerDown(trigger);
        fireEvent.click(trigger);
        await waitFor(() => expect(screen.queryByText('English')).toBeNull());
    });

    it('o clique dentro da lista não a fecha', () => {
        openMenu();
        const trigger = screen.getByText('pt').closest('button') as HTMLElement;
        fireEvent.pointerDown(screen.getByText('English'));
        // `aria-expanded` segue o estado na hora; a lista sozinha ainda estaria no DOM durante a animação de saída.
        expect(trigger).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByText('English')).toBeInTheDocument();
    });

    it('Esc fecha e o foco volta ao gatilho', async () => {
        const trigger = openMenu();
        fireEvent.keyDown(document, { key: 'Escape' });
        await waitFor(() => expect(screen.queryByText('English')).toBeNull());
        expect(trigger).toHaveFocus();
    });

    it('com uma confirmação aberta por cima, o clique nela não fecha a lista de baixo', () => {
        const view = renderWithProvider(<SarakShellLanguageSelector variant="horizontal" />);
        fireEvent.click(screen.getByText('pt').closest('button') as HTMLElement);
        view.rerender(<SarakUIProvider config={TWO_LANGUAGES}><SarakShellLanguageSelector variant="horizontal" /><LayerAbove /></SarakUIProvider>);

        fireEvent.pointerDown(screen.getByRole('button', { name: 'confirmar' }));

        expect(screen.getByText('pt').closest('button')).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByText('English')).toBeInTheDocument();
    });
});
