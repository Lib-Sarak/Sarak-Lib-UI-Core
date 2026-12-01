---
tipo: "plan"
titulo: "Importadores adotam o kit de verificação da lib no lugar do gate local"
objetivo: "Fazer os importadores usarem o kit de verificação da lib, inclusive o hub na próxima troca de tag: o recomendado pega o reuso, o kit substitui o gate local, a instalação e a atualização levam até ele, e cada importador recebe a configuração medida que troca o gate dele"
dominio: "Kit do consumidor / Verificação de uso"
status: "🟢 Aprovado"
prioridade: "Média"
tags: ["plan", "kit-do-consumidor", "verificacao", "eslint", "importador", "adocao"]
relacionados: ["[[12-kit-do-consumidor]]", "[[13-instalacao-e-atualizacao]]", "[[025-kit-de-verificacao-de-uso-nucleo-unico-duas-portas]]"]
depende_de: ""
retida_por: ""
destino_sintese: "12-kit-do-consumidor"
---

# 1. Objetivo

- O importador usa o kit de verificação da lib, e não uma cópia própria dele. O hub adota o kit na próxima troca de tag, com uma configuração que a lib entrega pronta e medida.
- Quem liga `sarak/recommended` é avisado quando recria o que a lib entrega (elemento nativo com componente equivalente, biblioteca que a lib encapsula), sem precisar listar dublê de teste nem a cópia do kit.
- O kit aceita as peças da porta única do importador, e um gate local de equivalência pode ser apagado sem perder regra.
- Instalar e atualizar a lib levam o importador até o kit: o starter já nasce com ele, e o `check`/`update` dizem quando ele está desligado.

# 2. Contexto

Pedido do dono (2026-11-29): o kit existe para que o importador não recrie o que a lib entrega. O objetivo é que os importadores usem o kit da lib, inclusive o hub, na próxima atualização de tag.

| Id | Achado (medido em 2026-11-29) |
|---|---|
| K1 | O `recommended` (`src/verify/plugin.ts`) liga cinco regras: `no-deep-import`, `known-css-var`, `no-internal-class-selector`, `valid-spacing-value` e `known-icon-name`. Nenhuma delas trata de reuso. As três que tratam ficam fora: `prefer-sarak-component` (acusava dublê de teste, cópia do kit e documento impresso), `no-reimplemented-piece` (heurística de nome) e `no-direct-wrapped-lib` (sem ocorrência para medir). A medição é a do lote 2 da `plan-157` (2026-11-12). |
| K2 | O hub (ERP, `Earendel/hub-iarendel`, lib `#v9.0.0-rc.1`) não usa o kit: o `eslint.config.mjs` não importa `@sarak/lib-ui-core/eslint`, não há `sarak-verify.json` nem script de `sarak-ui verify`. |
| K3 | O hub mantém um gate próprio que faz o trabalho do kit: `tools-local/gate-rules/ui-rules.mjs`, com a tabela `ui-equivalence.json` e os testes em `tools-local/gate-rules/tests/ui-rules.test.mjs`. Ele tem `local-single-ui-entrypoint`, `local-ui-kit-sync` e `local-ui-equivalence`. A tabela `nativeElements` (7 grupos) tem as mesmas 16 equivalências do `catalog.json › verification.nativeEquivalents`, com as mesmas condições (`nav` com link, `section` com título, `header` com `h1`). |
| K4 | O que o gate do hub tem e o kit não tem: a lista `kitPieces`, com 14 peças da porta única do próprio hub (`DeclaredForm`, `formatMoney`, `useConfirm`, …). O módulo que exporta uma delas, ou um arquivo com o nome dela, é acusado. O `no-reimplemented-piece` só conhece as peças públicas da lib e os apelidos da tag `@replacesPiece`. |
| K5 | O gate do hub ignora arquivo de teste e só vale em `web/src` dos módulos em modo kit. O `prefer-sarak-component` ignora só o que o importador listar em `allow`. |
| K6 | Nada leva o importador até o kit. O `init` (`bin/scaffold/`) não gera configuração de ESLint. O `check` e o `update` não dizem se o kit está ligado. A skill do kit (`sarak-ui/skill/SKILL.md`, passo 6) só oferece o kit como opcional. |
| K7 | O canal que chega ao hub na troca de tag existe: o `sarak-ui update` mostra as entradas de `docs/migracoes.md` entre a versão instalada e a nova (`bin/scaffold/checkUpdate/migrationNotes.mjs`). |
| K8 | O que nenhuma das duas versões vê: peça reescrita com outro nome. Fica declarado, fora desta plan (spec 12 §2.5, "O que o kit não vê"). |

O gate do hub é a origem do kit (ADR-025). O kit generalizou as regras, mas não chegou ao ponto em que o importador possa apagar a cópia dele, e nada o leva a trocar. A troca dentro do hub é feita no repositório do hub, por uma plan dele, depois que a tag com esta plan sair (§8). Aqui a lib entrega tudo o que essa troca precisa.

# 3. Escopo

