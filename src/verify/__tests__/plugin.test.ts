// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';
import plugin, { rules } from '../plugin';
import { RULE_CATALOG } from '../ruleCatalog';
import { loadVerificationData } from '../data';
import { DEFAULT_THEME_KEY, PALETTE_KEY, THEME_OPTIONS_KEY } from '../rules/names';

const run = (rule: string, code: string, options: unknown = {}, filename = 'src/pages/List.tsx') => {
    const linter = new Linter({ configType: 'flat', cwd: '/proj' });
    return linter.verify(
        code,
        [{
            files: ['**/*.tsx', '**/*.ts'],
            plugins: { sarak: plugin as never },
            languageOptions: { ecmaVersion: 'latest', sourceType: 'module', parserOptions: { ecmaFeatures: { jsx: true } } },
            rules: { [`sarak/${rule}`]: ['error', options] },
        }],
        { filename: `/proj/${filename}` },
    );
};

const reproves = (rule: string, code: string, options?: unknown, filename?: string) => {
    const messages = run(rule, code, options, filename);
    expect(messages.length, JSON.stringify(messages)).toBeGreaterThan(0);
    return messages;
};
const passes = (rule: string, code: string, options?: unknown, filename?: string) =>
    expect(run(rule, code, options, filename)).toEqual([]);

describe('catálogo de regras', () => {
    it('toda regra do plugin está no catálogo e a regra de porta só-comando não está no plugin', () => {
        for (const id of Object.keys(rules)) expect(RULE_CATALOG[id].port).not.toBe('comando');
        for (const [id, info] of Object.entries(RULE_CATALOG)) {
            expect(Boolean(rules[id]), id).toBe(info.port !== 'comando');
        }
    });
    it('as chaves que as regras procuram existem no catálogo gerado', () => {
        const { catalog } = loadVerificationData();
        expect(catalog.designTokens.ids.map((token) => token.id)).toContain(PALETTE_KEY);
        expect(catalog.components.SarakUIProvider.props?.map((prop) => prop.name)).toContain('activeThemeId');
        // `defaultTheme` mora nas opções do Provider, que o catálogo não detalha: a fonte é o tipo.
        expect(fs.readFileSync(path.join(process.cwd(), 'src/core/Provider/types.ts'), 'utf-8')).toContain(`${DEFAULT_THEME_KEY}?:`);
        expect(THEME_OPTIONS_KEY).toBe('theme');
        expect(catalog.barrelExports).toContain('sarakRegisterIcons');
    });
    it('o recommended tem ao menos uma regra de reuso (a que barra biblioteca já embrulhada pela lib)', () => {
        const { rules: recommended } = plugin.configs.recommended as { rules: Record<string, string> };
        expect(recommended['sarak/no-direct-wrapped-lib']).toBe('error');
        expect(RULE_CATALOG['no-direct-wrapped-lib'].severity).toBe('error');
    });
    it('o recommended só liga regra do plugin que não pede opção, em erro', () => {
        const { rules: recommended } = plugin.configs.recommended as { rules: Record<string, string> };
        const ids = Object.keys(recommended).map((key) => key.replace('sarak/', ''));
        expect(ids.sort()).toEqual([
            'known-css-var',
            'known-icon-name',
            'no-deep-import',
            'no-direct-wrapped-lib',
            'no-internal-class-selector',
            'valid-spacing-value',
        ]);
        for (const id of ids) expect(rules[id], id).toBeDefined();
        expect(new Set(Object.values(recommended))).toEqual(new Set(['error']));
    });
});

describe('single-entrypoint', () => {
    const allow = { allow: ['packages/ui-kit/src/**'] };
    it('reprova import fora da porta', () => {
        const [message] = reproves('single-entrypoint', "import { SarakButton } from '@sarak/lib-ui-core';", allow, 'modules/a/List.tsx');
        expect(message.line).toBe(1);
        expect(message.message).toContain('SarakButton');
    });
    it('passa a cópia do kit (sarak-ui/), mas não o teste: o teste também passa pela porta única', () => {
        const code = "import { SarakButton } from '@sarak/lib-ui-core';";
        passes('single-entrypoint', code, allow, 'packages/ui-kit/sarak-ui/templates/tela-lista.tsx');
        reproves('single-entrypoint', code, allow, 'modules/a/tests/themes.test.ts');
    });
    it('passa na porta, em outro pacote e sem a opção', () => {
        passes('single-entrypoint', "import { SarakButton } from '@sarak/lib-ui-core';", allow, 'packages/ui-kit/src/index.ts');
        passes('single-entrypoint', "import { SarakButton } from '@erp/ui-kit';", allow, 'modules/a/List.tsx');
        passes('single-entrypoint', "import { SarakButton } from '@sarak/lib-ui-core';");
    });
});

