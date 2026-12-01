// @vitest-environment node
//
// O aviso "o kit de verificação está desligado" do `check` e do `update`: o detector, a linha, e o contrato de que
// ele NUNCA muda o código de saída nem fala no modo --notify.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { inspectVerificationKit, verificationKitLine } from '../verificationKit.mjs';
import { runCheckUpdate } from '../runCheckUpdate.mjs';
import { formatNotice } from '../formatNotice.mjs';
import { runUpdate } from '../../runUpdate.mjs';

let root;
const COMMIT = '599341cc9aefad8e55a0c18c97ccc45fc81b945f';
const PLUGIN_CONFIG = "import sarak from '@sarak/lib-ui-core/eslint';\nexport default [{ plugins: { sarak } }];\n";

const write = (relative, text) => {
    const file = path.join(root, relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
};

/** Monorepo: o pacote que declara a lib está em `packages/ui-kit` e o lockfile (a raiz do workspace) um nível acima do pacote. */
const monorepo = () => {
    write('package.json', JSON.stringify({ name: 'raiz', scripts: {} }));
    write('packages/ui-kit/package.json', JSON.stringify({ name: 'ui-kit', dependencies: { '@sarak/lib-ui-core': 'github:Lib-Sarak/Sarak-Lib-UI-Core' } }));
    write(
        'package-lock.json',
        JSON.stringify({ packages: { 'node_modules/@sarak/lib-ui-core': { resolved: `git+ssh://git@github.com/Lib-Sarak/Sarak-Lib-UI-Core.git#${COMMIT}` } } }),
    );
    return path.join(root, 'packages/ui-kit');
};

beforeEach(() => {
    root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'sarak-kit-')));
});
afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
});

describe('inspectVerificationKit', () => {
    it('desligado: nenhum dos três sinais', () => {
        const packageDir = monorepo();
        expect(inspectVerificationKit({ packageDir, workspaceRoot: root })).toEqual({ enabled: false, via: null });
    });
    it('liga pelo ESLint da RAIZ do workspace, acima do pacote que declara a lib', () => {
        const packageDir = monorepo();
        write('eslint.config.mjs', PLUGIN_CONFIG);
        expect(inspectVerificationKit({ packageDir, workspaceRoot: root })).toEqual({ enabled: true, via: 'eslint.config.mjs' });
    });
    it('ESLint que não cita o subpath do plugin não conta', () => {
        const packageDir = monorepo();
        write('eslint.config.mjs', "import js from '@eslint/js';\nexport default [js.configs.recommended];\n");
        expect(inspectVerificationKit({ packageDir, workspaceRoot: root }).enabled).toBe(false);
    });
    it('liga pelo sarak-verify.json e pelo script "sarak-ui verify"', () => {
        const packageDir = monorepo();
        write('packages/ui-kit/sarak-verify.json', '{ "rules": {} }');
        expect(inspectVerificationKit({ packageDir, workspaceRoot: root })).toEqual({ enabled: true, via: 'sarak-verify.json' });
        fs.rmSync(path.join(packageDir, 'sarak-verify.json'));
        write('package.json', JSON.stringify({ scripts: { 'lint:ui': 'node node_modules/@sarak/lib-ui-core/bin/sarak-ui.mjs verify --rule known-css-var' } }));
        expect(inspectVerificationKit({ packageDir, workspaceRoot: root })).toEqual({ enabled: true, via: 'script do package.json' });
    });
    it('não sobe além da raiz do workspace', () => {
        const packageDir = monorepo();
        const workspace = path.join(root, 'packages');
        write('eslint.config.mjs', PLUGIN_CONFIG);
        expect(inspectVerificationKit({ packageDir, workspaceRoot: workspace }).enabled).toBe(false);
    });
});

describe('verificationKitLine', () => {
    it('desligado, aponta para o guia §3.15; ligado, diz por onde achou', () => {
        expect(verificationKitLine({ enabled: false, via: null })).toContain('GUIA-FRONTEND.md §3.15');
        expect(verificationKitLine({ enabled: true, via: 'eslint.config.mjs' })).toContain('eslint.config.mjs');
    });
});

describe('check e update: a linha do kit é aviso, não resultado da versão', () => {
    const remote = () => COMMIT;

    it('check com o kit desligado traz a linha e o resultado da versão fica como estava', () => {
        const packageDir = monorepo();
        const result = runCheckUpdate({ rootDir: packageDir, execGitLsRemote: remote });
        expect(result.verificationKit.enabled).toBe(false);
        expect(result.message).toContain('[sarak:check:kit]');
        expect(result.message).toContain('§3.15');
        // O código de saída do CLI sai de `!ok || upToDate === false`: a linha do kit não entra em nenhum dos dois.
        expect({ ok: result.ok, upToDate: result.upToDate }).toEqual({ ok: true, upToDate: true });
    });
    it('o mesmo resultado, com o kit ligado, só troca a linha — o resultado é igual', () => {
        const packageDir = monorepo();
        const desligado = runCheckUpdate({ rootDir: packageDir, execGitLsRemote: remote });
        write('eslint.config.mjs', PLUGIN_CONFIG);
        const ligado = runCheckUpdate({ rootDir: packageDir, execGitLsRemote: remote });
        expect(ligado.verificationKit.enabled).toBe(true);
        expect(ligado.message).toContain('Kit de verificação de uso ligado');
        expect({ ok: ligado.ok, upToDate: ligado.upToDate }).toEqual({ ok: desligado.ok, upToDate: desligado.upToDate });
    });
    it('--notify fica em silêncio quando está em dia, mesmo com o kit desligado', () => {
        const packageDir = monorepo();
        const result = runCheckUpdate({ rootDir: packageDir, execGitLsRemote: remote });
        expect(result.verificationKit.enabled).toBe(false);
        expect(formatNotice(result)).toBeNull();
    });
    it('update com o kit desligado fecha com a linha e sai com 0', async () => {
        const cwd = path.join(root, 'consumer');
        write('consumer/package.json', JSON.stringify({ name: 'c', dependencies: { '@sarak/lib-ui-core': 'github:Lib-Sarak/Sarak-Lib-UI-Core#semver:^1.0.0' } }));
        write('consumer/package-lock.json', JSON.stringify({ lockfileVersion: 3 }));
        write('consumer/node_modules/@sarak/lib-ui-core/package.json', JSON.stringify({ name: '@sarak/lib-ui-core', version: '1.0.0' }));
        write('pkgroot/docs/migracoes.md', '# Migrações\n');
        write('pkgroot/sarak-ui/VERSION', 'kitHash=abc\n');
        const tags = ['v1.0.0', 'v1.2.0'].map((tag) => `${'a'.repeat(40)}\trefs/tags/${tag}`).join('\n');
        const result = await runUpdate({ cwd, packageRoot: path.join(root, 'pkgroot'), execGitLsRemoteTags: () => tags, execCommand: () => {} });
        expect(result.exitCode).toBe(0);
        expect(result.output).toContain('[sarak:check:kit] Aviso');
    });
});