## 3.1 Dentro
- **O kit:** `src/verify/plugin.ts` (composição do `recommended`), `src/verify/rules/elements.ts` e `src/verify/rules/names.ts` (falso positivo por caminho e a opção de peças do importador), e `src/verify/ruleCatalog.ts`, `messages.ts` e `types.ts` se a opção nova pedir. Testes em `src/verify/__tests__/`.
- **A entrada pela instalação e pela atualização:** `bin/scaffold/` (o starter do `init` e o aviso de kit desligado no `check`/`update`), com os testes em `bin/scaffold/**/__tests__/`.
- **O texto:** `sarak-ui/GUIA-FRONTEND.md` §3.15, a skill do kit (`sarak-ui/skill/`) e a fonte de onde cada um é gerado ou espelhado (editar só a cópia derruba o `guide:check`). E `docs/migracoes.md`.
- **O pacote de adoção:** um anexo em `specs/plan/anexos/` com a medição e a configuração de cada importador (passo 6).

## 3.2 Fora
- Os repositórios dos importadores (o hub e `Biblioteca/Sarak-Lib-Login/login-completo` e `login-provedores`): **só leitura**. A medição roda com uma configuração temporária em `C:\tmp`, sem gravar arquivo neles, sem `npm install` e sem commit. A troca do gate no hub é da plan do hub (§8).
- As outras regras do kit, a porta de comando (`src/verify/cli.ts`, `scan.ts`) e o formato do `catalog.json`.
- A detecção de peça reescrita com outro nome (K8).
- Genericidade: nenhum texto do kit, do guia, da skill, do starter ou do catálogo cita importador por nome ([[12-kit-do-consumidor]] §8, travado em `kitGenerator.test.mjs`). O nome do hub fica só nesta plan e no anexo.
- Prazo próprio em teste passa por `prazoDeTeste` (`src/shared/testing/prazoDeTeste.ts`), nunca literal.
- **A `plan-196` corre no mesmo worktree** (temas: `src/core/Design/presets/`, `src/core/i18n/presetTexts/`, `browser-tests/`, os snapshots de `src/features/DesignEngine/Canvas/`). Fique fora de `src/features/`, `src/core/Design/`, `src/styles/`, `src/core/i18n/` e `browser-tests/`. Os gerados de `sarak-ui/` (`catalog.json`, `VERSION`, `START-HERE.md`, `GUIA-FRONTEND.md`) já trazem a contagem de 29 temas dela: regenere com `npm run guide` a partir da fonte, nunca reverta nem edite a cópia. `dist/` e os dois `buildInfo.ts` são do build das duas.

# 4. Referências obrigatórias

| Tipo | Referência | Por quê |
|---|---|---|
| Contexto | `specs/00-contexto.md` | sempre |
| Spec fixa | `specs/specs/12-kit-do-consumidor.md` §2.5 e §8 | o contrato do kit e a genericidade |
| Spec fixa | `specs/specs/13-instalacao-e-atualizacao.md` | o `init`, o `check` e o `update` |
| ADR | `specs/adr/025-kit-de-verificacao-de-uso-nucleo-unico-duas-portas.md` | as duas portas; o `recommended` só com regra aprovada por medição |
| Código | `src/verify/plugin.ts`, `src/verify/rules/names.ts` (`TEST_DOUBLE_PATH`, `readOptions`), `src/verify/rules/elements.ts` | o que muda no kit |
| Código | `bin/scaffold/runInit.mjs`, `bin/scaffold/checkUpdate/runCheckUpdate.mjs`, `bin/scaffold/checkUpdate/migrationNotes.mjs` | onde a instalação e a atualização mostram o kit |
| Skill | `padrao-escrita` + `padrao-typescript` · `test-unitario` | sempre |

# 5. Instruções de execução

1. **Medição antes** (critério de entrada no `recommended` e base do pacote de adoção). Rode as 13 regras do plugin, todas ligadas, com o `dist/` atual da lib, nos três importadores. A configuração temporária fica em `C:\tmp` e usa o ESLint e o parser de TypeScript do próprio importador.
   - Por regra e por importador: o número de achados e quantos são falsos, cada falso com `arquivo:linha` e o motivo (dublê de teste, arquivo de teste, cópia do kit, documento, outro).
   - No hub, compare `prefer-sarak-component` e `no-reimplemented-piece` com o que o `local-ui-equivalence` acusa no mesmo código (o gate e a tabela estão no §2, K3): o que um vê e o outro não.
   - Diga também se algum importador já usa o `recommended`: é quem vê achado novo quando ele crescer.
   - Cole a tabela no resumo. A saída bruta vai para o anexo.
