import React from 'react';
import { createRoot } from 'react-dom/client';
import { SarakDesignScope } from '../../src/core/Design/components/DesignScope';
import { composeThemeForMode } from '../../src/core/Design/presets/themes/compose';
import { SARAK_ALL_THEMES } from '../../src/core/Design/presets/themes/all';

/**
 * Os 25 temas embarcados, cada um nos dois modos, com a rolagem que ELE declara (nenhum token de rolagem é sobrescrito aqui):
 * um escopo por tema e modo, com uma lista que rola, para a spec ler o polegar e o trilho computados.
 */
const ROWS = Array.from({ length: 30 }, (_, index) => `Linha ${index + 1}`);
const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('rolagem-dos-temas-entry: #root ausente no harness.');

createRoot(rootElement).render(
    <main style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 200px)' }}>
        {SARAK_ALL_THEMES.flatMap((theme) => (['native', 'other'] as const).map((which) => {
            const nativeMode = ((theme.design.mode as 'light' | 'dark') || 'dark');
            const mode = which === 'native' ? nativeMode : (nativeMode === 'dark' ? 'light' : 'dark');
            return (
                <SarakDesignScope
                    key={`${theme.id}-${which}`}
                    data-case={`${theme.id}/${which}`}
                    design={composeThemeForMode(theme as never, mode) as never}
                    style={{ background: 'var(--sarak-bg-body)', color: 'var(--sarak-text-main)', padding: 8, fontSize: 12 }}
                >
                    <div data-scroller style={{ height: 80, overflowY: 'auto' }}>{ROWS.map((row) => <div key={row}>{row}</div>)}</div>
                </SarakDesignScope>
            );
        }))}
    </main>,
);
