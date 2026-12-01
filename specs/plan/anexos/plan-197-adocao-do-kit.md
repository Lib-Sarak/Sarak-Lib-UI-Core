# Anexo da plan-197 — pacote de adoção do kit de verificação por importador

Medido em 2026-12-01, só leitura nos três importadores (ESLint e parser do próprio importador; configuração e scripts em `C:\tmp\197`; sem gravar arquivo neles, sem `npm install`, sem ler `.env`). O plugin é o do `dist/` da lib: **antes** = o `dist/` do início da execução; **depois** = o `dist/` construído com esta plan. Este anexo cita os importadores por nome de propósito; nenhum texto publicado (guia, skill, starter, catálogo, nota de migração) o faz.

Os três importadores são: o hub (`Earendel/hub-iarendel`, lib `#v9.0.0-rc.1`), `Sarak-Lib-Login/login-completo` e `login-provedores` (lib `#v8.0.0`). **Nenhum usa o kit hoje** (sem `@sarak/lib-ui-core/eslint` no ESLint, sem `sarak-verify.json`, sem script `sarak-ui verify`): ninguém vê achado novo quando o `recommended` cresce até ligar o kit.

## 1. Medição antes — plugin, todas as regras do plugin ligadas, por importador

Regras do plugin: 11 (`single-entrypoint` com `allow: ['packages/ui-kit/src/**']`, as outras sem opção). As duas regras só-comando (`kit-in-sync`, `pinned-install`) e as `ambas` nos `.css`/`package.json` estão no §2.

| Regra | hub | login-completo | login-provedores | Falsos (antes) |
|---|---|---|---|---|
| `no-deep-import` | 0 | 0 | 0 | — |
| `known-css-var` (plugin, `.ts`/`.tsx`) | 0 | 0 | 0 | — |
| `no-internal-class-selector` | 5 | 0 | 0 | 0 (5 verdadeiros, `.sarak-card` em teste) |
| `valid-spacing-value` | 0 | 0 | 0 | — |
| `known-icon-name` | 0 | 0 | 0 | — |
| `no-direct-wrapped-lib` | 0 | 0 | 0 | 0 (nenhum importador importa `echarts`, `recharts`, `react-markdown`, `pdfjs-dist`, `reactflow`: conferido por busca de `import` e não só pela regra) |
| `prefer-sarak-component` | 3 | 6 | 7 | hub: 2 falsos (`<table>` do dublê `packages/ui-kit/testing/index.tsx:34`; `<nav>` com link da `LinkPagination.tsx:68`, paginação lida como aba de rota) e 1 candidato verdadeiro (`<fieldset>` em `DeclaredField.tsx:340`); logins: 0 falsos |
| `no-reimplemented-piece` | 19 | 3 | 3 | hub: 7 `errorHandler` de servidor (módulo `api/`, não é a peça de tela), 3 dublês (`testing/index.tsx:32,52,64`) = 10 falsos; 9 nomes iguais de peça (`isValidCpf`, `isValidCnpj`, `formatCurrency`, `DocumentFrame`, `errorMessage`, `LinkPagination`, `isValidBrazilianCnpj`) a confirmar. Logins: 3 `errorHandler` de servidor (3 falsos) |
| `known-theme-id` | 0 | 1 | 1 | `themes.test.ts:577`: `colorPalette: 'cyan-violet'` — id que a lib atual desconhece (`ciano-violeta`): verdadeiro |
| `single-entrypoint` (com `allow` da porta única) | 8 | 1 | 1 | hub: 8 falsos, todos na cópia do kit (`packages/ui-kit/sarak-ui/templates/**`); logins: `themes.test.ts:6` importa a lib direto, verdadeiro |
| `no-literal-color-font` (plugin, JSX `style`) | 0 | 0 | 0 | — |

Comparação com o gate do hub (`local-ui-equivalence`, rodado em leitura sobre `modules/*/web/src`): **0 achado do gate, 0 do kit** no mesmo código. O que o kit vê e o gate não: a própria porta única (`packages/ui-kit/src`, fora do escopo do gate) e os dublês. O que o gate vê e o kit não: nada nesta medição (as 16 equivalências da tabela `nativeElements` são as mesmas do `catalog.json › verification.nativeEquivalents`, com as mesmas condições). A lista `kitPieces` do gate (14 peças) só o `no-reimplemented-piece` com `pieces` cobre: ver §3.