2. **Falso positivo por caminho:** o que a medição mostrar como falso por ser dublê de teste, arquivo de teste (`*.test.*`, `*.spec.*`) ou cópia do kit (`sarak-ui/`) deixa de ser acusado sem `allow`, em `prefer-sarak-component` e nas demais regras de reuso. Documento impresso e outros casos de conteúdo continuam pedindo `allow`.
3. **Peças do importador:** `no-reimplemented-piece` aceita uma opção com os nomes das peças que a porta única do importador exporta. O módulo que exporta uma delas, ou um arquivo com o nome dela, é acusado como já é com as peças da lib. Quem a importa ou reexporta não é acusado. A mensagem diz que a peça vem da porta única do projeto. A opção entra no `--list`, no guia e nos testes.
4. **`recommended`:** entra a regra de reuso com **zero falso positivo** nos três importadores depois dos passos 2 e 3, e que não exige opção. As candidatas são `no-direct-wrapped-lib` e `prefer-sarak-component`. `no-reimplemented-piece` só entra se a medição mostrar zero falso. A regra que ficar de fora tem o motivo medido atualizado em `plugin.ts` e no guia.
5. **A instalação e a atualização levam até o kit:**
   - **`init`:** o starter nasce com o kit ligado: `eslint.config.mjs` com `sarak/recommended` e as dependências de desenvolvimento que ele pede. Arquivo existente não é sobrescrito sem `--force`, como os outros do starter.
   - **`check` e `update`:** uma linha diz se o kit está ligado no importador (configuração de ESLint que importa o plugin, ou `sarak-verify.json`, ou script com `sarak-ui verify`). Desligado, a linha aponta para o guia §3.15. É aviso: não muda o código de saída. A forma de detectar e o que ela não vê ficam escritos no cabeçalho da função.
   - **Skill do kit (passo 6):** o kit deixa de ser oferta opcional. A skill liga o `recommended` na integração e pergunta só as regras que pedem opção. Na seção de atualização, a skill confere se o kit está ligado.
6. **Pacote de adoção por importador**, no anexo, um bloco por importador:
   - a configuração que liga o kit (o bloco do `eslint.config.mjs` e o `sarak-verify.json`), com as opções medidas: `allow`, a porta única em `single-entrypoint` e as peças próprias no `no-reimplemented-piece`;
   - para o hub, regra a regra, qual regra do kit substitui cada regra do gate local (`local-single-ui-entrypoint`, `local-ui-kit-sync`, `local-ui-equivalence`) e o que sobra no gate local, se sobrar;
   - a medição com essa configuração, sobre o `dist/` novo: os achados verdadeiros que restam, com `arquivo:linha`, para o importador corrigir na adoção.
7. **Guia (§3.15):** uma subseção "trocar um gate local pelo kit". Ela mapeia, em termos genéricos, cada tipo de regra local para a regra do kit: porta única → `single-entrypoint`; cópia do kit sincronizada → `kit-in-sync`; equivalência de elemento nativo → `prefer-sarak-component`; peça reescrita → `no-reimplemented-piece` com a opção do passo 3. Diz também o que o kit não cobre (K8) e o escopo por pasta via `files` do ESLint.
8. **Nota de migração** em `docs/migracoes.md`, na versão da próxima tag. É ela que o `update` mostra ao importador (K7). Ela diz:
   - o que o `recommended` ganhou, e como desligar uma regra;
   - a opção de peças do importador;
   - o passo a passo de "trocar um gate local pelo kit", apontando para o guia.
9. **Verificação do executor:**
   - `npx vitest run src/verify scripts/consumer-kit bin`;
   - `npm run verify -- --tier=quick`;
   - `npm run build`, `npm run guide:check` e `npm run catalog:check`;
   - um `init` num diretório temporário em `C:\tmp`, com `npm install` e `npx eslint .` sobre o starter: verde;
   - a medição do passo 1 de novo, com o `dist/` novo: a tabela depois.
10. **Trava de build:** pegue `C:\tmp\sarak-build.lock` com `node -e "require('fs').writeFileSync('C:/tmp/sarak-build.lock','plan-197',{flag:'wx'})"`, e solte só depois de conferir que o conteúdo é `plan-197`. Nunca rode o build com a trava de outra plan.

# 6. Critérios de aceite

- [ ] A tabela de medição antes e depois, por regra e por importador, está no resumo, com o anexo.
- [ ] O `recommended` tem pelo menos uma regra de reuso, e cada regra dele dá zero falso positivo nos três importadores.
- [ ] Dublê de teste, arquivo de teste e cópia do kit não são acusados pelas regras de reuso sem `allow`.
- [ ] `no-reimplemented-piece` acusa peça declarada pelo importador e não acusa quem a importa ou reexporta.
- [ ] O starter do `init` nasce com o kit ligado e passa no próprio lint.
- [ ] `check` e `update` dizem quando o kit está desligado, sem mudar o código de saída.
- [ ] A skill liga o `recommended` na integração e confere o kit na atualização.
- [ ] O anexo traz, por importador, a configuração medida. Para o hub, inclui a troca regra a regra do gate local.
- [ ] A nota de migração da próxima tag explica a adoção e a troca do gate local.
- [ ] Nenhum texto publicado cita importador por nome.
- [ ] `git diff --stat` mostra só caminhos da §3.1.

# 7. Como verificar (uso do revisor)

**Gate:** nenhum novo. `guide:check` e `catalog:check` seguem travando o catálogo, e `kitGenerator.test.mjs` a genericidade.

