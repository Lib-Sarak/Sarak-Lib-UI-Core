import { elementRules } from './rules/elements';
import { importRules } from './rules/imports';
import { nameRules } from './rules/names';
import { styleRules } from './rules/styles';
import type { RuleModule } from './rules/kit';

/**
 * O plugin de ESLint do kit de verificação. Cada regra nasce DESLIGADA: o importador a liga pelo
 * nome, com a severidade que quiser. O `recommended` só recebe a regra que a medição nos importadores
 * reais aprovou (lista abaixo, com o motivo de cada ausência).
 */
export const rules: Record<string, RuleModule> = {
    ...importRules,
    ...styleRules,
    ...elementRules,
    ...nameRules,
};

const plugin = { rules, configs: {} as Record<string, unknown> };

/**
 * As regras sem falso positivo medido no ERP e nos dois logins, e que não pedem opção do importador. Ficam
 * de fora, cada uma pelo motivo medido: `prefer-sarak-component` acusa a peça do próprio importador que usa
 * `<nav>` com link para paginar (a heurística da aba de rota pega paginação) e pede `allow`; `no-literal-color-font` acusa o documento impresso e pede `allow`; `no-reimplemented-piece` é
 * heurística de nome e acusa `errorHandler` de servidor, que não é a peça de tela de mesmo nome;
 * `single-entrypoint` e `known-theme-id` exigem opção. Cópia do kit, arquivo de teste e dublê não são
 * acusados pelas regras de reuso, sem `allow`.
 */
const RECOMMENDED = [
    'no-deep-import',
    'known-css-var',
    'no-internal-class-selector',
    'valid-spacing-value',
    'known-icon-name',
    'no-direct-wrapped-lib',
] as const;

plugin.configs.recommended = {
    name: 'sarak/recommended',
    plugins: { sarak: plugin },
    rules: Object.fromEntries(RECOMMENDED.map((id) => [`sarak/${id}`, 'error'])),
};

export default plugin;
