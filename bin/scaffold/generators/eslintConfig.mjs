/**
 * `eslint.config.mjs` do starter: o kit de verificação de uso já nasce ligado (spec do kit, §2.5). Liga o
 * `sarak/recommended` do plugin `@sarak/lib-ui-core/eslint` sobre os `.ts`/`.tsx` do projeto. O parser de
 * TypeScript é dependência de desenvolvimento do starter (`@typescript-eslint/parser`): o plugin só lê árvore,
 * e o ESLint sozinho não entende `.tsx`. A regra que pede opção do importador (`single-entrypoint`,
 * `known-theme-id`, `no-reimplemented-piece` com `pieces`) o importador liga depois, pelo guia §3.15.
 */
const ESLINT_CONFIG_TEMPLATE = `import sarak from '@sarak/lib-ui-core/eslint';
import parser from '@typescript-eslint/parser';

export default [
    { ignores: ['**/node_modules/**', '**/dist/**'] },
    {
        files: ['**/*.{ts,tsx}'],
        languageOptions: {
            parser,
            ecmaVersion: 'latest',
            sourceType: 'module',
            parserOptions: { ecmaFeatures: { jsx: true } },
        },
        plugins: { sarak },
        rules: { ...sarak.configs.recommended.rules },
    },
];
`;

export function buildEslintConfig() {
    return ESLINT_CONFIG_TEMPLATE;
}