describe('no-deep-import', () => {
    it('reprova caminho fora do exports', () => {
        reproves('no-deep-import', "import X from '@sarak/lib-ui-core/dist/components/atomic/Buttons/SarakButton';");
    });
    it('passa raiz e subpaths publicados', () => {
        passes('no-deep-import', "import { A } from '@sarak/lib-ui-core'; import '@sarak/lib-ui-core/sarak.css'; import * as t from '@sarak/lib-ui-core/testing'; import e from '@sarak/lib-ui-core/eslint';");
    });
});

describe('known-css-var', () => {
    it('reprova os cinco nomes reais do ERP e sugere parecidos', () => {
        for (const name of ['border-radius-md', 'border-radius-lg', 'layout-gap-xs', 'card-padding-lg', 'card-border']) {
            const [message] = reproves('known-css-var', `const s = { padding: 'var(--sarak-${name}, 8px)' };`);
            expect(message.message).toContain(`--sarak-${name}`);
        }
    });
    it('passa nome público, variável declarada no arquivo e ignorada', () => {
        passes('known-css-var', "const s = { padding: 'var(--sarak-card-radius, 8px)' };");
        passes('known-css-var', "const s = { '--sarak-meu': 1, padding: 'var(--sarak-meu, 8px)' };");
        passes('known-css-var', "const s = 'var(--sarak-x-y)';", { ignore: ['--sarak-x-y'] });
    });
    it('reprovar tira o teste do chão: sem o nome no catálogo, o público passaria a falhar', () => {
        expect(loadVerificationData().cssVars.has('--sarak-card-radius')).toBe(true);
    });
});

describe('prefer-sarak-component', () => {
    it('reprova h2, fieldset e section com título', () => {
        reproves('prefer-sarak-component', 'const a = <h2 className="t">Pedidos</h2>;');
        reproves('prefer-sarak-component', 'const a = <fieldset>x</fieldset>;');
        const [message] = reproves('prefer-sarak-component', 'const a = <section><h2>Itens</h2></section>;');
        expect(message.message).toContain('SarakSection');
    });
    it('passa componente, section sem título e arquivo permitido', () => {
        passes('prefer-sarak-component', 'const a = <SarakSection title="x" />;');
        passes('prefer-sarak-component', 'const a = <section hidden={x}><div>a</div></section>;');
        passes('prefer-sarak-component', 'const a = <h2>x</h2>;', { allow: ['src/pages/**'] });
    });
    it('passa dublê de teste, arquivo de teste e a cópia do kit sem `allow`', () => {
        const code = 'const a = <table><tr><td>x</td></tr></table>;';
        reproves('prefer-sarak-component', code, {}, 'src/pages/List.tsx');
        const outside = [
            'packages/ui-kit/testing/index.tsx',
            'src/pages/List.test.tsx',
            'src/pages/List.spec.tsx',
            'src/__tests__/List.tsx',
            'packages/ui-kit/sarak-ui/templates/tela-lista.tsx',
        ];
        for (const file of outside) passes('prefer-sarak-component', code, {}, file);
    });
    it('nav só reprova com link dentro', () => {
        reproves('prefer-sarak-component', 'const a = <nav><a href="/x">x</a></nav>;');
        passes('prefer-sarak-component', 'const a = <nav><button>x</button></nav>;');
    });
});

