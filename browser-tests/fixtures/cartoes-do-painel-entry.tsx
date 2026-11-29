import React from 'react';
import { createRoot } from 'react-dom/client';
import { MotionGlobalConfig } from 'framer-motion';
import { SarakUIProvider } from '../../src/core/Provider/SarakUIProvider';
import { CustomizationPanel } from '../../src/features/DesignEngine/Library/CustomizationPanel/CustomizationPanelImpl';

MotionGlobalConfig.skipAnimations = true;

const params = new URLSearchParams(window.location.search);
const theme = params.get('tema') ?? 'sarak-sovereign';
const mode = params.get('claro') === '1' ? 'light' : 'dark';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('cartoes-do-painel-entry: #root ausente no harness.');

createRoot(rootElement).render(
    <SarakUIProvider
        initialTheme={theme}
        options={{
            fonts: 'google',
            mode: 'app',
            preferences: { defaultColorMode: mode },
            persistence: { strategy: 'local', storageKey: `plan-193-cartoes-${theme}-${mode}` },
        }}
    >
        <div style={{ width: '100vw', height: '100vh' }}>
            <CustomizationPanel />
        </div>
    </SarakUIProvider>,
);
