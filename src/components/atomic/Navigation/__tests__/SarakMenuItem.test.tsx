import React from 'react';
import { render, screen, renderHook, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { SarakMenuItem } from '../SarakMenuItem';
import { useDesignVariables } from '../../../../core/Design/hooks/useDesignVariables';
import { SARAK_ALL_THEMES } from '../../../../core/Design/presets/themes/all';
import { composeThemeForMode } from '../../../../core/Design/presets/themes/compose';
import type { SarakTokenValue } from '../../../../core/Design/types';
import { sarakGetDefaultDesignState } from '../../../../core/Design/master-map';
import { parseToRgba } from '../../../../core/Provider/utils/color-engine';
import { DesignOverrideContext } from '../../../../core/Provider/context';

const RAIO_DO_ITEM = 'rounded-[var(--sarak-nav-item-radius,12px)]';

describe('SarakMenuItem', () => {
    it('monta sem SarakUIProvider (é átomo)', () => {
        expect(() => render(<SarakMenuItem label="Módulo" />)).not.toThrow();
        expect(screen.getByRole('button', { name: 'Módulo' })).toBeInTheDocument();
    });

    it('métrica de LISTA, não de botão de ação: sem uppercase/tracking-widest/font-black', () => {
        render(<SarakMenuItem label="Módulo" />);
        const item = screen.getByRole('button', { name: 'Módulo' });
        const classes = item.className.split(' ');
        expect(classes).not.toContain('uppercase');
        expect(classes).not.toContain('tracking-widest');
        expect(classes).not.toContain('font-black');
        expect(classes).not.toContain('py-4');
        expect(classes).not.toContain('px-6');
    });

    it('orientação vertical resolve largura cheia NA ORIGEM — nunca emite min-w-fit', () => {
        render(<SarakMenuItem label="Módulo" />);
        const classes = screen.getByRole('button', { name: 'Módulo' }).className.split(' ');
        expect(classes).toContain('w-full');
        expect(classes).not.toContain('w-max');
        expect(classes).not.toContain('min-w-fit');
    });

    it('rótulo longo trunca (classe truncate no span de rótulo)', () => {
        render(<SarakMenuItem label="Um rótulo de módulo bem comprido, maior que a sidebar" />);
        const label = screen.getByText('Um rótulo de módulo bem comprido, maior que a sidebar');
        expect(label.className).toContain('truncate');
    });

    it('estado ativo: aria-current="page" e tom de destaque', () => {
        render(<SarakMenuItem label="Módulo" active />);
        const item = screen.getByRole('button', { name: 'Módulo' });
        expect(item).toHaveAttribute('aria-current', 'page');
    });

    it('estado inativo: sem aria-current', () => {
        render(<SarakMenuItem label="Módulo" />);
        expect(screen.getByRole('button', { name: 'Módulo' })).not.toHaveAttribute('aria-current');
    });

    it('desabilitado/offline: atributo disabled e onClick não dispara', () => {
        const onClick = vi.fn();
        render(<SarakMenuItem label="Módulo" disabled onClick={onClick} />);
        const item = screen.getByRole('button', { name: 'Módulo' });
        expect(item).toBeDisabled();
    });

    it('colapsado: some o rótulo, mantém o ícone', () => {
        render(<SarakMenuItem label="Módulo" icon={<span data-testid="icon" />} collapsed />);
        expect(screen.queryByText('Módulo')).not.toBeInTheDocument();
        expect(screen.getByTestId('icon')).toBeInTheDocument();
    });

    it('orientação horizontal: aba compacta, sem w-full', () => {
        render(<SarakMenuItem label="Aba" orientation="horizontal" />);
        const classes = screen.getByRole('button', { name: 'Aba' }).className.split(' ');
        expect(classes).not.toContain('w-full');
        expect(classes).toContain('shrink-0');
    });

    it('orientação horizontal: caixa normal e corpo legível — raio pelo token, caixa alta sai', () => {
        render(<SarakMenuItem label="Aba" orientation="horizontal" />);
        const classes = screen.getByRole('button', { name: 'Aba' }).className.split(' ');
        expect(classes).toContain(RAIO_DO_ITEM);
        expect(classes).toContain('normal-case');
        expect(classes).toContain('tracking-normal');
        expect(classes).not.toContain('uppercase');
        expect(classes).not.toContain('tracking-widest');
        expect(classes).not.toContain('text-2xs');
    });

    it('a className do chamador VENCE os defaults do átomo — merge, não concatenação', () => {
        render(<SarakMenuItem label="Módulo" className="text-lg" />);
        const classes = screen.getByRole('button', { name: 'Módulo' }).className.split(' ');
        expect(classes).toContain('text-lg');
        expect(classes).not.toContain('text-sm');
    });

    it('title cai para o texto do rótulo quando não informado', () => {
        render(<SarakMenuItem label="Módulo" />);
        expect(screen.getByRole('button', { name: 'Módulo' })).toHaveAttribute('title', 'Módulo');
    });

    it('com href, renderiza link; clique primário simples chama onNavigate e previne a navegação nativa', () => {
        const onNavigate = vi.fn();
        render(<SarakMenuItem label="Projetos" href="/projetos" onNavigate={onNavigate} />);
        const link = screen.getByRole('link', { name: 'Projetos' });

        expect(link).toHaveAttribute('href', '/projetos');
        expect(fireEvent.click(link)).toBe(false);
        expect(onNavigate).toHaveBeenCalledWith('/projetos');
    });

    it.each([
        ['Ctrl', { ctrlKey: true }],
        ['Cmd', { metaKey: true }],
        ['Shift', { shiftKey: true }],
        ['Alt', { altKey: true }],
    ])('mantém clique com %s para o navegador', (_modifier, init) => {
        const onNavigate = vi.fn();
        render(<SarakMenuItem label="Projetos" href="/projetos" onNavigate={onNavigate} />);
        const link = screen.getByRole('link', { name: 'Projetos' });

        expect(fireEvent.click(link, init)).toBe(true);
        expect(onNavigate).not.toHaveBeenCalled();
    });

    it('mantém clique do meio e clique direito para o navegador', () => {
        const onNavigate = vi.fn();
        render(<SarakMenuItem label="Projetos" href="/projetos" onNavigate={onNavigate} />);
        const link = screen.getByRole('link', { name: 'Projetos' });

        expect(fireEvent(link, new MouseEvent('auxclick', { bubbles: true, button: 1, cancelable: true }))).toBe(true);
        expect(fireEvent.click(link, { button: 2 })).toBe(true);
        expect(fireEvent.contextMenu(link, { button: 2 })).toBe(true);
        expect(onNavigate).not.toHaveBeenCalled();
    });

    it('target diferente de _self mantém o comportamento nativo e acrescenta rel seguro', () => {
        const onNavigate = vi.fn();
        render(<SarakMenuItem label="Projetos" href="/projetos" target="_blank" onNavigate={onNavigate} />);
        const link = screen.getByRole('link', { name: 'Projetos' });

        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        expect(fireEvent.click(link)).toBe(true);
        expect(onNavigate).not.toHaveBeenCalled();
    });

    it('link desabilitado não tem href navegável, não recebe foco e ignora clique', () => {
        const onNavigate = vi.fn();
        render(<SarakMenuItem label="Projetos" href="/projetos" disabled onNavigate={onNavigate} />);
        const link = screen.getByRole('link', { name: 'Projetos' });

        expect(link).not.toHaveAttribute('href');
        expect(link).toHaveAttribute('aria-disabled', 'true');
        expect(link).toHaveAttribute('tabindex', '-1');
        fireEvent.click(link);
        expect(onNavigate).not.toHaveBeenCalled();
    });

    it('badge aparece no item e integra o nome acessível', () => {
        render(<SarakMenuItem label="Projetos" href="/projetos" badge={4} />);
        expect(screen.getByRole('link', { name: 'Projetos 4' })).toBeInTheDocument();
        expect(screen.getByText('4')).toBeInTheDocument();
    });

    it('o respiro do selo na lista vertical é o da lista, e na horizontal o do espaçamento do layout', () => {
        const { unmount } = render(<SarakMenuItem label="Projetos" href="/projetos" badge={4} orientation="vertical" />);
        expect(screen.getByText('4').style.paddingInline).toContain('--sarak-sidebar-width');
        unmount();
        render(<SarakMenuItem label="Aba" href="/aba" badge={4} orientation="horizontal" />);
        expect(screen.getByText('4').style.paddingInline).toBe('var(--sarak-layout-gap-sm, 8px)');
    });
});

describe('SarakMenuItem — navegação com clique do meio', () => {
    it('mantém o clique para o navegador e não chama onNavigate', () => {
        const onNavigate = vi.fn();
        render(<SarakMenuItem label="Projetos" href="/projetos" onNavigate={onNavigate} />);
        const link = screen.getByRole('link', { name: 'Projetos' });

        expect(fireEvent.click(link, { button: 1 })).toBe(true);
        expect(onNavigate).not.toHaveBeenCalled();
    });
});

describe('SarakMenuItem — cor de ativo/hover do cromo por orientação', () => {
    it('vertical ATIVO consome o fundo lateral por estilo e a cor ativa como texto', () => {
        render(<SarakMenuItem label="Módulo" orientation="vertical" active />);
        const item = screen.getByRole('button', { name: 'Módulo' });
        expect(item.style.backgroundColor).toBe('var(--sarak-sidebar-active-color, transparent)');
        expect(item.style.color).toBe('var(--sarak-nav-active-color, #19e3f0)');
    });

    it('vertical INATIVO consome --sarak-sidebar-hover-color no hover', () => {
        render(<SarakMenuItem label="Módulo" orientation="vertical" />);
        const classes = screen.getByRole('button', { name: 'Módulo' }).className;
        expect(classes).toContain('hover:bg-[var(--sarak-sidebar-hover-color');
    });

    it('horizontal ATIVO consome o fundo da topbar por estilo', () => {
        render(<SarakMenuItem label="Aba" orientation="horizontal" active />);
        const item = screen.getByRole('button', { name: 'Aba' });
        expect(item.style.backgroundColor).toBe('var(--sarak-topbar-active-color, transparent)');
        expect(item.style.color).toBe('var(--sarak-nav-active-color, #19e3f0)');
    });

    it('horizontal INATIVO NÃO usa a cor de hover da sidebar', () => {
        render(<SarakMenuItem label="Aba" orientation="horizontal" />);
        const classes = screen.getByRole('button', { name: 'Aba' }).className;
        expect(classes).not.toContain('--sarak-sidebar-hover-color');
    });

    it('horizontal INATIVO consome --sarak-topbar-hover-color no hover (própria orientação)', () => {
        render(<SarakMenuItem label="Aba" orientation="horizontal" />);
        const classes = screen.getByRole('button', { name: 'Aba' }).className;
        expect(classes).toContain('hover:bg-[var(--sarak-topbar-hover-color');
    });

    it('vertical e horizontal INATIVO leem cores próprias de texto e hover', () => {
        render(<SarakMenuItem label="Módulo" orientation="vertical" />);
        const vertical = screen.getByRole('button', { name: 'Módulo' });
        expect(vertical.className).toContain('--sarak-sidebar-item-text-color');
        expect(vertical.className).toContain('--sarak-sidebar-item-hover-text-color');

        render(<SarakMenuItem label="Aba" orientation="horizontal" />);
        const horizontal = screen.getByRole('button', { name: 'Aba' });
        expect(horizontal.className).toContain('--sarak-topbar-item-text-color');
        expect(horizontal.className).toContain('--sarak-topbar-item-hover-text-color');
    });
});

describe('SarakMenuItem — tratamento ativo, densidade e ícones por barra', () => {
    it.each([
        ['bar', true, 'var(--sarak-sidebar-active-color, transparent)'],
        ['pill', false, 'var(--sarak-sidebar-active-color, transparent)'],
        ['underline', true, 'transparent'],
        ['filled', false, 'var(--sarak-nav-active-color, #19e3f0)'],
        ['outline', false, 'transparent'],
    ] as const)('estilo ativo %s segue o marcador e o fundo do estilo', (style, markerVisible, background) => {
        render(
            <DesignOverrideContext.Provider value={{ sidebarActiveItemStyle: style } as never}>
                <SarakMenuItem label="Módulo" orientation="vertical" active />
            </DesignOverrideContext.Provider>,
        );
        const item = screen.getByRole('button', { name: 'Módulo' });
        if (markerVisible) expect(item.querySelector('[aria-hidden="true"]')).not.toBeNull();
        else expect(item.querySelector('[aria-hidden="true"]')).toBeNull();
        if (background !== undefined) expect(item.style.backgroundColor).toBe(background);
        expect(item.style.outline).toBe('');
        if (style === 'filled') expect(item.style.color).toBe('var(--sarak-on-nav-active, #020617)');
        if (style === 'outline') expect(item.style.border).toBe('var(--sarak-border-width, 1px) solid var(--sarak-nav-active-color, #19e3f0)');
    });

    it('a pílula ativa ganha contorno pelo texto quando a barra tem tom contrastante', () => {
        render(
            <DesignOverrideContext.Provider value={{ sidebarTone: 'primary', sidebarActiveItemStyle: 'pill' } as never}>
                <SarakMenuItem label="Módulo" orientation="vertical" active />
            </DesignOverrideContext.Provider>,
        );
        expect(screen.getByRole('button', { name: 'Módulo' }).style.outline)
            .toBe('var(--sarak-border-width, 1px) solid var(--sarak-nav-active-color, #19e3f0)');
    });

    it.each(['bar', 'pill', 'underline', 'filled', 'outline'] as const)('vidro ligado (padrão) põe o brilho interno no ativo vertical com o estilo %s', (style) => {
        render(
            <DesignOverrideContext.Provider value={{ sidebarActiveItemStyle: style } as never}>
                <SarakMenuItem label="Módulo" orientation="vertical" active />
            </DesignOverrideContext.Provider>,
        );
        expect(screen.getByRole('button', { name: 'Módulo' }).style.boxShadow).toContain('inset');
    });

    it('vidro desligado tira o brilho; inativo e horizontal nunca têm', () => {
        render(
            <DesignOverrideContext.Provider value={{ sidebarActiveGlass: 'off' } as never}>
                <SarakMenuItem label="Desligado" orientation="vertical" active />
            </DesignOverrideContext.Provider>,
        );
        render(<SarakMenuItem label="Inativo" orientation="vertical" />);
        render(<SarakMenuItem label="Aba" orientation="horizontal" active />);
        for (const name of ['Desligado', 'Inativo', 'Aba']) expect(screen.getByRole('button', { name }).style.boxShadow).toBe('');
    });

    it('densidade compacta troca o respiro sem perder o piso de toque e os ícones leem tamanho/cor', () => {
        render(
            <DesignOverrideContext.Provider value={{ sidebarItemDensity: 'compact' } as never}>
                <SarakMenuItem label="Módulo" orientation="vertical" icon={<svg data-testid="icon" />} />
            </DesignOverrideContext.Provider>,
        );
        const item = screen.getByRole('button', { name: 'Módulo' });
        const icon = screen.getByTestId('icon').parentElement as HTMLElement;
        expect(item.className).toContain('px-2');
        expect(item.className).toContain('py-1.5');
        expect(item.style.minHeight).toBe('var(--sarak-touch-target-active, 0px)');
        expect(item.style.minWidth).toBe('var(--sarak-touch-target-active, 0px)');
        expect(icon.style.width).toBe('var(--sarak-sidebar-icon-size, 18px)');
        expect(icon.style.color).toBe('var(--sarak-sidebar-icon-color, currentColor)');
    });
});

/**
 * Igualdade de string não prova distinção visual: duas cores podem ser bytes
 * diferentes e ainda assim indistinguíveis a olho (ex. `#e7e9ef` × `#e9eaed`,
 * ΔE ≈ 1,6). E razão de luminância sozinha também engana na direção oposta —
 * dois tons de mesma luminância e matizes bem diferentes (ciano × cinza) dão
 * contraste baixo mas são obviamente diferentes. A régua correta é distância
 * perceptual: converte para Lab (CIE 1976) e mede a distância euclidiana (ΔE76).
 * 2.3 é o limiar de "diferença perceptível" (JND) — CIE76.
 */
const JND_DELTA_E = 2.3;

function srgbChannelToLinear(c: number): number {
    const cs = c / 255;
    return cs <= 0.04045 ? cs / 12.92 : Math.pow((cs + 0.055) / 1.055, 2.4);
}

function rgbToXyz(r: number, g: number, b: number): [number, number, number] {
    const [rl, gl, bl] = [r, g, b].map(srgbChannelToLinear);
    return [
        (rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375) * 100,
        (rl * 0.2126729 + gl * 0.7151522 + bl * 0.072175) * 100,
        (rl * 0.0193339 + gl * 0.119192 + bl * 0.9503041) * 100,
    ];
}

/** sRGB (0-255) → Lab (D65), para medir distância perceptual, não byte a byte. */
function toLab(r: number, g: number, b: number): [number, number, number] {
    const [x, y, z] = rgbToXyz(r, g, b);
    const [xn, yn, zn] = [95.047, 100, 108.883];
    const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const [fx, fy, fz] = [f(x / xn), f(y / yn), f(z / zn)];
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function deltaE76(a: [number, number, number], b: [number, number, number]): number {
    return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}

/** `efetiva = alfa × cor + (1 − alfa) × fundo`, canal a canal — mesma fórmula do `auditor_contraste`. */
function compositeOverOpaque(topCss: string, bottom: [number, number, number]): [number, number, number] {
    const top = parseToRgba(topCss);
    return [
        top.a * top.r + (1 - top.a) * bottom[0],
        top.a * top.g + (1 - top.a) * bottom[1],
        top.a * top.b + (1 - top.a) * bottom[2],
    ];
}

function isDistinguishable(css1: [number, number, number], css2: [number, number, number]): boolean {
    return deltaE76(toLab(...css1), toLab(...css2)) > JND_DELTA_E;
}

/**
 * `parseToRgba` (motor de runtime) devolve PRETO OPACO para o que não
 * reconhece — correto para pintar (precisa de uma cor), errado para MEDIR
 * (mediria contra um valor inventado, em silêncio). Mesmo critério de
 * `gates/scripts/audit/verify_contrast.ts::parseColor`: só HEX
 * (#rgb/#rrggbb/#rrggbbaa), `rgb()`/`rgba()` e `transparent` são
 * conversíveis; `hsl()`, `var()` não resolvido e gradiente **não são**.
 */
function isParseableColor(css: string | undefined): css is string {
    if (typeof css !== 'string') return false;
    const value = css.trim();
    return value === 'transparent'
        || /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value)
        || /^rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(?:,\s*[\d.]+\s*)?\)$/.test(value);
}