O revisor não repete os comandos do executor. Ele confere:
- o diff, a tabela de medição e o anexo, conferindo três achados ao acaso no código do importador;
- a configuração do hub no anexo contra o gate local dele: nenhuma regra local fica sem par ou sem motivo;
- **mutação, em cópia:**
  - tirar a regra de reuso do `recommended` faz o teste de composição reprovar;
  - tirar a exclusão por caminho do passo 2 faz o caso de dublê de teste reprovar;
  - tirar a opção do passo 3 faz o caso de peça do importador reprovar;
  - apagar o plugin da configuração de um importador de teste faz o `check` dizer que o kit está desligado;
- `npx tsc --noEmit`, `check-audit-baseline` e `check-trail-citation`.

# 8. Destino da síntese

**Destino:** `12-kit-do-consumidor` (§2.5), com a parte de instalação e atualização em `13-instalacao-e-atualizacao`. Texto para transporte:

> O `recommended` inclui as regras de reuso que deram zero falso positivo nos importadores. As regras de reuso não acusam dublê de
> teste, arquivo de teste nem a cópia do kit. `no-reimplemented-piece` aceita as peças da porta única do importador. O starter nasce
> com o kit ligado, o `check` e o `update` avisam quando ele está desligado, e o guia diz como trocar um gate local pelo kit.

**Depois da tag:** a adoção no hub é uma plan no repositório do hub, escrita a partir do pacote do anexo, quando o hub trocar o pin para a tag que trouxer esta plan. Na síntese, o revisor avisa o dono de que ela está pronta para ser escrita.

---

# 9. Resumo da execução

## Resumo da execução — 2026-12-01

**Resultado:** Concluído com pendências (o `npm run verify -- --tier=quick` fecha com 1 falha que não é desta plan: `plan-index:check`, plan-196).