describe('no-reimplemented-piece', () => {
    it('reprova nome igual (S1) e apelido (S2)', () => {
        reproves('no-reimplemented-piece', 'export function errorMessage(c) { return String(c); }', {}, 'packages/ui-kit/src/x.ts');
        reproves('no-reimplemented-piece', 'export const isValidBrazilianCnpj = (v) => true;');
        const [message] = reproves('no-reimplemented-piece', 'export function LinkPagination() { return null; }');
        expect(message.message).toContain('SarakPagination');
    });
    it('passa o dublê de teste, o arquivo de teste e a cópia do kit sem `allow`', () => {
        const code = 'export const SarakDataTable = () => null; export function errorMessage(c) { return String(c); }';
        reproves('no-reimplemented-piece', code, {}, 'packages/ui-kit/src/x.tsx');
        const outside = [
            'packages/ui-kit/testing/index.tsx',
            'src/mocks/table.tsx',
            'src/Table.mock.tsx',
            'src/x.test.tsx',
            'tests/web/helpers.ts',
            'packages/ui-kit/sarak-ui/templates/ui-kit/index.ts',
        ];
        for (const file of outside) passes('no-reimplemented-piece', code, {}, file);
    });
    it('passa variável local, nome sem par e re-export', () => {
        passes('no-reimplemented-piece', 'const errorMessage = sarakErrorMessage(e); export const x = errorMessage;');
        passes('no-reimplemented-piece', 'export function formatarTudoDeOutroJeito() {}', {}, 'src/zz.ts');
        passes('no-reimplemented-piece', "export { SarakButton } from '@sarak/lib-ui-core';", {}, 'src/zz.ts');
    });
    it('acusa pelo nome do arquivo quando nenhum export acusou', () => {
        reproves('no-reimplemented-piece', 'export default 1;', {}, 'src/errorMessage.ts');
    });
    it('passa o embrulho: quem importa a peça da lib e a usa não a reescreve', () => {
        const wrapper = "import { sarakFormatDate } from '@sarak/lib-ui-core';\nexport function formatDate(civil, locale) { return sarakFormatDate(civil, locale); }";
        passes('no-reimplemented-piece', wrapper, {}, 'packages/ui-kit/src/formatters.ts');
        passes('no-reimplemented-piece', wrapper, {}, 'packages/ui-kit/src/formatDate.ts');
        reproves('no-reimplemented-piece', "import { SarakButton } from '@sarak/lib-ui-core';\nexport function formatDate(d) { return String(d); }", {}, 'src/x.ts');
    });
    it('passa o embrulho feito pela porta única do projeto (a peça vem de outro pacote que a reexporta)', () => {
        const code = "import { SarakPagination } from '@sarak/ui-kit';\nexport function Pagination(props) { return <SarakPagination {...props} />; }";
        passes('no-reimplemented-piece', code, {}, 'modules/access/web/src/components/Pagination.tsx');
    });
    it('não confunde constante de outra caixa (`SESSION`) nem arquivo com export próprio (`pagination.ts`)', () => {
        passes('no-reimplemented-piece', 'export const SESSION = { token: 1 };', {}, 'tests/screen-helpers.tsx');
        passes('no-reimplemented-piece', 'export function withPage(path, page) { return path; }', {}, 'src/api-client/pagination.ts');
    });
    it('não acusa export de tipo com o nome de peça pública (o parser de TS só existe no importador)', () => {
        const reports: unknown[] = [];
        const context = { filename: '/proj/src/types.ts', cwd: '/proj', options: [], report: (item: unknown) => reports.push(item), sourceCode: { text: '' } };
        const visitor = rules['no-reimplemented-piece'].create(context as never) as Record<string, (node: unknown) => void>;
        const loc = { start: { line: 1, column: 0 } };
        const typed = (declaration: { type: string; id: { name: string } }) => visitor.ExportNamedDeclaration({ type: 'ExportNamedDeclaration', declaration, specifiers: [], loc });
        typed({ type: 'TSTypeAliasDeclaration', id: { name: 'DocumentKind' } });
        typed({ type: 'TSInterfaceDeclaration', id: { name: 'NavigationItem' } });
        visitor.ExportNamedDeclaration({ type: 'ExportNamedDeclaration', exportKind: 'type', specifiers: [{ exported: { name: 'Alert' } }], loc });
        visitor.ExportNamedDeclaration({ type: 'ExportNamedDeclaration', specifiers: [{ exported: { name: 'Alert' }, exportKind: 'type' }], loc });
        visitor['Program:exit'](undefined);
        expect(reports).toEqual([]);
        typed({ type: 'FunctionDeclaration', id: { name: 'errorMessage' } });
        visitor['Program:exit'](undefined);
        expect(reports).toHaveLength(1);
    });
});