## 2. Medição antes e depois — porta de comando (`sarak-ui verify`), todas as regras ligadas

| Regra | hub | login-completo | login-provedores | Observação |
|---|---|---|---|---|
| `known-css-var` | 6 | 0 | 0 | 6 verdadeiros (§5) |
| `no-literal-color-font` | 73 | 0 | 0 | 73 no CSS de documento impresso do hub (`modules/proposals/core/templates/**`, `modules/proposals/tests/fixtures/**`): pedem `allow` (o pacote do hub libera esses dois caminhos) |
| `no-internal-class-selector` (`.css`) | 0 | 0 | 0 | — |
| `pinned-install` | 0 | 0 | 0 | as três instalam por tag exata |
| `single-entrypoint` (`package.json`) | 0 | 0 | 0 | — |
| `kit-in-sync` | 0 | 0 | 0 | hub: a cópia (`packages/ui-kit/sarak-ui/VERSION`) bate com o pacote instalado |

## 3. Falso positivo: o que mudou e o que ficou de fora do `recommended`

- Teste, dublê e cópia do kit deixaram de ser acusados sem `allow` em `prefer-sarak-component`, `no-reimplemented-piece` e `no-direct-wrapped-lib`; a `single-entrypoint` deixou de acusar só a cópia do kit (o teste também passa pela porta única: o achado dos logins em `themes.test.ts` continua).
- `no-reimplemented-piece` ganhou `pieces`. Sobre a porta única do hub, sem `allow`, a regra acusa 13 arquivos (as 7 peças próprias que ela exporta, mais os 4 nomes de peça da lib e `isValidBrazilianCnpj`): por isso a configuração do hub a libera com `allow: ['packages/ui-kit/src/**']` — e por isso o escopo dela é `modules/*/web/src`.
- **Entrou no `recommended`:** `no-direct-wrapped-lib` (zero falso e zero ocorrência nos três importadores; não pede opção). A evidência é de ausência: ela não achou nada porque nenhum importador usa essas bibliotecas; o custo medido é zero.
- **Ficou de fora:** `prefer-sarak-component` (falso: a `<nav>` de paginação do hub; pede `allow`) e `no-reimplemented-piece` (falso: `errorHandler` de servidor em 7 módulos do hub e nos 3 do login). Os motivos medidos estão em `src/verify/plugin.ts` e no guia §3.15.

## 4. A configuração de cada importador

### 4.1 Hub (`Earendel/hub-iarendel`)

`eslint.config.mjs` (acrescentar ao existente, que usa `typescript-eslint`; o parser já está no escopo):

```js
import sarak from '@sarak/lib-ui-core/eslint';

const KIT_PIECES = [
  'DeclaredDetail', 'DeclaredForm', 'DocumentFrame', 'LinkPagination', 'Notice', 'StatusBadge', 'errorMessage',
  'followInApp', 'formatDate', 'formatMoney', 'formatPercent', 'useAppLink', 'useConfirm', 'useModulesNavigation',
];

// dentro do array exportado, depois dos blocos atuais:
{
  files: ['**/*.{ts,tsx}'],
  plugins: { sarak },
  rules: {
    ...sarak.configs.recommended.rules,
    'sarak/single-entrypoint': ['error', { allow: ['packages/ui-kit/src/**'] }],
  },
},
{
  files: ['modules/*/web/src/**/*.{ts,tsx}'],
  rules: {
    'sarak/prefer-sarak-component': 'error',
    'sarak/no-reimplemented-piece': ['error', { pieces: KIT_PIECES }],
  },
},
```

`sarak-verify.json` na raiz (porta de comando, para `.css` e `package.json`):

```json
{
  "rules": {
    "known-css-var": "error",
    "no-internal-class-selector": "error",
    "pinned-install": "error",
    "single-entrypoint": ["error", { "allow": ["packages/ui-kit/package.json"] }],
    "kit-in-sync": ["warn", { "copy": "packages/ui-kit/sarak-ui/VERSION", "installed": "packages/ui-kit/node_modules/@sarak/lib-ui-core/sarak-ui/VERSION" }],
    "no-literal-color-font": ["warn", { "allow": ["modules/proposals/core/templates/**", "modules/proposals/tests/fixtures/**"] }]
  },
  "exclude": ["**/vendor/**"]
}
```