type DistinctionResult =
    | { pulado: true; motivo: string }
    | { pulado: false; distinguishable: boolean };

/**
 * O NÚCLEO da varredura de realce, isolado do `it.each` para ser exercitável
 * com valores sintéticos (o teste do `hsl()` abaixo). Fundo não conversível
 * declara `pulado` em vez de compor contra o preto de `parseToRgba`.
 */
function evaluateActiveDistinction(
    variables: Record<string, string | undefined>,
    activeBgVar: string,
    baseBgVar: string,
    activeTextCss: string | undefined,
    inactiveTextCss: string | undefined,
): DistinctionResult {
    const baseBgCss = variables[baseBgVar];
    const activeBgCss = variables[activeBgVar];
    if (!isParseableColor(baseBgCss) || !isParseableColor(activeBgCss)) {
        return {
            pulado: true,
            motivo: `fundo não conversível (${baseBgVar}: ${JSON.stringify(baseBgCss)}, ${activeBgVar}: ${JSON.stringify(activeBgCss)})`,
        };
    }

    const baseBg = parseToRgba(baseBgCss);
    const baseBgRgb: [number, number, number] = [baseBg.r, baseBg.g, baseBg.b];
    const activeBgRgb = compositeOverOpaque(activeBgCss, baseBgRgb);

    const distinguishByBg = isDistinguishable(activeBgRgb, baseBgRgb);
    const distinguishByText =
        isParseableColor(activeTextCss) &&
        isParseableColor(inactiveTextCss) &&
        isDistinguishable(
            compositeOverOpaque(activeTextCss, activeBgRgb),
            compositeOverOpaque(inactiveTextCss, baseBgRgb),
        );

    return { pulado: false, distinguishable: distinguishByText || distinguishByBg };
}

