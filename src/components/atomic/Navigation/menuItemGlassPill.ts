import type React from 'react';

/** A cor sólida da barra de topo (a mesma que o fundo `solid` usa): base da pílula do item ativo sobre o vidro. */
const GLASS_PILL_BASE = 'var(--sarak-topbar-bg, var(--theme-topbar-bg, var(--theme-sidebar-bg, transparent)))';

/**
 * Pílula do item ativo sobre a barra de topo de vidro. Translúcida, ela deixaria o que está por trás da barra
 * entrar na conta do contraste do rótulo; por isso vira camada por cima da cor SÓLIDA da barra (a que a paleta e
 * o tom dão), e o rótulo mantém a razão que tem na barra sólida. Vale só para a pílula na barra de topo de vidro.
 */
export const resolveGlassPillStyle = (
    active: boolean,
    horizontal: boolean,
    activeItemStyle: string,
    backgroundStyle: string,
    pillColor: string,
): React.CSSProperties => {
    if (!active || !horizontal || activeItemStyle !== 'pill' || backgroundStyle !== 'glass') return {};
    return { backgroundColor: GLASS_PILL_BASE, backgroundImage: 'linear-gradient(' + pillColor + ', ' + pillColor + ')' };
};
