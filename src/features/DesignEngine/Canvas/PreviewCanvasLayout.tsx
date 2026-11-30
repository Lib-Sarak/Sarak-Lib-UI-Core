import React from 'react';
import { UIContext } from '../../../core/Provider/SarakUIProvider';
import { SarakDesignScope } from '../../../core/Design/components/DesignScope';
import { SarakStyle } from '../../../core/Provider/components/SarakStyle';
import type { SarakDesignState, SarakUIContextType } from '../../../core/Provider/types';
import { LiveDraftPreviewFrame } from './components/LiveDraftPreviewFrame';
import type { PreviewLayoutPreset } from './panelResponsive.presets';

type PreviewDevice = 'desktop' | 'tablet' | 'smartphone';

export interface PreviewCanvasLayoutProps {
    design: Partial<SarakDesignState>;
    contextValue: SarakUIContextType;
    previewDevice: PreviewDevice;
    targetWidth: string | number;
    deviceAspectRatio: string | undefined;
    getDeviceFrameStyles: () => string;
    isInspecting: boolean;
    setIsInspecting: (value: boolean) => void;
    previewContent: React.ReactNode;
    layoutPreset: PreviewLayoutPreset;
}

/**
 * A rolagem da prévia lê as MESMAS variáveis da regra global (`_base.css`): o polegar com a opacidade do tema, o trilho pelo texto
 * e o tom escolhido. A lista da prévia as refaz a partir das variáveis do escopo (`SCROLL_VARS`, em `ComponentsMock`); fora dela,
 * valem as `--sarak-scroll-*` do escopo.
 */
export const PREVIEW_SCROLLBAR_CSS = `
.custom-scrollbar::-webkit-scrollbar {
    width: var(--scroll-w, var(--sarak-scroll-width, 6px));
    height: var(--scroll-w, var(--sarak-scroll-width, 6px));
}
.custom-scrollbar::-webkit-scrollbar-track {
    background: var(--scroll-track, transparent);
    border-radius: var(--scroll-r, var(--sarak-scroll-radius, 10px));
}
.custom-scrollbar::-webkit-scrollbar-thumb {
    background: color-mix(in srgb, var(--scroll-thumb-picked, var(--sarak-scroll-thumb-color, #ffffff)), transparent calc(100% - (var(--scroll-thumb-op, var(--sarak-scroll-thumb-opacity, 0.2)) * 100%)));
    border-radius: var(--scroll-r, var(--sarak-scroll-radius, 10px));
    border: var(--sarak-scroll-padding, 2px) solid transparent;
    background-clip: content-box;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: color-mix(in srgb, var(--scroll-thumb-picked, var(--sarak-scroll-thumb-color, #ffffff)), transparent calc(100% - (var(--scroll-thumb-hover, var(--sarak-scroll-thumb-hover-opacity, 0.5)) * 100%)));
    background-clip: content-box;
}`;

const PreviewCanvasContent = (props: PreviewCanvasLayoutProps): React.ReactElement => (
    <div className="@container flex-1 w-full h-full flex flex-col gap-6 p-6 overflow-visible">
        <div
            data-testid="preview-layout"
            className={`flex-1 w-full min-h-0 flex gap-6 items-stretch overflow-y-auto overflow-x-hidden overscroll-contain ${props.layoutPreset.rowClassName}`}
        >
            <LiveDraftPreviewFrame
                previewDevice={props.previewDevice}
                targetWidth={props.targetWidth}
                deviceAspectRatio={props.deviceAspectRatio}
                getDeviceFrameStyles={props.getDeviceFrameStyles}
                isInspecting={props.isInspecting}
                setIsInspecting={props.setIsInspecting}
            >
                {props.previewContent}
            </LiveDraftPreviewFrame>
        </div>
    </div>
);

export const PreviewCanvasLayout = (props: PreviewCanvasLayoutProps): React.ReactElement => (
    <SarakDesignScope
        design={props.design}
        className="w-full h-full flex flex-col relative overflow-auto bg-[var(--color-theme-bg,#06080d)] p-0 custom-scrollbar"
    >
        <UIContext.Provider value={props.contextValue}>
            <PreviewCanvasContent {...props} />
        </UIContext.Provider>
        <SarakStyle dangerouslySetInnerHTML={{ __html: PREVIEW_SCROLLBAR_CSS }} />
    </SarakDesignScope>
);