Script no `package.json` da raiz: `"verify:ui": "node packages/ui-kit/node_modules/@sarak/lib-ui-core/bin/sarak-ui.mjs verify"`.

**Troca regra a regra do gate local (`tools-local/gate-rules/ui-rules.mjs`):**

| Regra do gate | Regra do kit | O que sobra no gate local |
|---|---|---|
| `local-single-ui-entrypoint` (import de `@sarak/lib-ui-core` fora de `packages/ui-kit/src`) | `single-entrypoint` do plugin (`allow` da porta única) para `.ts`/`.tsx`; `single-entrypoint` do comando (`allow: ['packages/ui-kit/package.json']`) para o `package.json` que declara a lib | nada. Diferença: o gate pula `packages/ui-kit/sarak-ui/`, o kit também (a cópia do kit é excluída sem `allow`) |
| `local-ui-kit-sync` (`kitHash` da cópia × instalado) | `kit-in-sync` do comando, com `copy` e `installed` | nada |
| `local-ui-equivalence` — `nativeElements` | `prefer-sarak-component` em `modules/*/web/src` (as mesmas 16 equivalências, as mesmas condições, lidas do catálogo) | nada. Diferença: o gate vale só em módulo com `ui.mode: "kit"` (os sete estão); o kit vale pelo `files` do ESLint. O gate ignora teste; o kit também |
| `local-ui-equivalence` — `kitPieces` (14 peças) | `no-reimplemented-piece` com `pieces: KIT_PIECES` em `modules/*/web/src` | nada de cobertura perdida: o kit acusa o módulo que exporta a peça (inclusive `export default function|class <peça>`) e o arquivo com o nome da peça (mesmo com outro export de valor), e não acusa quem importa/reexporta. Medido com `pieces: ['formatMoney', 'useConfirm']`: `formatMoney.js` com `formatMoneyBr`, `Money.js` com `export default function formatMoney`, `Money2.js` e `useConfirm.js` dão 1 achado cada; `uses.js` (importa e reexporta) dá 0 |

`local-screen-file-size` (limite de linhas de tela) **não tem par no kit** e continua no gate local. Antes de apagar `local-single-ui-entrypoint`, `local-ui-kit-sync` e `local-ui-equivalence`, o hub apaga também a tabela `ui-equivalence.json` e os blocos de teste dessas regras em `tests/ui-rules.test.mjs`.

### 4.2 `login-completo` e `login-provedores` (a mesma configuração)

Nenhum dos dois tem gate local de UI. `eslint.config.js` (gerado por `tools/generate-lint-config.mjs`: o bloco do kit entra no gerador, não à mão):

```js
import sarak from '@sarak/lib-ui-core/eslint';

// bloco novo:
{
  files: ['**/*.{ts,tsx}'],
  plugins: { sarak },
  rules: {
    ...sarak.configs.recommended.rules,
    'sarak/single-entrypoint': ['error', { allow: ['packages/ui-kit/src/**'] }],
  },
},
{ files: ['modules/*/web/src/**/*.{ts,tsx}'], rules: { 'sarak/prefer-sarak-component': 'error' } },
```

`sarak-verify.json`: igual ao do hub, sem `kit-in-sync` (não há cópia do kit) e sem `allow` no `no-literal-color-font`. Sem `no-reimplemented-piece` (sem lista de peças próprias, e o `errorHandler` do módulo `api/` o acusaria em falso).

## 5. Medição depois — configuração acima, `dist/` novo

| Importador | Plugin | Comando |
|---|---|---|
| hub | 5 (`no-internal-class-selector`), **0 falsos** | 6 (`known-css-var`), **0 falsos** |
| login-completo | 7 (`single-entrypoint` 1, `prefer-sarak-component` 6), **0 falsos** | 0 |
| login-provedores | 8 (`single-entrypoint` 1, `prefer-sarak-component` 7), **0 falsos** | 0 |