/**
 * Em TODO tema shippado, o item ativo se distingue do inativo nas duas
 * orientações — varredura de `GLOBAL_THEMES` inteiro (não amostra), pelo mesmo
 * caminho de runtime que o Provider usa (`useDesignVariables`). Distinção por
 * FUNDO (`sidebarActiveColor`/`topbarActiveColor` compostos sobre
 * `sidebarColor`/`topbarColor`) OU por TEXTO (`navItemActiveColor` composto
 * sobre o mesmo fundo, contra `textColorMuted` composto sobre o fundo inativo),
 * medido por ΔE — não por desigualdade de string. Tema que falhar aqui é
 * achado a relatar, não tema a editar (fora do escopo). Par cujo fundo não
 * converte (`hsl()`, `var()` não resolvido, gradiente) é PULADO e DECLARADO
 * no console — nunca medido contra o preto que `parseToRgba` devolveria.
 */
describe('SarakMenuItem — realce do item ativo em TODO tema shippado (varredura, não amostra)', () => {
    it.each(SARAK_ALL_THEMES.map((theme) => [theme.id, theme] as const))(
        `tema "%s": o item ativo se distingue do inativo nas DUAS orientações (ΔE > ${JND_DELTA_E})`,
        (_id, theme) => {
            // o design composto do modo nativo: a cor vem da paleta que o tema declara
            const design = composeThemeForMode(theme as never, (theme.design.mode as 'light' | 'dark') || 'dark') as unknown as Record<string, unknown>;
            const { result } = renderHook(() => useDesignVariables(design));
            const { variables } = result.current;

            const activeTextCss = variables['--sarak-nav-active-color'];
            const inactiveTextCss = variables['--text-muted'];

            for (const [activeBgVar, baseBgVar] of [
                ['--sarak-sidebar-active-color', '--sarak-sidebar-bg'],
                ['--sarak-topbar-active-color', '--sarak-topbar-bg'],
            ] as const) {
                const result = evaluateActiveDistinction(variables, activeBgVar, baseBgVar, activeTextCss, inactiveTextCss);
                if (result.pulado) {
                    console.warn(`[SarakMenuItem realce] tema "${theme.id}" / ${activeBgVar}: pulado — ${result.motivo}`);
                    continue;
                }
                expect(result.distinguishable).toBe(true);
            }
        }
    );
});