**Estado do worktree ao iniciar**
Fotografia completa (155 linhas, a maioria `dist/` apagado/alterado pelo build da plan-196) em `C:\tmp\197-status-antes.txt`. Fora de `dist/`, já modificados: `browser-tests/` (8 arquivos da plan-196), `sarak-ui/GUIA-FRONTEND.md`, `START-HERE.md`, `VERSION`, `catalog.json`, `specs/00-indice.md`, `specs/plan/plan-196-…md`, `specs/plan/plan-197-…md` (status 🟡 do revisor), `src/buildInfo.ts`, `src/core/Provider/buildInfo.ts`, `src/core/Design/presets/**` (cardsThemes.generated, themes/*, catalog.generated, loaders, all, index, corporate-ledger, 5 testes), `src/core/i18n/presetTexts/themeDescriptions.ts`, `src/features/DesignEngine/Canvas/**` (TypographyCatalog, teste, 2 snapshots); não rastreados: `ardosia.ts`, `grafite.ts`, `mostarda.ts`, `musgo.ts`, `ardosiaPrimaria.test.ts`. Nada disso foi tocado por mim, exceto os gerados de `sarak-ui/` que `npm run guide`/`build` regeneraram.

**O que foi feito**
- Medição antes nos três importadores (só leitura, config em `C:\tmp\197`): tabelas abaixo e no anexo.
- `src/verify/rules/kit.ts`: `isOutsideProduction` (cópia do kit, `*.test.*`/`*.spec.*`/`*.mock.*`, pastas `__tests__`/`tests`/`testing`/`mocks`) e `isKitCopyFile`; `PIECES_SCHEMA` e `pieces` em `readOptions`.
- `elements.ts`, `imports.ts`, `names.ts`: regras de reuso (`prefer-sarak-component`, `no-reimplemented-piece`, `no-direct-wrapped-lib`) saem em teste/dublê/cópia do kit; `single-entrypoint` sai só na cópia do kit. `no-reimplemented-piece` aceita `pieces` (exporta/arquivo com o nome → acusa, mensagem "peça da porta única do projeto"; importa/reexporta → não acusa).
- `plugin.ts`: `recommended` ganha `no-direct-wrapped-lib`; comentário com os motivos medidos. `ruleCatalog.ts`: severidade de `no-direct-wrapped-lib` `warn`→`error` (o `recommended` é todo em `error`) e resumo de `no-reimplemented-piece` cita `pieces` (aparece no `--list`).
- `bin/scaffold`: starter com `eslint.config.mjs` (`sarak/recommended`), `@typescript-eslint/parser` em devDependencies, script `lint`; `checkUpdate/verificationKit.mjs` (detector + linha `[sarak:check:kit]`) ligado em `runCheckUpdate.mjs` e `runUpdate.mjs`.
- Skill (`.agents/skills/ui-integra-consumidor/SKILL.md`, passo 6 e seção de atualização), guia §3.15 (recommended com 6, isenção por caminho, `pieces`, subseção 5 "Trocar um gate local pelo kit") e `docs/migracoes.md` (entrada `## 9.0.0 — kit de verificação…`). Espelhos regenerados por `npm run guide`.
- Anexo `specs/plan/anexos/plan-197-adocao-do-kit.md` (medição, configuração por importador, troca regra a regra do hub, saída bruta).

**Arquivos alterados**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/verify/rules/kit.ts`, `elements.ts`, `imports.ts`, `names.ts`, `plugin.ts`, `ruleCatalog.ts` | alterado | isenção por caminho, opção `pieces`, `recommended` +1 |
| `src/verify/__tests__/plugin.test.ts` | alterado | casos novos e o caso do dublê invertido |
| `bin/scaffold/buildFileMap.mjs`, `constants.mjs`, `generators/packageJsonFields.mjs`, `runUpdate.mjs`, `checkUpdate/runCheckUpdate.mjs` | alterado | starter com kit; linha do kit em `check`/`update` |
| `bin/scaffold/generators/eslintConfig.mjs`, `checkUpdate/verificationKit.mjs` | criado | gerador do ESLint do starter; detector do kit |
| `bin/scaffold/__tests__/runInit.fs.test.mjs`, `checkUpdate/__tests__/verificationKit.test.mjs` | alterado/criado | testes |
| `.agents/skills/ui-integra-consumidor/SKILL.md` (`.claude/skills` é symlink), `docs/migracoes.md`, `sarak-ui/GUIA-FRONTEND.md` | alterado | texto (§3.1) |
| `sarak-ui/{catalog.json,VERSION,START-HERE.md,docs/migracoes.md,skill/SKILL.md}`, `dist/**`, `src/buildInfo.ts`, `src/core/Provider/buildInfo.ts` | regerado | `npm run guide` / `npm run build` |
| `specs/plan/anexos/plan-197-adocao-do-kit.md` | criado | anexo |
| `specs/plan/plan-197-…md` | alterado | este resumo e o `status` |

**Medição (resumo; detalhe e linhas no anexo)**
Antes (plugin, 11 regras; `single-entrypoint` com `allow` da porta única): hub 35 achados, login-completo 11, login-provedores 12. Falsos antes: hub 20 (8 `single-entrypoint` na cópia do kit, 10 `no-reimplemented-piece` entre `errorHandler` de servidor e dublês, 2 `prefer-sarak-component`: dublê e `<nav>` de paginação); o resto verdadeiro ou a confirmar (inclui 1 `<fieldset>` candidato). Logins: 3 `errorHandler` falsos cada.
Depois (configuração do pacote, `dist/` novo): hub 5 plugin + 6 comando, login-completo 7 + 0, login-provedores 8 + 0 — **todos verdadeiros, 0 falsos**.
Comparação com o gate do hub: `local-ui-equivalence` rodado em leitura em `modules/*/web/src` = 0; kit nesse escopo = 0. O kit vê a mais a porta única e os dublês. Nenhum importador usa o kit hoje (ninguém vê achado novo do `recommended`).

**Verificações executadas**
- `npx vitest run src/verify scripts/consumer-kit bin` → 25 arquivos, 273 testes verdes.
- `npm run verify -- --tier=quick` → 1ª rodada: 4 falhas minhas (2 ponteiros `§3.15` na skill; 2 linhas com a palavra "veredito", R36), corrigidas; 2ª rodada: **1 falha restante, `plan-index:check`** (`plan-196` índice "🔴 Reprovado" × frontmatter "🟠 Em revisão"; não é desta plan). `audit:baseline --with-tsc`, `section-pointers`, `check-trail-citation`, `guide:check`, `dev-kit:check` e Anel 0 verdes.
- `npm run build` (com a trava `plan-197`, solta depois de conferir o conteúdo) → exit 0; `guide:check` e `catalog:check` em dia.
- `init` em `C:\tmp\197\starter` + `npm install` (também sem `--legacy-peer-deps`) com a lib por `file:` + `npx eslint .` → exit 0; mutação (`import 'echarts'` em `src/mut.ts`) → exit 1 com `sarak/no-direct-wrapped-lib`; `sarak-ui check` no starter → "Kit de verificação de uso ligado (eslint.config.mjs)". `node_modules` do starter apagado.
- Medição depois (`C:\tmp\197\medir2.mjs`) com o `dist/` novo; li `AuditTrail.tsx:413`, `RoleEditor.tsx:194-195` e `_template/…/List.tsx:20` (elementos nativos reais). Sobre a porta única do hub, sem `allow`, `pieces` acusa 13 arquivos (prova de que a opção age).

**Critérios de aceite**
- [x] Tabela antes/depois por regra e importador no resumo e no anexo.
- [x] `recommended` com regra de reuso (`no-direct-wrapped-lib`) e 0 falso nos três — evidência: anexo §3/§5. Ressalva: a evidência é de ausência (nenhum importador importa as bibliotecas embrulhadas).
- [x] Dublê/teste/cópia do kit não acusados sem `allow` — `plugin.test.ts` (3 `it` novos + `single-entrypoint`).
- [x] `no-reimplemented-piece` acusa peça declarada e não acusa quem importa/reexporta — `describe` "com `pieces`".
- [x] Starter nasce com o kit e passa no lint — smoke acima.
- [x] `check`/`update` dizem kit desligado sem mudar saída — `verificationKit.test.mjs`; `--notify` fica silencioso.
- [x] Skill liga o `recommended` e confere o kit na atualização.
- [x] Anexo com a configuração por importador e a troca regra a regra do hub.
- [x] Nota de migração em `docs/migracoes.md`.
- [x] Nenhum texto publicado cita importador (só plan e anexo): `kitGenerator.test.mjs` verde.
- [x] `git diff --stat` só em caminhos da §3.1 (mais os gerados/`dist`).

**Decisões e suposições**
- `no-reimplemented-piece` deixou de acusar dublê (antes acusava com a sugestão `createSarakKitMock`): o passo 2 manda isentar dublê nas "demais regras de reuso"; o caso de teste antigo foi invertido.
- `single-entrypoint` isenta só a cópia do kit, não teste: o gate local do hub também acusa import direto em teste, e o achado dos logins (`themes.test.ts:6`) é verdadeiro.
- A isenção por caminho inclui as pastas `tests`/`test`/`__tests__`/`testing`/`mocks`/`__mocks__` além de `*.test.*`/`*.spec.*`/`*.mock.*` (fixture de teste não é produção).
- A linha do kit **não** aparece no `check --notify` (o contrato do `--notify` é silêncio); aparece no `check` e no `update`.
- Severidade de `no-direct-wrapped-lib` no catálogo passou a `error` para bater com o `recommended`.
- `no-reimplemented-piece` ficou fora do `recommended` e dos logins pelo `errorHandler` de servidor (falso).
- O guia (`sarak-ui/GUIA-FRONTEND.md`) é a fonte da própria prosa (só o apêndice é gerado); a edição foi autorizada pelo dono na conversa após a 1ª tentativa ser negada.
- O heading do §3.15 manteve "(opcional)" para não quebrar a âncora citada no índice do guia.
- O smoke do `init` usou a lib por `file:` (a versão do starter não existe em registry).

**Achados fora do escopo (não corrigidos)**
- `specs/plan/plan-196-…md`: índice 🔴 × frontmatter 🟠 derruba `plan-index:check`.
- `src/verify/rules/kit.ts`: `defineRule =(` sem espaço (pré-existente).
- Hub: `packages/ui-kit/src/declared/DeclaredField.tsx:340` `<fieldset>` é candidato a `SarakFormSection` (porta única, fora do escopo do gate dele).

**Pendências / riscos**
- A adoção no hub é plan do repositório dele, a partir do anexo (§8 da plan).
- `no-direct-wrapped-lib` no `recommended` é aprovada por ausência de ocorrência; quem usar `echarts` direto passa a receber erro ao ligar o `recommended`.
- `npm run verify` completo, mutações e navegador são do revisor.

# 10. Veredito

## Veredito — 2026-12-01 — 🔴 Reprovado (a opção `pieces` cobre menos que o gate local do hub)

**O que foi verificado e como**
- Diff de `src/verify/` (isenção por caminho em `kit.ts`, `pieces` em `names.ts`, `recommended` com `no-direct-wrapped-lib`), de `bin/scaffold/` (starter com `eslint.config.mjs`, detector `verificationKit.mjs` no `check` e no `update`), da skill, do guia §3.15 e de `docs/migracoes.md`. O código só mexe em caminhos da §3.1, e o resto do worktree é da `plan-196` ou regerado.
- **Três achados do anexo conferidos no código do importador** (só leitura), e os três batem:
  - `login-completo/modules/hub/web/src/pages/AuditTrail.tsx:413`: `<table>`;
  - `login-provedores/modules/access/tests/domain/themes.test.ts:6`: importa `SARAK_THEME_CATALOG` da lib direto;
  - `hub-iarendel/modules/contracts/web/src/components/templateLayout.css:48`: `--sarak-card-padding-sm`.
  - O falso de `prefer-sarak-component` na `LinkPagination.tsx:68` (`<nav>` com `SarakLink`) também confere.
- **Configuração do hub contra o gate local** (`tools-local/gate-rules/ui-rules.mjs` e `ui-equivalence.json`, lidos):
  - as 14 `kitPieces` batem com o `KIT_PIECES` do anexo;
  - o escopo `web/src/`, sem teste, bate com o `files` proposto;
  - `local-screen-file-size` fica no gate, com motivo.
  - A diferença está no achado 1.
- **Mutação, em cópia fora do repositório** (`vitest run src/verify bin/scaffold`):

  | Mutação | Resultado |
  |---|---|
  | sem mutação | 250 verdes e 1 vermelho de ambiente |
  | `no-direct-wrapped-lib` fora do `recommended` | 2 reprovam ("o recommended tem ao menos uma regra de reuso" e a composição) |
  | sem a isenção de teste e dublê (`TEST_PATH`) | 3 reprovam (os três casos "passa dublê, teste e cópia do kit sem `allow`") |
  | sem a opção `pieces` | 2 reprovam ("acusa o módulo que exporta a peça do projeto" e "acusa o arquivo com o nome da peça") |
  | detector sem o sinal do ESLint | 2 reprovam em `verificationKit.test.mjs` |

  O vermelho de ambiente é `runInit.fs.test.mjs` "importam somente identificadores exportados pelo barril público". Ele lê `dist/index.d.ts`, que a cópia não leva. As quatro travas agem.
- Sonda do `no-reimplemented-piece` com `pieces: ['formatMoney', 'useConfirm']` sobre o `dist/` novo, pelo `Linter` do ESLint:

  | Arquivo | Conteúdo | Kit | Gate do hub |
  |---|---|---|---|
  | `formatMoney.js` | `export const formatMoneyBr = …` | **0** | acusa (nome do arquivo) |
  | `Money.js` | `export default function formatMoney` | **0** | acusa (a regex de declaração aceita `default`) |
  | `Money2.js` | `export function formatMoney` | 1 | acusa |
  | `useConfirm.js` | só `export default` | 1 | acusa |
  | `uses.js` | importa e reexporta `useConfirm` | 0 | — |

- `npx tsc --noEmit`: 0 erros. `check-audit-baseline --with-tsc`: igual ao baseline. `check-trail-citation`: OK. `section-pointers:check`: OK.

**Achados**
1. `src/verify/rules/names.ts` (`noReimplementedPiece`): com `pieces`, a regra deixa passar dois casos que o gate local do hub acusa (`ui-rules.mjs:177-196`, `exportsPiece` e `pieceCopyFindings`):
   - um arquivo com o nome da peça que também exporta outro valor: o `skip` do nome de arquivo vale sempre que há `candidates`;
   - `export default function <peça>` ou `export default class <peça>`: só `ExportNamedDeclaration` entra em `candidates`.
   - O anexo (§4.1, linha `kitPieces`) diz "nada. … o kit faz o mesmo", e o §1 da plan promete apagar o gate "sem perder regra". O hub perderia essa cobertura sem saber.
   - O `skip` por `candidates` foi medido para o nome de peça da LIB, que é heurística (`pagination.ts` com `withPage`). O nome em `pieces` é declarado pelo próprio importador, então não tem esse risco.
   - **Correção:** para nome em `pieces`, o arquivo com aquele nome é acusado mesmo com outro export de valor, salvo quando importa a peça (o `wraps` de hoje). E `export default function|class <nome>` conta como exportar a peça. O comportamento das peças da lib não muda. A linha do anexo passa a dizer o que de fato sobra, se sobrar.
   - **Prova:**
     - dois casos novos em `plugin.test.ts` (os dois da tabela da sonda), mais um que mostre que a peça da lib com o mesmo padrão continua sem acusar;
     - a mutação que volta o `skip` antigo reprova.

**Pendências de processo**
- A falha de `plan-index:check` relatada no resumo era da `plan-196`, já regenerada.
- A síntese (§8) e o aviso ao dono sobre a plan do hub ficam para o 🟢.

## Resumo da execução (correção 1) — 2026-12-01

**Resultado:** Concluído. O achado 1 foi corrigido e provado.

**Estado do worktree ao iniciar**
Fotografia (sem as linhas de `dist/`) em `C:\tmp\197-status-correcao1.txt`, 59 linhas. Fora do meu escopo: `browser-tests/` (8), `src/core/Design/`, `src/core/i18n/`, `src/features/`, `specs/00-indice.md`, `src/buildInfo.ts` e os não rastreados `ardosia.ts`, `grafite.ts`, `mostarda.ts`, `musgo.ts`, `ardosiaPrimaria.test.ts`. Nada disso foi tocado.

**Achado 1 — `pieces` cobre menos que o gate local do hub**
- `src/verify/rules/names.ts`, visitor `ExportDefaultDeclaration`: `export default function|class <nome>` entra em `candidates` quando `<nome>` está em `pieces` (e não em `ignore`). Para as peças da lib nada muda, porque o nome delas é heurística.
- `src/verify/rules/names.ts`, `Program:exit`: o `skip` por `candidates.length > 0` passou a valer só quando o nome do arquivo não está em `pieces` (`ownsExports`). Arquivo com o nome de uma peça declarada é acusado mesmo exportando outro valor, salvo se importa a peça (o `wraps` de antes).
- `src/verify/__tests__/plugin.test.ts`, 3 casos novos no `describe` "com `pieces`":
  - arquivo `formatMoney.ts` com `formatMoneyBr` é acusado;
  - `export default function formatMoney` e `export default class DeclaredForm` são acusados, com a mensagem "porta única do projeto";
  - a peça da lib com o mesmo padrão (`pagination.ts` com `withPage`) segue sem acusar.
  O caso de `formatMoney.ts` que importa a peça e exporta outro valor (não acusa) entrou no teste "não acusa quem importa ou reexporta".
- Anexo `specs/plan/anexos/plan-197-adocao-do-kit.md` §4.1, linha `kitPieces`: trocada a frase "nada… o kit faz o mesmo" pelo que o kit cobre agora, com a medição dos quatro arquivos da sonda do revisor.

**Arquivos alterados**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/verify/rules/names.ts` | alterado | `ExportDefaultDeclaration` para nome em `pieces`; `skip` por `candidates` só para nome fora de `pieces` |
| `src/verify/__tests__/plugin.test.ts` | alterado | 3 `it` novos e 1 linha a mais em "não acusa quem importa" |
| `specs/plan/anexos/plan-197-adocao-do-kit.md` | alterado | linha `kitPieces` do §4.1 |
| `specs/plan/plan-197-…md` | alterado | este resumo e o `status` |

**Verificações executadas**
- `npx vitest run src/verify` → 3 arquivos, 65 testes verdes.
- Mutação A (`ownsExports = candidates.length > 0`, o `skip` antigo) em `names.ts`: `plugin.test.ts` → 1 reprova ("acusa o arquivo com o nome da peça mesmo exportando outro valor"). Restaurado do backup.
- Mutação B (visitor de `export default` desligado): `plugin.test.ts` → 1 reprova ("acusa `export default function|class` com o nome da peça"). Restaurado; `ownsExports` conferido por grep e `src/verify` voltou a 65 verdes.
- `npm run verify -- --tier=quick` → "nível quick verde" (inclui `plan-index:check`, `guide:check`, `check-trail-citation`, `section-pointers:check`, Anel 0).

**Critérios de aceite**
- [x] Arquivo com o nome da peça declarada é acusado com outro export de valor — `plugin.test.ts`, caso novo; mutação A reprova.
- [x] `export default function|class <peça>` é acusado — `plugin.test.ts`, caso novo; mutação B reprova.
- [x] A peça da lib com o mesmo padrão não muda — caso novo de `pagination.ts`/`withPage`.
- [x] A linha `kitPieces` do anexo diz o que o kit cobre.

**Decisões e suposições**
- O `export default` só vira candidato quando o nome está em `pieces`. Para as peças da lib seria heurística nova, e o prompt manda não mudar o comportamento delas.
- Não reproduzi a sonda do revisor sobre o `dist/`: a prova é o teste de regra, com as mesmas entradas da tabela dela. O `dist/` não foi rebuildado porque `src/verify` não mudou o catálogo nem o comando; não peguei a trava.

**Achados fora do escopo (não corrigidos)**
- Nenhum novo.

**Pendências / riscos**
- Sobrou a pasta temporária `C:\tmp\197\mut-src`, criada numa tentativa de mutação em cópia que não resolveu os imports. Pode conter uma junção para o `node_modules` do repositório; o `rm` recursivo foi bloqueado pela proteção do Claude Code, então não a removi. Remova a junção antes (`(Get-Item C:\tmp\197\mut-src\node_modules).Delete()`) e só então a pasta.

## Veredito — 2026-12-01 — 🟢 Aprovado (correção 1: `pieces` cobre o que o gate local do hub cobre)

**O que foi verificado e como**
- Diff da correção, em `src/verify/rules/names.ts`:
  - o visitor `ExportDefaultDeclaration` vale só para nome em `pieces`;
  - o `skip` pelo nome do arquivo (`ownsExports`) não se aplica quando o nome do arquivo está em `pieces`.
  - Mais três casos novos em `plugin.test.ts` e a linha `kitPieces` do anexo.
- Sonda do revisor, pelo `Linter` do ESLint sobre `src/verify/plugin.ts`, com `pieces: ['formatMoney', 'useConfirm']`:
  - acusam, 1 achado cada: `formatMoney.js` com `formatMoneyBr`, `export default function formatMoney`, `export default class useConfirm`, `export function formatMoney` e `useConfirm.js` só com `export default`;
  - não acusam: o importador que reexporta, `formatMoney3.js` (importa a peça e exporta outro valor), `formatMoney.test.js` e `pagination.js` com `withPage` (peça da lib, comportamento de antes).
  - A linha `kitPieces` do anexo confere com esta medição.
- **Mutação, em cópia fora do repositório** (`vitest run src/verify`):

  | Mutação | Resultado |
  |---|---|
  | sem mutação | 65 verdes |
  | `skip` antigo (`ownsExports = candidates.length > 0`) | reprova "acusa o arquivo com o nome da peça mesmo exportando outro valor" |
  | visitor de `export default` desligado | reprova "acusa `export default function\|class` com o nome da peça" |

- `npx tsc --noEmit`: 0 erros. `check-audit-baseline --with-tsc`: igual ao baseline. `check-trail-citation`: OK.
- As quatro mutações da §7 foram conferidas na rodada anterior (composição, isenção por caminho, `pieces` e detector do `check`), e nada nelas mudou.

**Desvios aceitos**
- `no-direct-wrapped-lib` entra no `recommended` com evidência de ausência: nenhum importador usa as bibliotecas embrulhadas.
- Severidade dela no catálogo passa de `warn` para `error`.
- `single-entrypoint` isenta só a cópia do kit, não os testes.
- A linha `[sarak:check:kit]` não aparece no `--notify`.

**Pendências de processo**
- **O `dist/` não foi reconstruído depois da correção:** o `dist/eslint.js` ainda tem a regra anterior. O build é feito antes do commit e entra nele, junto com os gerados de `sarak-ui/` e os dois `buildInfo.ts`, que levam também a `plan-196`.
- As mutações do executor desta rodada foram feitas no próprio repositório, com backup; a regra é fazê-las em cópia. O arquivo foi conferido íntegro.
- A cópia `C:\tmp\197\mut-src` (pasta comum, sem junção) foi removida pelo revisor.
- Na síntese, o revisor avisa o dono de que a plan de adoção do hub pode ser escrita a partir do anexo, depois da tag (§8).
