import React from 'react';
import { createRoot } from 'react-dom/client';
import { SarakDesignScope } from '../../src/core/Design/components/DesignScope';
import { composeThemeForMode } from '../../src/core/Design/presets/themes/compose';
import { sarakSovereignTheme } from '../../src/core/Design/presets/themes/sarak-sovereign';
import { minimalistAiry } from '../../src/core/Design/presets/themes/minimalist-airy';
import { PREVIEW_SCROLLBAR_CSS } from '../../src/features/DesignEngine/Canvas/PreviewCanvasLayout';
import { SCROLL_VARS } from '../../src/features/DesignEngine/Canvas/Mocks/ComponentsMock';

/**
 * Um tema de cada modo, cada um com os três tons do polegar; o tom é o único token que muda entre os escopos de um mesmo tema.
 * Cada escopo traz duas listas: a rolagem do sistema (regra global) e a da prévia do painel (`.custom-scrollbar`, com as variáveis
 * da lista de `ComponentsMock`). Valores do próprio tema, salvo `?ampliada=1`: polegar largo e forte, só para a captura mostrar a cor.
 */
const THEMES = [sarakSovereignTheme, minimalistAiry];
const TONES = ['neutral', 'primary', 'text'] as const;
const ROWS = Array.from({ length: 40 }, (_, index) => `Linha ${index + 1}`);
const ENLARGED = { scrollThumbOpacity: 0.8, scrollWidth: 10, scrollPadding: 1 };
const enlarged = new URLSearchParams(window.location.search).get('ampliada') === '1';
const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('rolagem-em-barras-entry: #root ausente no harness.');

const List: React.FC<{ kind: 'sistema' | 'previa' }> = ({ kind }) => (
    <div
        data-scroller={kind}
        className={kind === 'previa' ? 'custom-scrollbar' : undefined}
        style={{ height: 120, overflowY: 'auto', width: 130, ...(kind === 'previa' ? (SCROLL_VARS as React.CSSProperties) : {}) }}
    >
        {ROWS.map((row) => <div key={row}>{row}</div>)}
    </div>
);

createRoot(rootElement).render(
    <main style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 300px)' }}>
        <style id="preview-scrollbar-css">{PREVIEW_SCROLLBAR_CSS}</style>
        {THEMES.flatMap((theme) => TONES.map((tone) => (
            <SarakDesignScope
                key={`${theme.id}-${tone}`}
                data-case={`${theme.id}/${tone}`}
                design={{ ...composeThemeForMode(theme as never, (theme.design.mode as 'light' | 'dark') || 'dark'), scrollThumbTone: tone, ...(enlarged ? ENLARGED : {}) } as never}
                style={{ background: 'var(--sarak-bg-body)', color: 'var(--sarak-text-main)', padding: 8, display: 'flex', gap: 12 }}
            >
                <List kind="sistema" />
                <List kind="previa" />
            </SarakDesignScope>
        )))}
    </main>,
);