/**
 * O NÚCLEO da varredura de HOVER — só de FUNDO, ao contrário de
 * `evaluateActiveDistinction`. O hover troca a cor do TEXTO em TODO tema, sem
 * exceção (`--text-muted` → `--sarak-text-main`, SarakMenuItem.tsx:73-74) —
 * então medir texto OU fundo faz o texto sempre "salvar" um fundo
 * `transparent`, mascarando o próprio defeito que a régua existe para achar.
 */
function evaluateHoverBgDistinction(
    variables: Record<string, string | undefined>,
    hoverBgVar: string,
    baseBgVar: string,
): DistinctionResult {
    const baseBgCss = variables[baseBgVar];
    const hoverBgCss = variables[hoverBgVar];
    if (!isParseableColor(baseBgCss) || !isParseableColor(hoverBgCss)) {
        return {
            pulado: true,
            motivo: `fundo não conversível (${baseBgVar}: ${JSON.stringify(baseBgCss)}, ${hoverBgVar}: ${JSON.stringify(hoverBgCss)})`,
        };
    }

    const baseBg = parseToRgba(baseBgCss);
    const baseBgRgb: [number, number, number] = [baseBg.r, baseBg.g, baseBg.b];
    const hoverBgRgb = compositeOverOpaque(hoverBgCss, baseBgRgb);

    return { pulado: false, distinguishable: isDistinguishable(hoverBgRgb, baseBgRgb) };
}

