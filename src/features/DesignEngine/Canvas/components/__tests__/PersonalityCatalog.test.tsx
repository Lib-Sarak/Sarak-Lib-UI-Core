import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { PERSONALITIES, getPersonality } from '../../../../../core/Design/presets/components/personalities';
import SarakUIProvider from '../../../../../core/Provider/SarakUIProvider';
import { sarakGetDefaultDesignState } from '../../../../../core/Design/master-map';
import { PersonalityCatalog } from '../PersonalityCatalog';

const DRAFT = { ...sarakGetDefaultDesignState(), colorPalette: 'oceano', mode: 'dark' } as never;
const PREFERENCES_STORAGE_KEY = 'personality-catalog-test-preferences';
const GLASS_PERSONALITY = getPersonality('personality-glass')!;
const withProvider = (node: React.ReactElement) => (
    <SarakUIProvider options={{ preferences: { storageKey: PREFERENCES_STORAGE_KEY } }}>{node}</SarakUIProvider>
);

const renderCatalog = (preferences: Record<string, unknown>, selectedPersonality = GLASS_PERSONALITY) => {
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
    return render(withProvider(
        <PersonalityCatalog
            draft={DRAFT}
            preferenceDraft={DRAFT}
            selectedPersonality={selectedPersonality}
            currentMode="dark"
            onSelect={vi.fn()}
        />,
    ));
};

describe('PersonalityCatalog', () => {
    beforeAll(() => {
        vi.stubGlobal('ResizeObserver', class { observe(): void {} unobserve(): void {} disconnect(): void {} });
        vi.stubGlobal('IntersectionObserver', class { observe(): void {} unobserve(): void {} disconnect(): void {} });
    });

    beforeEach(() => localStorage.removeItem(PREFERENCES_STORAGE_KEY));
    afterEach(() => localStorage.removeItem(PREFERENCES_STORAGE_KEY));

    it('desenha uma opção por Personalidade, com o nome em português, e a dica de que a cor fica a da paleta', () => {
        render(withProvider(<PersonalityCatalog draft={DRAFT} currentMode="dark" onSelect={vi.fn()} />));
        expect(document.querySelectorAll('[data-option-tile]')).toHaveLength(PERSONALITIES.length);
        PERSONALITIES.forEach((personality) => expect(screen.getByRole('button', { name: personality.name })).toBeInTheDocument());
        expect(screen.getByText(/A cor fica a da paleta escolhida/)).toBeInTheDocument();
    });

    it('cada Personalidade é um quadrado pequeno com o nome, na orientação dela e sem texto dentro da amostra', () => {
        render(withProvider(<PersonalityCatalog draft={DRAFT} currentMode="dark" onSelect={vi.fn()} />));
        expect(document.querySelectorAll('[data-option-tile][data-option-sample], [data-option-tile] [data-option-sample]')).toHaveLength(PERSONALITIES.length);
        document.querySelectorAll('[data-option-sample]').forEach((sample) => expect(sample.textContent).toBe(''));
        expect(document.querySelector('[data-preset-group="personalities"] .grid')?.className).toContain('minmax(5.5rem,1fr)');
    });

    it('o clique entrega a Personalidade a quem decide (a pergunta de ajuste é dele); a galeria não grava', () => {
        const onSelect = vi.fn();
        render(withProvider(<PersonalityCatalog draft={DRAFT} currentMode="dark" onSelect={onSelect} />));
        fireEvent.click(screen.getByRole('button', { name: 'Vidro' }));
        expect(onSelect).toHaveBeenCalledWith(PERSONALITIES.find((personality) => personality.id === 'personality-glass'));
    });

    it('não avisa sem preferência ou quando ela já coincide com a orientação escolhida', () => {
        const noPreference = renderCatalog({});
        expect(screen.queryByTestId('personality-preference-note')).not.toBeInTheDocument();
        noPreference.unmount();

        renderCatalog({ navigationStyle: 'topbar' });
        expect(screen.queryByTestId('personality-preference-note')).not.toBeInTheDocument();
    });

    it('avisa a preferência de orientação diferente e apaga somente essa preferência', async () => {
        renderCatalog({ navigationStyle: 'sidebar', fontSize: 'lg' });

        expect(screen.getByTestId('personality-preference-note')).toHaveTextContent('Lateral');
        fireEvent.click(screen.getByRole('button', { name: 'Apagar preferência de navegação' }));

        await waitFor(() => expect(screen.queryByTestId('personality-preference-note')).not.toBeInTheDocument());
        await waitFor(() => {
            expect(JSON.parse(localStorage.getItem(PREFERENCES_STORAGE_KEY) ?? '{}')).toEqual({ fontSize: 'lg' });
        });
    });
});