**Achados verdadeiros que restam (para o importador corrigir na adoção):**

Hub — plugin:
- `modules/contracts/tests/web/List.test.tsx:89`, `modules/proposals/tests/web/NewProposal.test.tsx:1053`, `modules/proposals/tests/web/NewProposalScreenDeclaration.test.tsx:164`, `packages/ui-kit/tests/declared/DeclaredDetail.test.tsx:47`, `packages/ui-kit/tests/declared/DeclaredForm.test.tsx:80`: `.sarak-card` como seletor; trocar por um alvo estável (`data-testid`).

Hub — comando:
- `modules/contracts/web/src/components/templateLayout.css:48` (`--sarak-card-padding-sm`), `:60` (`--sarak-layout-gap-xs`), `:76` (`--sarak-card-padding-lg`), `:77` (`--sarak-card-border`); `modules/proposals/web/src/pages/proposal-ui.css:129` (`--sarak-border-radius-md`), `:154` (`--sarak-border-radius-lg`): variáveis que a lib não publica; o `var()` cai na reserva sem aviso.

`login-completo` e `login-provedores` (as linhas diferem só nas colunas):
- `modules/access/tests/domain/themes.test.ts:6` importa `SARAK_THEME_CATALOG` e `sarakLoadAllThemePresets` da lib direto (fora da porta única).
- `modules/access/web/src/pages/people/EffectiveAccessPanel.tsx:131` (`<section>`), `modules/access/web/src/pages/people/PersonDetail.tsx:160`/`:166` (`<h3>`), `modules/access/web/src/pages/roles/RoleEditor.tsx:194-195`/`:196-197` (`<section>` e `<h3>`), `modules/hub/web/src/pages/AuditTrail.tsx:413` (`<table>`), `modules/_template/web/src/pages/List.tsx:20` (`<h1>`); só no `login-provedores`, `modules/access/web/src/pages/PlatformPeople.tsx:100` (`<h3>`).
- Fora do `recommended`, `known-theme-id` acusa `themes.test.ts:577` (`colorPalette: 'cyan-violet'`, id que a lib atual chama `ciano-violeta`).

## 6. O que o kit não vê (K8)

Uma peça reescrita com **outro nome** passa em ambas as versões (a do gate local e a do kit). Fora desta plan.

## 7. Saída bruta

A saída bruta da medição (um achado por linha, `regra arquivo:linha`) segue abaixo.

### hub — antes (plugin, 11 regras, single-entrypoint com allow)

```
no-reimplemented-piece modules/commercial/api/src/middlewares/index.ts:147
no-reimplemented-piece modules/commercial/core/documents.ts:60
no-reimplemented-piece modules/commercial/core/documents.ts:70
no-reimplemented-piece modules/contracts/api/src/middlewares/index.ts:170
no-reimplemented-piece modules/contracts/core/documents.ts:42
no-reimplemented-piece modules/contracts/core/documents.ts:52
no-internal-class-selector modules/contracts/tests/web/List.test.tsx:89
no-reimplemented-piece modules/finance/api/src/middlewares/index.ts:170
no-reimplemented-piece modules/projects/api/src/middlewares/index.ts:170
no-reimplemented-piece modules/proposals/api/src/middlewares/index.ts:182
no-reimplemented-piece modules/proposals/core/engine/format.ts:21
no-internal-class-selector modules/proposals/tests/web/NewProposal.test.tsx:1053
no-internal-class-selector modules/proposals/tests/web/NewProposalScreenDeclaration.test.tsx:164
no-reimplemented-piece modules/shell/api/src/middlewares/index.ts:170
no-reimplemented-piece modules/_template/api/src/middlewares/index.ts:152
single-entrypoint packages/ui-kit/sarak-ui/templates/componente-proprio.tsx:18
single-entrypoint packages/ui-kit/sarak-ui/templates/main.tsx:14
single-entrypoint packages/ui-kit/sarak-ui/templates/tela-detalhe.tsx:2
single-entrypoint packages/ui-kit/sarak-ui/templates/tela-exemplo.tsx:14
single-entrypoint packages/ui-kit/sarak-ui/templates/tela-lista.tsx:2
single-entrypoint packages/ui-kit/sarak-ui/templates/ui-kit/index.ts:14
single-entrypoint packages/ui-kit/sarak-ui/templates/ui-kit/nav.ts:8
single-entrypoint packages/ui-kit/sarak-ui/templates/ui-kit/themes.ts:12
prefer-sarak-component packages/ui-kit/src/declared/DeclaredField.tsx:340
no-reimplemented-piece packages/ui-kit/src/DocumentFrame.tsx:105
no-reimplemented-piece packages/ui-kit/src/documentValidation.ts:24
no-reimplemented-piece packages/ui-kit/src/errorMessage.ts:26
no-reimplemented-piece packages/ui-kit/src/LinkPagination.tsx:48
prefer-sarak-component packages/ui-kit/src/LinkPagination.tsx:68
no-reimplemented-piece packages/ui-kit/testing/index.tsx:32
prefer-sarak-component packages/ui-kit/testing/index.tsx:34
no-reimplemented-piece packages/ui-kit/testing/index.tsx:52
no-reimplemented-piece packages/ui-kit/testing/index.tsx:64
no-internal-class-selector packages/ui-kit/tests/declared/DeclaredDetail.test.tsx:47
no-internal-class-selector packages/ui-kit/tests/declared/DeclaredForm.test.tsx:80
```