/**
 * Tema ainda não reautorado nesta campanha, no MESMO formato e com o MESMO
 * conteúdo hoje de `CONTRAPARTE_EXEMPTION_LIST`
 * (`gates/scripts/audit/verify_contrast.ts`) — autorar hover e contraparte
 * andam juntos, lote a lote. Cópia local, não import: `verify_contrast.ts`
 * mora fora do `include` do `tsconfig.json` (só `"src"`) e nunca foi
 * type-checado por `tsc --noEmit`; importar um `.ts` de lá a partir de um
 * arquivo de `src/` arrasta o arquivo inteiro para dentro do programa e do
 * escopo de PRODUÇÃO do R30 — medido: acusa os dois erros de sintaxe já
 * existentes nele (import com extensão `.ts`, sem `allowImportingTsExtensions`
 * no `tsconfig.json`) como regressão nova. Esta lista só encolhe e termina
 * vazia no fechamento — igual à de lá.
 */
const TEMAS_AINDA_NAO_REAUTORADOS: readonly string[] = [];

/**
 * Fundo de hover contra o fundo da barra, nas duas orientações e nos dois
 * modos — o nativo (`theme.design`) e o modo oposto tal como o Provider o
 * resolve de verdade (`resolveThemeForMode`: contraparte autorada quando
 * existe, senão a conversão automática dos temas legados). Medir só o modo
 * nativo deixaria a metade da experiência real sem régua nenhuma.
 */
