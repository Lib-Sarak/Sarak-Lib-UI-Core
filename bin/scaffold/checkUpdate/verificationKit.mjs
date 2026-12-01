/**
 * O kit de verificação de uso está ligado neste importador? (`check` e `update` dizem; nunca falham por isso.)
 *
 * Três sinais, e basta um (sinais da spec do kit, §2.5):
 *  - um arquivo `eslint.config.{js,mjs,cjs,ts,mts,cts}` que cita o subpath `@sarak/lib-ui-core/eslint`;
 *  - um `sarak-verify.json` (a configuração da porta de comando);
 *  - um script do `package.json` que chama `sarak-ui verify` (ou `sarak-ui.mjs verify`).
 * A busca vai do pacote que declara a lib até a raiz do workspace (o diretório do lockfile), inclusive: num
 * monorepo o lint mora na raiz e quem declara a lib é um pacote abaixo dela.
 *
 * O QUE ELA NÃO VÊ (declarado, não consertado): configuração de ESLint legada (`.eslintrc*`); a configuração de
 * um pacote IRMÃO ou filho que não está no caminho entre o pacote e a raiz; configuração compartilhada que só
 * importa o plugin por dentro de outro pacote (o texto do arquivo não cita o subpath); `verify` chamado só pela CI
 * (fora do `package.json`). Nesses casos o aviso aparece com o kit de fato ligado: a linha diz que não achou, não
 * que não existe, e aponta para o guia.
 */
import fs from 'node:fs';
import path from 'node:path';
import { ancestorDirs } from '../packageManager.mjs';

const PLUGIN_SUBPATH = '@sarak/lib-ui-core/eslint';
const ESLINT_CONFIGS = ['js', 'mjs', 'cjs', 'ts', 'mts', 'cts'].map((extension) => `eslint.config.${extension}`);
const VERIFY_CONFIG = 'sarak-verify.json';
const VERIFY_SCRIPT = /\bsarak-ui(?:\.mjs)?\s+verify\b/;
const GUIDE_SECTION = 'sarak-ui/GUIA-FRONTEND.md §3.15';

const readText = (file) => {
    try {
        return fs.readFileSync(file, 'utf8');
    } catch {
        return null;
    }
};

const eslintConfigVia = (dir) =>
    ESLINT_CONFIGS.find((name) => readText(path.join(dir, name))?.includes(PLUGIN_SUBPATH)) ?? null;

const verifyScriptVia = (dir) => {
    const text = readText(path.join(dir, 'package.json'));
    if (text === null) return null;
    try {
        const scripts = JSON.parse(text.replace(/^﻿/, '')).scripts ?? {};
        return Object.values(scripts).some((command) => typeof command === 'string' && VERIFY_SCRIPT.test(command))
            ? 'script do package.json'
            : null;
    } catch {
        return null;
    }
};

const viaOf = (dir) => {
    const config = eslintConfigVia(dir);
    if (config) return config;
    if (fs.existsSync(path.join(dir, VERIFY_CONFIG))) return VERIFY_CONFIG;
    return verifyScriptVia(dir);
};

/** @returns {{ enabled: boolean, via: string | null }} */
export const inspectVerificationKit = ({ packageDir, workspaceRoot = null }) => {
    for (const dir of ancestorDirs(packageDir, { stopAt: workspaceRoot ?? packageDir })) {
        const via = viaOf(dir);
        if (via) return { enabled: true, via };
    }
    return { enabled: false, via: null };
};

/** A linha do `check`/`update`: rótulo próprio, para não se misturar ao resultado da comparação de versão. */
export const verificationKitLine = ({ enabled, via }) =>
    enabled
        ? `[sarak:check:kit] Kit de verificação de uso ligado (${via}).`
        : '[sarak:check:kit] Aviso: não achei o kit de verificação de uso ligado neste projeto (plugin de ESLint, ' +
          `sarak-verify.json ou script "sarak-ui verify"). Ligue-o: ${GUIDE_SECTION}.`;
