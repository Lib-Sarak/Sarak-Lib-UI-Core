import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionGlobalConfig } from 'framer-motion';
import { SarakUIProvider } from '../../src/core/Provider/SarakUIProvider';
import { useOverlay } from '../../src/components/atomic/Modals/SarakOverlayProvider';
import { useLibraryText } from '../../src/core/i18n/useLibraryText';

MotionGlobalConfig.skipAnimations = true;

const params = new URLSearchParams(window.location.search);
const theme = params.get('tema') ?? 'editorial-ink';
const language = params.get('idioma') ?? 'pt';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('rodape-do-modal-entry: #root ausente no harness.');

/** O mesmo diálogo "Trocar de paleta?" do painel, aberto sem o painel: o que se mede é o rodapé do `overlay.confirm`. */
const OpenDialog: React.FC = () => {
    const overlay = useOverlay();
    const text = useLibraryText();
    useEffect(() => {
        void overlay.confirm({
            title: text('paletteKeepTitle'),
            message: text('paletteKeepMessageMany', { count: 3 }),
            confirmLabel: text('paletteKeepDiscard'),
            cancelLabel: text('paletteKeepConfirm'),
            tone: 'danger',
        });
    }, [overlay, text]);
    return null;
};

createRoot(rootElement).render(
    <SarakUIProvider
        initialTheme={theme}
        options={{
            fonts: 'google',
            mode: 'app',
            i18n: { languages: [language], language },
            persistence: { strategy: 'local', storageKey: `plan-193-${theme}-${language}` },
        }}
    >
        <OpenDialog />
    </SarakUIProvider>,
);