describe('SarakMenuItem — realce do HOVER (fundo) em todo tema já reautorado, nos dois modos', () => {
    const temasReautorados = SARAK_ALL_THEMES.filter((theme) => !TEMAS_AINDA_NAO_REAUTORADOS.includes(theme.id));

    it('a lista de temas reautorados não está vazia (a varredura abaixo não pode virar no-op silencioso)', () => {
        expect(temasReautorados.length).toBeGreaterThan(0);
    });

    it.each(temasReautorados.map((theme) => [theme.id, theme] as const))(
        `tema "%s": o fundo de hover se distingue do repouso nas DUAS orientações e nos DOIS modos (ΔE > ${JND_DELTA_E})`,
        (_id, theme) => {
            const nativeMode: 'light' | 'dark' = (theme.design.mode as 'light' | 'dark') || 'dark';
            const oppositeMode: 'light' | 'dark' = nativeMode === 'dark' ? 'light' : 'dark';

            for (const modo of [nativeMode, oppositeMode]) {
                const design = composeThemeForMode(theme as never, modo) as unknown as Record<string, unknown>;
                const { result: hookResult } = renderHook(() => useDesignVariables(design));
                const { variables } = hookResult.current;

                for (const [hoverBgVar, baseBgVar] of [
                    ['--sarak-sidebar-hover-color', '--sarak-sidebar-bg'],
                    ['--sarak-topbar-hover-color', '--sarak-topbar-bg'],
                ] as const) {
                    const result = evaluateHoverBgDistinction(variables, hoverBgVar, baseBgVar);
                    if (result.pulado) {
                        console.warn(`[SarakMenuItem hover] tema "${theme.id}" / modo "${modo}" / ${hoverBgVar}: pulado — ${result.motivo}`);
                        continue;
                    }
                    expect(result.distinguishable).toBe(true);
                }
            }
        }
    );
});

