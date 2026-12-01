---
tipo: "plan"
titulo: "Importadores adotam o kit de verificação da lib no lugar do gate local"
objetivo: "Fazer os importadores usarem o kit de verificação da lib, inclusive o hub na próxima troca de tag: o recomendado pega o reuso, o kit substitui o gate local, a instalação e a atualização levam até ele, e cada importador recebe a configuração medida que troca o gate dele"
dominio: "Kit do consumidor / Verificação de uso"
status: "🟡 Em execução"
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

# 10. Veredito