describe('no-reimplemented-piece com `pieces` (as peças da porta única do projeto)', () => {
    const pieces = { pieces: ['formatMoney', 'DeclaredForm', 'useConfirm'] };
    const screen = 'modules/a/web/src/money.ts';
    it('acusa o módulo que exporta a peça do projeto e diz que ela vem da porta única', () => {
        const [message] = reproves('no-reimplemented-piece', 'export function formatMoney(v) { return String(v); }', pieces, screen);
        expect(message.message).toContain('formatMoney');
        expect(message.message).toContain('porta única do projeto');
        reproves('no-reimplemented-piece', 'export const useConfirm = () => null;', pieces, screen);
        reproves('no-reimplemented-piece', 'const DeclaredForm = () => null; export { DeclaredForm };', pieces, screen);
    });
    it('acusa o arquivo com o nome da peça quando nenhum export acusou', () => {
        const [message] = reproves('no-reimplemented-piece', 'export default 1;', pieces, 'modules/a/web/src/formatMoney.ts');
        expect(message.message).toContain('formatMoney.ts');
    });
    it('acusa o arquivo com o nome da peça mesmo exportando outro valor', () => {
        const [message] = reproves('no-reimplemented-piece', 'export const formatMoneyBr = (v) => String(v);', pieces, 'modules/a/web/src/formatMoney.ts');
        expect(message.message).toContain('formatMoney.ts');
    });
    it('acusa `export default function|class` com o nome da peça', () => {
        const code = 'export default function formatMoney(v) { return String(v); }';
        const [message] = reproves('no-reimplemented-piece', code, pieces, 'modules/a/web/src/Money.ts');
        expect(message.message).toContain('porta única do projeto');
        reproves('no-reimplemented-piece', 'export default class DeclaredForm {}', pieces, 'modules/a/web/src/Form.ts');
    });
    it('a peça da lib com o mesmo padrão segue sem acusar (o nome dela é heurística)', () => {
        passes('no-reimplemented-piece', 'export const withPage = (v) => v;', {}, 'modules/a/web/src/pagination.ts');
        passes('no-reimplemented-piece', 'export default function Pagination() { return null; }', {}, 'modules/a/web/src/Money.ts');
    });
    it('não acusa quem importa ou reexporta a peça', () => {
        passes('no-reimplemented-piece', "export { formatMoney } from '@erp/ui-kit';", pieces, screen);
        passes('no-reimplemented-piece', "import { formatMoney } from '@erp/ui-kit';\nexport const other = formatMoney;", pieces, 'modules/a/web/src/formatMoney.ts');
        passes('no-reimplemented-piece', "import { formatMoney } from '@erp/ui-kit';\nexport { formatMoney };", pieces, screen);
        const wrapper = "import { useConfirm } from '@erp/ui-kit';\nexport const useAsk = () => useConfirm();";
        passes('no-reimplemented-piece', wrapper, pieces, 'modules/a/web/src/useConfirm.ts');
    });
    it('sem a opção a peça do projeto passa; nome fora da lista passa; allow libera a porta única', () => {
        passes('no-reimplemented-piece', 'export function formatMoney(v) { return String(v); }', {}, screen);
        passes('no-reimplemented-piece', 'export function formatTudo(v) { return String(v); }', pieces, screen);
        const own = { ...pieces, allow: ['packages/ui-kit/src/**'] };
        passes('no-reimplemented-piece', 'export function formatMoney(v) { return String(v); }', own, 'packages/ui-kit/src/formatters.ts');
    });
    it('o esquema recusa opção que não existe', () => {
        expect(() => run('no-reimplemented-piece', 'export const x = 1;', { peças: [] })).toThrow(/additional properties/);
    });
});