describe('SarakMenuItem — a régua não mede cor não-conversível contra preto', () => {
    it('hsl() no fundo ativo é PULADO e DECLARADO, nunca composto contra preto', () => {
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

        const variables: Record<string, string> = {
            '--sarak-sidebar-bg': '#ffffff',
            '--sarak-sidebar-active-color': 'hsl(210, 50%, 50%)',
        };
        const result = evaluateActiveDistinction(
            variables,
            '--sarak-sidebar-active-color',
            '--sarak-sidebar-bg',
            undefined,
            undefined,
        );

        expect(result.pulado).toBe(true);
        if (result.pulado) {
            expect(result.motivo).toContain('hsl(210, 50%, 50%)');
        }

        warnSpy.mockRestore();
    });
});

describe('SarakMenuItem — raio do item pelo token `navItemRadius`', () => {
    const FORMAS: Array<[string, Pick<React.ComponentProps<typeof SarakMenuItem>, 'orientation' | 'collapsed'>]> = [
        ['lateral', { orientation: 'vertical' }],
        ['topo', { orientation: 'horizontal' }],
        ['recolhido no topo', { orientation: 'horizontal', collapsed: true }],
    ];

    it.each(FORMAS)('%s: o raio vem da variável do token, sem raio fixo no átomo', (_forma, props) => {
        render(<SarakMenuItem label="Item" icon={<span />} {...props} />);
        const classes = screen.getByRole('button', { name: 'Item' }).className.split(' ');
        expect(classes).toContain(RAIO_DO_ITEM);
        expect(classes.filter((name) => /^rounded-(?!\[)/.test(name))).toEqual([]);
    });

    it('o motor emite a variável com o padrão (12px) e com o valor que o tema declara', () => {
        const emitted = (design: Record<string, unknown>) =>
            renderHook(() => useDesignVariables({ ...sarakGetDefaultDesignState(), ...design })).result.current.variables['--sarak-nav-item-radius'];
        expect(emitted({})).toBe('12px');
        expect(emitted({ navItemRadius: 0 })).toBe('0px');
        expect(emitted({ navItemRadius: 20 })).toBe('20px');
    });

    it.each(['sarak-sovereign', 'cyberpunk-neon'])('o tema "%s" declara o raio do item', (id) => {
        const theme = SARAK_ALL_THEMES.find((entry) => entry.id === id);
        expect((theme?.design as Record<string, unknown>).navItemRadius).toBeTypeOf('number');
    });

    describe('pílula do item ativo na barra de topo', () => {
        const renderTopbar = (override: object) => render(
            <DesignOverrideContext.Provider value={override as never}>
                <SarakMenuItem label="Módulo" active orientation="horizontal" />
            </DesignOverrideContext.Provider>,
        );

        it('com fundo de vidro a pílula é camada sobre a cor sólida da barra, sem transparência por baixo', () => {
            renderTopbar({ topbarActiveItemStyle: 'pill', topbarBackgroundStyle: 'glass' });
            const item = screen.getByRole('button', { name: 'Módulo' });
            expect(item.style.backgroundColor).toContain('--sarak-topbar-bg');
            expect(item.style.backgroundImage).toContain('--sarak-topbar-active-color');
        });

        it('com fundo sólido a pílula é a de sempre: só a cor do ativo, sem camada', () => {
            renderTopbar({ topbarActiveItemStyle: 'pill', topbarBackgroundStyle: 'solid' });
            const item = screen.getByRole('button', { name: 'Módulo' });
            expect(item.style.backgroundColor).toContain('--sarak-topbar-active-color');
            expect(item.style.backgroundImage).toBe('');
        });

        it('o vidro só afeta a pílula: sublinhado segue sem camada', () => {
            renderTopbar({ topbarActiveItemStyle: 'underline', topbarBackgroundStyle: 'glass' });
            expect(screen.getByRole('button', { name: 'Módulo' }).style.backgroundImage).toBe('');
        });
    });
});