### hub — antes (comando)

```
cli:known-css-var modules/contracts/web/src/components/templateLayout.css:48
cli:known-css-var modules/contracts/web/src/components/templateLayout.css:60
cli:known-css-var modules/contracts/web/src/components/templateLayout.css:76
cli:known-css-var modules/contracts/web/src/components/templateLayout.css:77
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:2
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:3
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:11
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:11
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:11
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:12
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:12
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:18
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:19
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:20
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:20
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:21
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:25
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:25
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:26
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:27
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:28
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:35
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:35
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:36
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:36
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:37
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:38
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:39
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:40
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:43
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:43
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:44
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:44
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:46
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:47
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:51
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:52
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:53
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:54
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:58
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:59
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:60
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/custom.css:61
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:440
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:449
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:458
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:464
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:470
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:476
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:488
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:494
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:500
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:506
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:515
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:524
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:530
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:895
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:907
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:913
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:922
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:928
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:937
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:943
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:968
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:974
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:980
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:986
cli:no-literal-color-font modules/proposals/core/templates/iarendel-1/styles/tailwind.generated.css:992
cli:no-literal-color-font modules/proposals/tests/fixtures/issuers/recorta-1/styles/custom.css:6
cli:no-literal-color-font modules/proposals/tests/fixtures/issuers/recorta-1/styles/custom.css:7
cli:no-literal-color-font modules/proposals/tests/fixtures/issuers/recorta-1/styles/custom.css:8
cli:no-literal-color-font modules/proposals/tests/fixtures/issuers/recorta-1/styles/custom.css:10
cli:no-literal-color-font modules/proposals/tests/fixtures/issuers/recorta-1/styles/custom.css:16
cli:no-literal-color-font modules/proposals/tests/fixtures/issuers/recorta-1/styles/custom.css:18
cli:no-literal-color-font modules/proposals/tests/fixtures/issuers/recorta-1/styles/custom.css:27
cli:no-literal-color-font modules/proposals/tests/fixtures/issuers/recorta-1/styles/custom.css:27
cli:no-literal-color-font modules/proposals/tests/fixtures/issuers/recorta-1/styles/custom.css:31
cli:known-css-var modules/proposals/web/src/pages/proposal-ui.css:129
cli:known-css-var modules/proposals/web/src/pages/proposal-ui.css:154
```

### hub — depois (plugin, configuração do pacote)

```
no-internal-class-selector modules/contracts/tests/web/List.test.tsx:89
no-internal-class-selector modules/proposals/tests/web/NewProposal.test.tsx:1053
no-internal-class-selector modules/proposals/tests/web/NewProposalScreenDeclaration.test.tsx:164
no-internal-class-selector packages/ui-kit/tests/declared/DeclaredDetail.test.tsx:47
no-internal-class-selector packages/ui-kit/tests/declared/DeclaredForm.test.tsx:80
```

### hub — depois (comando)