describe('no-literal-color-font', () => {
    it('reprova cor e fonte literais', () => {
        reproves('no-literal-color-font', "const a = <div style={{ background: '#fff' }} />;");
        reproves('no-literal-color-font', "const a = <div style={{ fontFamily: \"'Inter', sans-serif\" }} />;");
    });
    it('segue lendo as demais chaves quando o style tem espalhamento, sem quebrar', () => {
        const messages = reproves('no-literal-color-font', "const a = <div style={{ ...base, background: '#fff' }} />;");
        expect(messages).toHaveLength(1);
        passes('no-literal-color-font', "const a = <div style={{ ...base, color: 'var(--sarak-primary-color, #19e3f0)' }} />;");
    });
    it('passa var com reserva, palavras-chave e glob permitido', () => {
        passes('no-literal-color-font', "const a = <div style={{ color: 'var(--sarak-primary-color, #19e3f0)', background: 'transparent', borderColor: 'currentColor' }} />;");
        passes('no-literal-color-font', "const a = <div style={{ background: '#fff' }} />;", { allow: ['src/pages/**'] });
    });
});

describe('no-direct-wrapped-lib', () => {
    it('reprova echarts-for-react e aponta o componente', () => {
        const [message] = reproves('no-direct-wrapped-lib', "import ReactECharts from 'echarts-for-react';");
        expect(message.message).toContain('SarakChartEngine');
    });
    it('passa componente e peer comum', () => {
        passes('no-direct-wrapped-lib', "import { SarakChartEngine } from '@sarak/lib-ui-core'; import clsx from 'clsx';");
    });
    it('passa teste, dublê e a cópia do kit sem `allow`', () => {
        const code = "import ReactECharts from 'echarts-for-react';";
        reproves('no-direct-wrapped-lib', code, {}, 'src/pages/Chart.tsx');
        const outside = ['src/pages/Chart.test.tsx', 'packages/ui-kit/testing/index.tsx', 'packages/ui-kit/sarak-ui/templates/x.tsx'];
        for (const file of outside) passes('no-direct-wrapped-lib', code, {}, file);
    });
});

describe('no-internal-class-selector', () => {
    it('reprova classe interna em seletor', () => {
        reproves('no-internal-class-selector', "page.locator('.sarak-card');");
        reproves('no-internal-class-selector', "document.querySelector('[class*=\"sarak\"]');");
    });
    it('passa alvos estáveis', () => {
        passes('no-internal-class-selector', "page.locator('[data-sarak-content]'); page.getByTestId('sarak-panel-apply'); el.querySelector('[data-theme-id=\"x\"]');");
    });
});

describe('valid-spacing-value', () => {
    it('reprova gap="md" e sugere o token', () => {
        const [message] = reproves('valid-spacing-value', 'const a = <SarakFlex gap="md" />;');
        expect(message.message).toContain('spacing-md');
    });
    it('passa token, comprimento, var e variável', () => {
        passes('valid-spacing-value', 'const a = <><SarakFlex gap="spacing-md" /><SarakFlex gap="16px" /><SarakFlex gap="var(--sarak-layout-gap-md, 16px)" /><SarakFlex gap={gap} /></>;');
    });
});

describe('known-icon-name', () => {
    it('reprova nome inexistente em SarakIcon e em navItems', () => {
        reproves('known-icon-name', 'const a = <SarakIcon name="Rocketship" />;');
        reproves('known-icon-name', "const a = <SarakAppChrome navItems={[{ id: 'a', label: 'A', icon: 'Dashbord' }]} />;");
    });
    it('passa nome do catálogo, variável e nome liberado', () => {
        passes('known-icon-name', 'const a = <SarakIcon name="Home" />;');
        passes('known-icon-name', 'const a = <SarakIcon name={nome} />;');
        passes('known-icon-name', 'const a = <SarakIcon name="MeuIcone" />;', { allow: ['MeuIcone'] });
    });
});

describe('known-theme-id', () => {
    it('reprova tema e paleta desconhecidos', () => {
        reproves('known-theme-id', 'const a = <SarakUIProvider activeThemeId="synthwave-neon" />;');
        reproves('known-theme-id', "const o = { theme: { defaultTheme: 'nao-existe' } };");
        reproves('known-theme-id', "const d = { colorPalette: 'matrix' };");
    });
    it('passa embarcado, custom, variável e liberado', () => {
        passes('known-theme-id', 'const a = <SarakUIProvider activeThemeId="cyberpunk-neon" initialTheme={x} />;');
        passes('known-theme-id', "const d = { colorPalette: 'oceano' }; const e = { colorPalette: 'custom:triadic:#336699' };");
        passes('known-theme-id', 'const a = <SarakUIProvider activeThemeId="erp-corporativo" />;', { allow: ['erp-corporativo'] });
    });
});