```
cli:known-css-var modules/contracts/web/src/components/templateLayout.css:48
cli:known-css-var modules/contracts/web/src/components/templateLayout.css:60
cli:known-css-var modules/contracts/web/src/components/templateLayout.css:76
cli:known-css-var modules/contracts/web/src/components/templateLayout.css:77
cli:known-css-var modules/proposals/web/src/pages/proposal-ui.css:129
cli:known-css-var modules/proposals/web/src/pages/proposal-ui.css:154
```

### completo — antes (plugin, 11 regras, single-entrypoint com allow)

```
no-reimplemented-piece modules/access/api/src/middlewares/index.ts:581
single-entrypoint modules/access/tests/domain/themes.test.ts:6
known-theme-id modules/access/tests/domain/themes.test.ts:577
prefer-sarak-component modules/access/web/src/pages/people/EffectiveAccessPanel.tsx:131
prefer-sarak-component modules/access/web/src/pages/people/PersonDetail.tsx:160
prefer-sarak-component modules/access/web/src/pages/roles/RoleEditor.tsx:194
prefer-sarak-component modules/access/web/src/pages/roles/RoleEditor.tsx:195
no-reimplemented-piece modules/hub/api/src/middlewares/index.ts:457
prefer-sarak-component modules/hub/web/src/pages/AuditTrail.tsx:413
no-reimplemented-piece modules/_template/api/src/middlewares/index.ts:456
prefer-sarak-component modules/_template/web/src/pages/List.tsx:20
```

### completo — antes (comando)

```
(nenhum achado)
```

### completo — depois (plugin, configuração do pacote)

```
single-entrypoint modules/access/tests/domain/themes.test.ts:6
prefer-sarak-component modules/access/web/src/pages/people/EffectiveAccessPanel.tsx:131
prefer-sarak-component modules/access/web/src/pages/people/PersonDetail.tsx:160
prefer-sarak-component modules/access/web/src/pages/roles/RoleEditor.tsx:194
prefer-sarak-component modules/access/web/src/pages/roles/RoleEditor.tsx:195
prefer-sarak-component modules/hub/web/src/pages/AuditTrail.tsx:413
prefer-sarak-component modules/_template/web/src/pages/List.tsx:20
```

### completo — depois (comando)

```
(nenhum achado)
```

### provedores — antes (plugin, 11 regras, single-entrypoint com allow)

```
no-reimplemented-piece modules/access/api/src/middlewares/index.ts:725
single-entrypoint modules/access/tests/domain/themes.test.ts:6
known-theme-id modules/access/tests/domain/themes.test.ts:577
prefer-sarak-component modules/access/web/src/pages/people/EffectiveAccessPanel.tsx:131
prefer-sarak-component modules/access/web/src/pages/people/PersonDetail.tsx:166
prefer-sarak-component modules/access/web/src/pages/PlatformPeople.tsx:100
prefer-sarak-component modules/access/web/src/pages/roles/RoleEditor.tsx:196
prefer-sarak-component modules/access/web/src/pages/roles/RoleEditor.tsx:197
no-reimplemented-piece modules/hub/api/src/middlewares/index.ts:457
prefer-sarak-component modules/hub/web/src/pages/AuditTrail.tsx:413
no-reimplemented-piece modules/_template/api/src/middlewares/index.ts:456
prefer-sarak-component modules/_template/web/src/pages/List.tsx:20
```

### provedores — antes (comando)

```
(nenhum achado)
```

### provedores — depois (plugin, configuração do pacote)

```
single-entrypoint modules/access/tests/domain/themes.test.ts:6
prefer-sarak-component modules/access/web/src/pages/people/EffectiveAccessPanel.tsx:131
prefer-sarak-component modules/access/web/src/pages/people/PersonDetail.tsx:166
prefer-sarak-component modules/access/web/src/pages/PlatformPeople.tsx:100
prefer-sarak-component modules/access/web/src/pages/roles/RoleEditor.tsx:196
prefer-sarak-component modules/access/web/src/pages/roles/RoleEditor.tsx:197
prefer-sarak-component modules/hub/web/src/pages/AuditTrail.tsx:413
prefer-sarak-component modules/_template/web/src/pages/List.tsx:20
```

### provedores — depois (comando)

```
(nenhum achado)
```
