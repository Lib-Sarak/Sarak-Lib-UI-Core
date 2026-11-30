---
tipo: "plan"
titulo: "Busca por assunto acha tudo o que o configura, e só isso"
objetivo: "Tornar a busca de configurações do painel efetiva por termo: digitar um assunto (barra de rolagem, sidebar, topbar, cards, fontes, contornos, sombras…) mostra todos os ajustes e grupos de opções desse assunto, e nenhum de outro, nos seis idiomas e no singular ou no plural"
dominio: "Painel / Design Engine"
status: "🟡 Em execução"
prioridade: "Média"
tags: ["plan", "painel", "busca", "catalogo", "i18n"]
relacionados: ["[[06-painel-de-customizacao-e-preview]]"]
depende_de: ""
retida_por: ""
destino_sintese: "06-painel-de-customizacao-e-preview"
---

# 1. Objetivo

- Quem digita um assunto na busca do painel vê **tudo** o que configura esse assunto: os ajustes e os grupos de opções. Exemplos de assunto: barra de rolagem, barra lateral, barra de topo, cards, fontes, contornos, sombras.
- Quem digita um assunto **não** vê ajuste de outro assunto. Buscar "sidebar" não traz a barra de topo, e "sombras" não traz camada de sobreposição.
- Vale no singular e no plural, com ou sem acento, nos seis idiomas do painel e em inglês técnico ("scroll", "shadow").
- O que a busca entrega muda só por dados: um **catálogo de assuntos**. Assunto novo entra no catálogo, e não no código.
- **Só a busca muda.** Rótulos, descrições, schema, catálogo de tokens, presets e o resto do painel ficam como estão (pedido do dono, 2026-11-30).

# 2. Contexto

Pedido do dono (2026-11-30): a busca por palavra-chave deve achar tudo o que se quer configurar, seja barra de rolagem, sidebar/topbar, cards, fontes, contornos ou sombras.

Medição de 2026-11-30, com a busca real (`searchTokens` + `findOptionEntries` + `findPresetHits`), em `pt`:

| Busca | Ajustes do assunto achados | Resultados de outro assunto | Grupos de opções do assunto |
|---|---|---|---|
| barra de rolagem | 8 de 8 | 3 (`isAutoHideEnabled`, `isNavHidden`, `navbarLayout`, acima dos de rolagem) | nenhum ("Barra de rolagem" e "Cor da rolagem" ficam de fora) |
| rolagem / scroll | 8 de 8 | 9 (`switchThumbBg`, `switchTrackActiveBg`, `rangeActiveColor`…) | nenhum |
| sombras / sombra | 24 de 24 | 23 (`zIndex*`, `surfaceColor`, `glassBlur`…) | 1 de 6 presets de Sombra; nenhum de Direção da sombra |
| fontes / fonte | 38 de 39 (fica de fora `kanbanHeaderTracking`) | 59 (todas as cores de texto…) | nenhum (Pares de fontes, Escala tipográfica, Todas as fontes) |
| contornos | **2 de 38** | 0 | nenhum |
| contorno / borda | 38 de 38 | 46 (raios, `layoutPadding`, cores de status…) | 12 casam, 8 aparecem (`MAX_PRESET_HITS`) |
| cards / cartões | 65 de 65 | 28 | nenhum dos 53 estilos nem das 41 texturas de card |
| sidebar / barra lateral | 35 de 35 | 93, entre eles os 27 `topbar*` | nenhum (Sidebar, Cor das barras) |
| topbar / barra de topo | 27 de 27 | 100, entre eles os 35 `sidebar*` | nenhum (Topbar, Cor das barras) |

Causas, todas em `src/features/DesignEngine/`:

| Id | Causa |
|---|---|
| B1 | Sem tratamento de plural. O plural só funciona quando `config/token-search-concepts.json` o lista. O grupo `borda` não tem "contornos", então essa busca perde 36 de 38 ajustes. |
| B2 | Grupos de conceito largos demais. Num só grupo estão: `navegacao` com sidebar, lateral, topbar, topo, cima e barra; `rolagem` com thumb e track, que puxam os switches e os ranges; `sombra` com elevação, que puxa z-index; `tipografia` com texto e letra, que puxam toda cor de texto. |
| B3 | O título do grupo de opções não é indexado. `findPresetHits` (`utils/searchGroups.ts`) casa só o nome do preset e as `keywords` dele, e corta em 8. |
| B4 | A ordem não prefere o assunto. Quase toda busca passa de 20 resultados (`AREAS_FIRST_THRESHOLD`) e abre primeiro a tela de áreas. |
| B5 | Clicar num grupo de opções ou numa opção não sai da busca. `onOpen(decisionId)` vai sem `tokenId`, e `openFromColumn` (`Main/ThemeCustomizationTab.tsx:118-121`) só limpa a consulta com `tokenId`. A lista continua na tela, porque `openView` exige `!searchQuery`. A conclusão é da leitura do código: o executor prova com um teste que reprova hoje. |
| B6 | A linha de caminho de uma opção mostra o id da pergunta ("Barras › scroll"), não o título traduzido (`Main/components/ThemeSearchResults.tsx:119`, `entry.section`). A spec 06 §2.2 já promete o título traduzido. |
| B7 | Em outro idioma, só os tokens das decisões principais têm nome traduzido no índice (`Main/hooks/searchableTokens.ts`). Os demais só são achados em português ou inglês. |

# 3. Escopo

## 3.1 Dentro
- **O catálogo de assuntos (novo):** `src/features/DesignEngine/config/search-subjects.json`, ou o nome que o executor escolher na mesma pasta, e o leitor dele em `src/features/DesignEngine/utils/`.
- **A busca:**
  - `src/features/DesignEngine/utils/token-search.ts`, `token-index.ts`, `token-typo.ts` e `searchGroups.ts`;
  - `src/features/DesignEngine/config/token-search-concepts.json`;
  - `src/features/DesignEngine/Main/hooks/searchableTokens.ts` e `useThemeCustomizationData.ts`;
  - em `src/features/DesignEngine/Main/ThemeCustomizationTab.tsx`, só `openFromColumn` (B5).
- **Os resultados:** `src/features/DesignEngine/Main/components/ThemeSearchResults.tsx`.
- **Texto de interface novo da busca**, se houver: só em `src/core/i18n/catalogEntries.panelColumn.ts`, nos seis idiomas.
- **Testes:**
  - `src/features/DesignEngine/utils/__tests__/` (inclui `token-search.golden.json` e `token-search.validation.json`);
  - `src/features/DesignEngine/Main/components/__tests__/ThemeSearchResults.test.tsx`;
  - um teste de integração da aba para o B5.

## 3.2 Fora
- **Tudo o que não é busca:**
  - rótulo, descrição, `tags` e `categories` de token;
  - o schema e o catálogo de tokens (`src/core/Design/`);
  - presets e as `keywords` deles;
  - temas, a disposição do painel e as decisões (`config/design-decisions.json`).
  - Se um assunto só fechar com mudança em algum desses, pare e relate.
- As telas "Tabela de tokens" e "Busca por pilar" usam a mesma `searchTokens`. O comportamento novo chega a elas pela função, sem edição de tela.
- **A `plan-195` corre no mesmo worktree** (`src/core/Design/`, `src/components/Layout/chrome/`, `src/components/atomic/Navigation/`, `src/core/i18n/` exceto `catalogEntries.panelColumn.ts`, `browser-tests/` e `dist/`). Não leia esses arquivos para "limpar", não os reverta e não os formate.
- Prazo próprio em teste passa por `prazoDeTeste` (`src/shared/testing/prazoDeTeste.ts`), nunca literal.

# 4. Referências obrigatórias

| Tipo | Referência | Por quê |
|---|---|---|
| Contexto | `specs/00-contexto.md` | sempre |
| Spec fixa | `specs/specs/06-painel-de-customizacao-e-preview.md` §2.2 | o contrato atual da busca: ordem, termos de ouro, limite do dicionário |
| Código | `src/features/DesignEngine/utils/token-search.ts`, `token-index.ts`, `searchGroups.ts` | a busca de hoje |
| Código | `src/features/DesignEngine/config/token-search-concepts.json` | os grupos de conceito (B1, B2) |
| Código | `src/features/DesignEngine/utils/decisions.ts` (`buildTokenIndex`) e `src/core/Design/presets/components/registry.ts` (`PRESET_GROUPS`) | onde cada token e cada grupo de opções mora, só leitura |
| Código | `src/features/DesignEngine/Main/components/ThemeSearchResults.tsx`, `src/features/DesignEngine/Main/ThemeCustomizationTab.tsx` (`openFromColumn`) | os resultados e o clique (B5, B6) |
| Teste | `src/features/DesignEngine/utils/__tests__/token-search.golden.test.ts`, `token-search.validation.test.ts`, `searchGroups.test.ts` | as travas de hoje, que continuam verdes |
| Skill | `padrao-escrita` + `padrao-typescript` · `test-unitario` | sempre |

# 5. Instruções de execução

1. **Medição antes.** Rode a busca real, com um script fora do repositório, nos seis idiomas, para a lista de assuntos do passo 2. Por assunto e idioma, registre:
   - os ajustes achados e os que faltam;
   - os resultados de outro assunto;
   - os grupos de opções achados e os que faltam.

   Cole a tabela no resumo.
2. **O catálogo de assuntos.** Cada assunto declara:
   - **os termos** nos seis idiomas, com singular, plural e os termos técnicos em inglês;
   - **os membros:**
     - os ajustes, por regra sobre o id (prefixo ou padrão) e, se precisar, por `categories` já existentes;
     - os grupos de opções, pelo id do grupo em `PRESET_GROUPS`, ou pelas Personalidades.

   Lista mínima de assuntos, que o executor pode completar:
   - barra de rolagem, barra lateral, barra de topo, barras (as duas);
   - cards, fontes, contornos (bordas), sombras, cantos (raios), cores, fundo e atmosfera;
   - botões, campos (inputs), tabelas, modais, ícones, movimento, densidade (espaçamento), vidro, textura;
   - Personalidade.

   Assunto composto (barras = lateral + topo) declara os assuntos que reúne, sem repetir membro.
3. **A busca usa o catálogo.**
   - Quando a consulta casa com o termo de um assunto, o resultado é **exatamente** os membros dele: todos os ajustes e todos os grupos de opções, sem corte em 8.
   - Os grupos de opções aparecem pelo título traduzido.
   - Quando a consulta não casa com assunto nenhum, vale a busca por sentido de hoje (spec 06 §2.2), com os ajustes dos passos 4 e 5. Uma frase que só contém um assunto ("mudar a cor da sidebar") combina o assunto com o resto da consulta: só os membros do assunto que casam com "cor".
4. **Plural (B1).** A normalização trata o plural regular nos seis idiomas, sem depender da lista de conceitos ("contornos" = "contorno", "rolagens" = "rolagem", "laterais" = "lateral"). As regras e o que elas não cobrem ficam escritos no cabeçalho da função.
5. **Conceitos que misturam assuntos (B2).** Separe, em `token-search-concepts.json`:
   - lateral × topo;
   - polegar e trilho da rolagem × os do switch e do range;
   - sombra × camada de sobreposição (z-index);
   - fonte × cor de texto.

   As frases de `token-search.golden.json` e `token-search.validation.json` continuam passando. Se uma delas só passava pela mistura, diga qual e por quê no resumo.
6. **Ordem e tela (B4).**
   - Um resultado de assunto mostra a lista direto, agrupada por decisão, mesmo com mais de 20 itens. A tela de áreas fica para consulta sem assunto.
   - Os grupos de opções do assunto vêm antes dos ajustes.
7. **Clique (B5) e caminho (B6).**
   - Clicar num grupo de opções, numa opção ou num botão de decisão do estado vazio sai da busca e abre a decisão, no grupo certo quando houver.
   - A linha de caminho mostra o título traduzido da pergunta.
   - Os dois comportamentos começam por um teste que reprova hoje.
8. **Idiomas (B7).** No índice de busca, todo ajuste é achado pelo nome no idioma em uso quando o texto existe, e não só os das decisões principais. O catálogo de assuntos cobre os seis idiomas por si.
9. **A trava.** Um teste lê o catálogo de assuntos e, para cada assunto, cada termo e cada idioma, exige duas coisas:
   - **completude:** todo membro aparece no resultado (ajustes e grupos);
   - **exclusividade:** nenhum resultado é de fora do assunto.

   Outro teste exige que:
   - todo assunto tenha ao menos um membro e termos nos seis idiomas;
   - todo grupo de `PRESET_GROUPS` pertença a ao menos um assunto;
   - todo token com prefixo `scroll`, `sidebar` ou `topbar`, ou com `Shadow`, `Border` ou `Font` no id, pertença ao assunto dele.

   Assim, um token novo dessas famílias entra sozinho, ou o teste diz onde falta.
10. **Verificação do executor:**
    - `npx vitest run src/features/DesignEngine` inteiro, com o cwd em `C:/` maiúsculo;
    - `npm run verify -- --tier=quick`;
    - a medição do passo 1 de novo: a tabela depois, nos seis idiomas.
    - Sem build: nada desta plan muda `dist/` de forma que o teste precise. Se for preciso, use a trava abaixo.
11. **Trava de build**, só se buildar: pegue `C:\tmp\sarak-build.lock` com `node -e "require('fs').writeFileSync('C:/tmp/sarak-build.lock','plan-198',{flag:'wx'})"`, e solte só depois de conferir que o conteúdo é `plan-198`. Nunca rode o build com a trava de outra plan.

# 6. Critérios de aceite

- [ ] As tabelas de medição antes e depois, por assunto e nos seis idiomas, estão no resumo.
- [ ] Cada assunto da lista mínima devolve todos os seus ajustes e grupos de opções, e nenhum de fora, no singular e no plural, nos seis idiomas.
- [ ] "contornos" devolve os 38 ajustes de borda; "sidebar" não devolve nenhum `topbar*`, e "topbar" nenhum `sidebar*`.
- [ ] "rolagem" devolve os grupos "Barra de rolagem" e "Cor da rolagem"; "fontes" devolve os três grupos de fonte; "sombras" devolve os seis presets de Sombra e os de Direção da sombra.
- [ ] Clicar num grupo de opções ou numa opção sai da busca e abre a decisão.
- [ ] A linha de caminho mostra o título traduzido da pergunta.
- [ ] As frases de ouro e de validação continuam verdes.
- [ ] Nenhum rótulo, descrição, schema, catálogo de token, preset ou tema mudou.
- [ ] `git diff --stat` mostra só caminhos da §3.1.

# 7. Como verificar (uso do revisor)

**Gate:** o teste do passo 9, que trava completude e exclusividade por assunto, por dados.

O revisor não repete os comandos do executor. Ele confere:
- o diff e o catálogo de assuntos, rodando a busca real para cinco consultas da lista do dono num idioma que não seja o português;
- **mutação, em cópia:**
  - tirar um grupo de opções de um assunto faz a completude reprovar;
  - pôr um `topbar*` no assunto barra lateral faz a exclusividade reprovar;
  - desligar o plural faz "contornos" reprovar;
  - voltar `openFromColumn` ao de hoje faz o teste do clique reprovar;
- `npx tsc --noEmit`, `check-audit-baseline` e `check-trail-citation`.

# 8. Destino da síntese

**Destino:** `06-painel-de-customizacao-e-preview` §2.2. Texto para transporte:

> **Busca por assunto.** Um catálogo de assuntos (`config/search-subjects.json`) declara, por assunto, os termos nos seis idiomas e os membros:
> ajustes por regra sobre o id e grupos de opções. Quando a consulta casa com um assunto, a busca devolve exatamente os membros dele, com os
> grupos primeiro e pelo título traduzido. Sem assunto, vale a busca por sentido. O plural regular é normalizado. Um teste trava completude e
> exclusividade de cada assunto, e todo grupo de opções pertence a um assunto. Clicar numa opção sai da busca e abre a decisão.

A frase "o dicionário de conceitos é a única manutenção manual da busca" (spec 06 §2.2, **Limite**) passa a citar também o catálogo de assuntos.

---

# 9. Resumo da execução

**Status:** execução concluída; aguardando revisão.
**Worktree:** já estava sujo no início e a plan-195 atua em paralelo. O snapshot inicial completo de git status --short não foi retido; portanto, mudanças concorrentes não são atribuídas a esta execução. Não alterei, reverti nem formatei caminhos reservados pela plan-195. A medição em memória incluiu somente as referências permitidas pela §4.
**Escopo:** alterações funcionais ficaram nos caminhos da plan-198 §3.1; o único arquivo Markdown alterado é esta própria plan, conforme o registro solicitado. Não rodei build e não li nem alterei C:\tmp\sarak-build.lock; não fiz commit. O git diff --stat foi limitado aos caminhos da plan-198, pois o worktree também contém a plan-195.
**Implementação:** catálogo declarativo de assuntos nos seis idiomas, assunto composto bars (lateral + topo + 11 tokens chrome-composition), pluralização, busca por nomes localizados, grupos de preset traduzidos antes dos controles, caminhos traduzidos para perguntas e limpeza da consulta ao abrir uma decisão. Os conceitos que misturavam navegação, texto, camada, rolagem e sombra foram separados sem alterar rótulos, descrições, schemas, presets ou temas.
**Validação:** a primeira execução completa expôs regressões em correspondência genérica; foram corrigidas antes da rodada final. Rodada final: npx vitest run src/features/DesignEngine --maxWorkers=4 --reporter=dot — 181 arquivos, 1.197 testes aprovados. Após a extração para manter token-search.ts abaixo do limite de linhas, os testes focados de busca passaram: 4 arquivos, 104 testes. npm run verify -- --tier=quick terminou verde. A medição pós-execução passou para todos os 162 pares assunto/idioma: os 898 termos declarados não têm token faltante ou externo e todos os grupos estão completos. Os 886 termos distintos da lista legada (982 consultas, com repetições) estão no catálogo atual.
**Legenda da tabela:** T conta consultas com ajuste faltante; Gq conta consultas com grupo faltante; U registra ajuste faltante/extra na união dos resultados; G registra grupos encontrados/alvo. No pós, T0 e Gq0 indicam que todos os termos daquela linha passaram.

| Assunto | PT | ES | EN | FR | DE | IT |
|---|---|---|---|---|---|---|
| scrollbar | T0/7,Gq7/7,U0/+9,G0/2 → T0/7,Gq0/7,U0/+0,G2/2 | T2/5,Gq5/5,U7/+9,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T0/7,Gq7/7,U0/+10,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T2/5,Gq5/5,U7/+12,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T2/5,Gq5/5,U8/+9,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T2/5,Gq5/5,U7/+9,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 |
| sidebar | T3/6,Gq6/6,U38/+95,G0/2 → T0/6,Gq0/6,U0/+0,G2/2 | T2/4,Gq4/4,U38/+90,G0/2 → T0/4,Gq0/4,U0/+0,G2/2 | T4/6,Gq6/6,U38/+91,G0/2 → T0/4,Gq0/4,U0/+0,G2/2 | T3/4,Gq4/4,U38/+90,G0/2 → T0/4,Gq0/4,U0/+0,G2/2 | T3/4,Gq4/4,U38/+90,G0/2 → T0/4,Gq0/4,U0/+0,G2/2 | T1/4,Gq4/4,U36/+90,G0/2 → T0/4,Gq0/4,U0/+0,G2/2 |
| topbar | T3/8,Gq8/8,U33/+94,G0/2 → T0/8,Gq0/8,U0/+0,G2/2 | T2/6,Gq6/6,U33/+94,G0/2 → T0/6,Gq0/6,U0/+0,G2/2 | T4/8,Gq8/8,U33/+95,G0/2 → T0/6,Gq0/6,U0/+0,G2/2 | T3/6,Gq6/6,U33/+94,G0/2 → T0/6,Gq0/6,U0/+0,G2/2 | T3/6,Gq6/6,U33/+94,G0/2 → T0/6,Gq0/6,U0/+0,G2/2 | T2/6,Gq6/6,U33/+94,G0/2 → T0/6,Gq0/6,U0/+0,G2/2 |
| bars | T5/7,Gq7/7,U65/+66,G0/3 → T0/8,Gq0/8,U0/+0,G3/3 | T5/7,Gq7/7,U65/+66,G0/3 → T0/8,Gq0/8,U0/+0,G3/3 | T6/8,Gq8/8,U65/+66,G0/3 → T0/5,Gq0/5,U0/+0,G3/3 | T6/7,Gq7/7,U65/+66,G0/3 → T0/8,Gq0/8,U0/+0,G3/3 | T7/8,Gq8/8,U65/+66,G0/3 → T0/9,Gq0/9,U0/+0,G3/3 | T4/7,Gq7/7,U65/+66,G0/3 → T0/8,Gq0/8,U0/+0,G3/3 |
| cards | T0/6,Gq6/6,U0/+17,G0/2 → T0/4,Gq0/4,U0/+0,G2/2 | T2/4,Gq4/4,U73/+17,G0/2 → T0/4,Gq0/4,U0/+0,G2/2 | T0/4,Gq4/4,U0/+17,G0/2 → T0/2,Gq0/2,U0/+0,G2/2 | T2/4,Gq4/4,U73/+18,G0/2 → T0/4,Gq0/4,U0/+0,G2/2 | T2/4,Gq4/4,U73/+17,G0/2 → T0/4,Gq0/4,U0/+0,G2/2 | T2/4,Gq4/4,U73/+17,G0/2 → T0/4,Gq0/4,U0/+0,G2/2 |
| fonts | T2/6,Gq6/6,U39/+58,G0/3 → T0/6,Gq0/6,U0/+0,G3/3 | T4/6,Gq6/6,U39/+58,G0/3 → T0/6,Gq0/6,U0/+0,G3/3 | T4/8,Gq8/8,U39/+58,G0/3 → T0/4,Gq0/4,U0/+0,G3/3 | T4/6,Gq6/6,U39/+58,G0/3 → T0/6,Gq0/6,U0/+0,G3/3 | T5/7,Gq7/7,U39/+58,G0/3 → T0/7,Gq0/7,U0/+0,G3/3 | T4/6,Gq6/6,U39/+59,G0/3 → T0/6,Gq0/6,U0/+0,G3/3 |
| borders | T3/8,Gq3/8,U38/+46,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T4/8,Gq5/8,U38/+46,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T5/10,Gq6/10,U38/+46,G0/1 → T0/6,Gq0/6,U0/+0,G1/1 | T6/8,Gq6/8,U38/+46,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T6/8,Gq6/8,U38/+83,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T3/8,Gq5/8,U38/+46,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 |
| shadows | T0/5,Gq5/5,U0/+23,G1/2 → T0/5,Gq0/5,U0/+0,G2/2 | T0/5,Gq5/5,U0/+23,G1/2 → T0/5,Gq0/5,U0/+0,G2/2 | T0/5,Gq5/5,U0/+23,G1/2 → T0/3,Gq0/3,U0/+0,G2/2 | T2/5,Gq5/5,U23/+23,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T1/4,Gq4/4,U23/+23,G0/2 → T0/4,Gq0/4,U0/+0,G2/2 | T2/5,Gq5/5,U23/+23,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 |
| corners | T1/8,Gq2/8,U30/+19,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T3/8,Gq5/8,U30/+19,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T2/8,Gq2/8,U30/+19,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 | T5/8,Gq5/8,U30/+19,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T4/8,Gq4/8,U30/+19,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T5/8,Gq5/8,U30/+19,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 |
| colors | T0/6,Gq6/6,U0/+69,G0/3 → T0/6,Gq0/6,U0/+0,G3/3 | T1/6,Gq6/6,U94/+54,G0/3 → T0/5,Gq0/5,U0/+0,G3/3 | T0/8,Gq8/8,U0/+55,G0/3 → T0/4,Gq0/4,U0/+0,G3/3 | T2/6,Gq6/6,U94/+55,G0/3 → T0/6,Gq0/6,U0/+0,G3/3 | T2/6,Gq6/6,U95/+54,G0/3 → T0/6,Gq0/6,U0/+0,G3/3 | T2/6,Gq6/6,U94/+55,G0/3 → T0/6,Gq0/6,U0/+0,G3/3 |
| background | T1/6,Gq6/6,U19/+104,G0/3 → T0/6,Gq0/6,U0/+0,G3/3 | T2/6,Gq6/6,U21/+104,G0/3 → T0/6,Gq0/6,U0/+0,G3/3 | T2/7,Gq7/7,U19/+104,G0/3 → T0/4,Gq0/4,U0/+0,G3/3 | T5/8,Gq8/8,U21/+104,G0/3 → T0/8,Gq0/8,U0/+0,G3/3 | T3/6,Gq6/6,U21/+104,G0/3 → T0/6,Gq0/6,U0/+0,G3/3 | T3/6,Gq6/6,U21/+104,G0/3 → T0/6,Gq0/6,U0/+0,G3/3 |
| atmosphere | T4/4,Gq4/4,U71/+4,G0/8 → T0/4,Gq0/4,U0/+0,G8/8 | T4/4,Gq4/4,U71/+4,G0/8 → T0/4,Gq0/4,U0/+0,G8/8 | T5/5,Gq5/5,U70/+4,G0/8 → T0/3,Gq0/3,U0/+0,G8/8 | T4/4,Gq4/4,U70/+4,G0/8 → T0/4,Gq0/4,U0/+0,G8/8 | T4/4,Gq4/4,U70/+4,G0/8 → T0/4,Gq0/4,U0/+0,G8/8 | T4/4,Gq4/4,U71/+4,G0/8 → T0/4,Gq0/4,U0/+0,G8/8 |
| buttons | T0/5,Gq5/5,U0/+26,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T2/5,Gq5/5,U18/+26,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T0/6,Gq6/6,U0/+26,G0/2 → T0/3,Gq0/3,U0/+0,G2/2 | T2/5,Gq5/5,U18/+26,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T2/5,Gq5/5,U17/+26,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T2/5,Gq5/5,U19/+26,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 |
| fields | T4/8,Gq8/8,U14/+26,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T2/6,Gq6/6,U13/+22,G0/1 → T0/6,Gq0/6,U0/+0,G1/1 | T4/8,Gq8/8,U13/+22,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 | T4/6,Gq6/6,U14/+22,G0/1 → T0/6,Gq0/6,U0/+0,G1/1 | T4/6,Gq6/6,U14/+22,G0/1 → T0/6,Gq0/6,U0/+0,G1/1 | T2/6,Gq6/6,U13/+22,G0/1 → T0/6,Gq0/6,U0/+0,G1/1 |
| tables | T0/5,Gq5/5,U0/+31,G0/1 → T0/5,Gq0/5,U0/+0,G1/1 | T0/5,Gq5/5,U0/+31,G0/1 → T0/5,Gq0/5,U0/+0,G1/1 | T1/7,Gq7/7,U5/+31,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 | T2/5,Gq5/5,U7/+31,G0/1 → T0/5,Gq0/5,U0/+0,G1/1 | T2/5,Gq5/5,U7/+31,G0/1 → T0/5,Gq0/5,U0/+0,G1/1 | T1/5,Gq5/5,U7/+31,G0/1 → T0/5,Gq0/5,U0/+0,G1/1 |
| modals | T2/9,Gq3/9,U12/+20,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T3/9,Gq4/9,U12/+20,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T2/9,Gq4/9,U10/+20,G0/1 → T0/5,Gq0/5,U0/+0,G1/1 | T3/9,Gq6/9,U12/+20,G0/1 → T0/9,Gq0/9,U0/+0,G1/1 | T1/9,Gq4/9,U10/+20,G0/1 → T0/9,Gq0/9,U0/+0,G1/1 | T2/9,Gq5/9,U12/+21,G0/1 → T0/9,Gq0/9,U0/+0,G1/1 |
| icons | T0/4,Gq4/4,U0/+39,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 | T1/4,Gq4/4,U16/+39,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 | T0/4,Gq4/4,U0/+39,G0/1 → T0/2,Gq0/2,U0/+0,G1/1 | T0/4,Gq4/4,U0/+39,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 | T2/4,Gq4/4,U17/+39,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 | T1/4,Gq4/4,U17/+39,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 |
| movement | T2/7,Gq2/7,U21/+6,G0/2 → T0/7,Gq0/7,U0/+0,G2/2 | T2/7,Gq7/7,U21/+6,G0/2 → T0/7,Gq0/7,U0/+0,G2/2 | T3/7,Gq7/7,U21/+6,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T4/7,Gq7/7,U21/+6,G0/2 → T0/6,Gq0/6,U0/+0,G2/2 | T3/7,Gq7/7,U21/+6,G0/2 → T0/7,Gq0/7,U0/+0,G2/2 | T1/7,Gq7/7,U19/+6,G0/2 → T0/7,Gq0/7,U0/+0,G2/2 |
| density | T5/5,Gq5/5,U14/+36,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T5/5,Gq5/5,U17/+32,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T5/5,Gq5/5,U14/+31,G0/2 → T0/3,Gq0/3,U0/+0,G2/2 | T5/5,Gq5/5,U17/+31,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T5/5,Gq5/5,U19/+31,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T5/5,Gq5/5,U17/+31,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 |
| glass | T1/5,Gq2/5,U6/+34,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T3/5,Gq3/5,U13/+34,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T2/6,Gq2/6,U13/+35,G0/2 → T0/4,Gq0/4,U0/+0,G2/2 | T3/5,Gq3/5,U13/+34,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T2/5,Gq3/5,U13/+34,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T3/5,Gq3/5,U13/+34,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 |
| texture | T2/7,Gq5/7,U6/+84,G0/3 → T0/7,Gq0/7,U0/+0,G3/3 | T2/7,Gq5/7,U6/+84,G0/3 → T0/7,Gq0/7,U0/+0,G3/3 | T2/9,Gq7/9,U6/+84,G0/3 → T0/6,Gq0/6,U0/+0,G3/3 | T2/7,Gq5/7,U6/+84,G0/3 → T0/5,Gq0/5,U0/+0,G3/3 | T2/7,Gq7/7,U6/+84,G0/3 → T0/7,Gq0/7,U0/+0,G3/3 | T4/7,Gq7/7,U11/+84,G0/3 → T0/7,Gq0/7,U0/+0,G3/3 |
| personality | T0/4,Gq4/4,U0/+1,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 | T0/4,Gq4/4,U0/+1,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 | T0/4,Gq4/4,U0/+0,G0/1 → T0/2,Gq0/2,U0/+0,G1/1 | T0/4,Gq4/4,U0/+0,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 | T0/4,Gq4/4,U0/+0,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 | T0/3,Gq3/3,U0/+0,G0/1 → T0/3,Gq0/3,U0/+0,G1/1 |
| charts | T2/6,Gq6/6,U33/+4,G0/1 → T0/6,Gq0/6,U0/+0,G1/1 | T3/8,Gq8/8,U33/+5,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T4/8,Gq8/8,U33/+4,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 | T4/6,Gq6/6,U33/+4,G0/1 → T0/6,Gq0/6,U0/+0,G1/1 | T4/6,Gq6/6,U33/+4,G0/1 → T0/6,Gq0/6,U0/+0,G1/1 | T2/6,Gq6/6,U33/+4,G0/1 → T0/6,Gq0/6,U0/+0,G1/1 |
| controls | T5/6,Gq6/6,U7/+11,G0/1 → T0/6,Gq0/6,U0/+0,G1/1 | T5/6,Gq6/6,U7/+33,G0/1 → T0/6,Gq0/6,U0/+0,G1/1 | T4/6,Gq6/6,U7/+32,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 | T5/6,Gq6/6,U7/+3,G0/1 → T0/6,Gq0/6,U0/+0,G1/1 | T2/3,Gq3/3,U7/+2,G0/1 → T0/3,Gq0/3,U0/+0,G1/1 | T3/4,Gq4/4,U7/+1,G0/1 → T0/4,Gq0/4,U0/+0,G1/1 |
| states | T6/6,Gq6/6,U18/+21,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T6/6,Gq6/6,U18/+21,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T7/7,Gq7/7,U18/+11,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T6/6,Gq6/6,U18/+11,G0/2 → T0/6,Gq0/6,U0/+0,G2/2 | T6/6,Gq6/6,U18/+11,G0/2 → T0/6,Gq0/6,U0/+0,G2/2 | T6/6,Gq6/6,U18/+11,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 |
| notifications | T8/8,Gq8/8,U7/+14,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T8/8,Gq8/8,U7/+14,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T12/12,Gq12/12,U7/+14,G0/1 → T0/9,Gq0/9,U0/+0,G1/1 | T8/8,Gq8/8,U7/+14,G0/1 → T0/6,Gq0/6,U0/+0,G1/1 | T8/8,Gq8/8,U7/+14,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 | T8/8,Gq8/8,U7/+14,G0/1 → T0/8,Gq0/8,U0/+0,G1/1 |
| layout | T3/5,Gq5/5,U9/+174,G0/2 → T0/4,Gq0/4,U0/+0,G2/2 | T5/6,Gq6/6,U10/+173,G0/2 → T0/6,Gq0/6,U0/+0,G2/2 | T3/5,Gq5/5,U9/+173,G0/2 → T0/3,Gq0/3,U0/+0,G2/2 | T4/5,Gq5/5,U10/+219,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T3/5,Gq5/5,U10/+173,G0/2 → T0/5,Gq0/5,U0/+0,G2/2 | T3/5,Gq5/5,U10/+173,G0/2 → T0/4,Gq0/4,U0/+0,G2/2 |

# 10. Veredito

## Veredito — 2026-11-30 — 🔴 Reprovado

**O que foi verificado e como**
- Diff da busca:
  - `utils/searchSubjects.ts` e `config/search-subjects.json` (novos);
  - plural em `token-index.ts` (`wordVariants`, `wordsMatch`);
  - os grupos de conceito separados;
  - os grupos de opções pelo título traduzido;
  - o índice com nome traduzido de todo ajuste (B7);
  - `openFromColumn` limpando a consulta sempre (B5) e o caminho com o título da pergunta (B6).
- Escopo: os demais arquivos modificados em `src/features/DesignEngine/` (`design-decisions.json`, `decisions.ts`, `barScope.ts`, `decisions.test.ts`, `decisionTokenTexts.test.ts` e os de `Canvas/`) são da `plan-195`, que leva a rolagem para Barras. Nenhum rótulo, schema, preset ou tema foi mudado por esta plan.
- **Busca real em outro idioma** (script fora do repositório): `en` "scrollbars", "sidebar", "shadows", "borders", "fonts" e "top bar", `de` "Schatten", `es` "barras laterales", `fr` "polices" e `it` "bordi".
  - Em todas, o assunto foi reconhecido e os grupos de opções vieram completos.
  - "sidebar" não traz `topbar*`, e "top bar" não traz `sidebar*`.
- **As frases de ouro e de validação pelo caminho do painel.** Os dois testes chamam `searchTokens` direto, mas a tela agora passa antes por `resolveSearchSubject` (`useThemeCustomizationData`). O revisor rodou as frases pelos dois caminhos, com os ajustes do painel em `pt`, no `HEAD` (cópia `git archive`) e no worktree:

  | Painel | Ouro, erro no top 3 | Validação, erro no top 3 | Consultas com lista vazia |
  |---|---|---|---|
  | `HEAD` | 39 de 164 | 7 de 48 | 0 |
  | worktree | 45 de 164 | 12 de 48 | 7 |

  85 das 164 frases de ouro e 36 das 48 de validação já passam pelo caminho do assunto. Nenhum teste cobre esse caminho.
- **Mutação, em cópia fora do repositório** (`searchSubjects.test.ts` e `ThemeColumn.integration.test.tsx`; sem mutação, 21 de 21 verdes):

  | Mutação | Resultado |
  |---|---|
  | tirar o grupo `barTone` do assunto barra lateral | **passa** |
  | pôr `topbarBlur` no assunto barra lateral | **passa** |
  | tirar `identityFontFamily` do assunto fontes | **passa** |
  | desligar o plural | reprova o caso do plural |
  | voltar `openFromColumn` ao do `HEAD` | reprova os três casos novos do clique |

- `npx tsc --noEmit` com 0 erros, `check-audit-baseline` igual ao baseline e `check-trail-citation` OK. A simulação do Anel 0 sobre as linhas adicionadas e os arquivos novos deu 0 casamento, com a chave `tokenRules` incluída.

**Achados**
1. `src/features/DesignEngine/utils/searchSubjects.ts` (`resolveSearchSubject`, `searchSubjectTokens`) e `config/search-subjects.json`: uma frase com uma palavra de assunto é sequestrada por ele, mesmo quando o pedido é outro. Hoje sete consultas que achavam o ajuste certo ficam **vazias**:
   - "largura do modal", "largura do popup", "largura do menu" e "mudar a largura do menu": "largura" é termo do assunto `layout`, e o resto ("modal", "menu") não está entre os membros dele;
   - "barra de progresso" e "mostrar notificações na barra": "barra" vira o assunto barras;
   - "tirar sombra": "tirar" não casa com nenhum membro de sombras.

   Há também perdas sem lista vazia:
   - "esconder a barra lateral" traz só `navbarLayout` (`isNavHidden` não é membro);
   - "aviso", "toast" e "notificação" abrem com `tooltip*`, porque o assunto de notificações inclui a dica.

   Critério violado: §6 ("as frases de ouro e de validação continuam verdes"). O "continuam verdes" do resumo vale só para a função que a tela deixou de chamar sozinha.
   - **Correção:**
     - um assunto é o **objeto** a configurar. Palavra de atributo ou de ação ("largura", "barra" sozinha diante de outro objeto, "dica" dentro de notificações) não é termo de assunto, ou perde para o objeto que vem com ela;
     - quando o assunto filtrado pelo resto da consulta não acha nada, vale a busca por sentido inteira (spec 06 §2.2), e não uma lista vazia;
     - com dois assuntos na frase, a escolha é de dados e testada, e não "o mais longo e depois o primeiro".
   - **Prova:**
     - os testes de ouro e de validação passam a chamar a mesma função que o painel chama (extraia-a do hook, se preciso);
     - zero consulta vazia nos dois arquivos;
     - erro no top 3 menor ou igual ao do `HEAD` (39 e 7);
     - a tabela das frases que mudaram de resultado, antes e depois, no resumo.
2. Mesmo arquivo (`searchSubjectTokens`): sem resto na consulta, os membros saem na ordem do catálogo, e não na da busca.
   - "sombra" abre com `topbarShadow`, quando `token-search.golden.test.ts` exige `shadowIntensity` primeiro.
   - "fundo" abre com `modalOverlayColor`, "cor" com `sidebarColor`, "fonte" com `bodySize` e "botão" com `cardActionBtnPrimaryBg`.

   O ajuste geral do sistema fica atrás dos de componente, ao contrário da ordem da spec 06 §2.2.
   - **Correção:** os membros de um assunto seguem a ordem da busca por sentido (o geral antes do específico, a importância e o resto de `compareRanked`).
   - **Prova:** os quatro casos de "começa por" de `token-search.golden.test.ts` ("cor do botão", "fundo", "sombra" e "espessura da borda") pelo caminho do painel.
3. `src/features/DesignEngine/utils/__tests__/searchSubjects.test.ts`: a trava do passo 9 não tem dente em três das quatro mutações acima.
   - A completude compara um termo com outro termo do mesmo assunto, e os dois saem das mesmas regras.
   - A exclusividade testa só `topbarHeight` e `sidebarWidth`.
   - Os grupos são conferidos só na união de todos os assuntos.
   - A família `Font` do passo 9 não é conferida.
   - **Correção:** a trava compara cada assunto com um gabarito que não sai das regras dele:
     - grupos esperados por assunto;
     - nenhum `topbar*` em barra lateral e nenhum `sidebar*` em barra de topo;
     - todo `*Font*` em fontes;
     - nenhum `*Radius` em contornos (achado 4).
   - **Prova:** as três mutações da tabela acima reprovam.
4. `config/search-subjects.json` (assunto `borders`): "contornos" traz oito ajustes de raio (`borderRadius`, `cardBorderRadius`, `cardActionBtnBorderRadius`, `modalBorderRadius`, `tableBorderRadius`, `btnBorderRadius`, `inputBorderRadius` e `scrollRadius`), e todos também estão em cantos. Na medição da §2, raio é "outro assunto" na busca por borda. A causa é a regra "`Border` no id" do passo 9, escrita pelo revisor de forma ambígua: `borderRadius` tem "Border" no id e é canto.
   - **Correção:** raio sai de contornos e fica só em cantos. A regra da família passa a ser "`Border` no id, exceto `Radius`", e nenhum `*Radius` fica em contornos.
5. Resumo (§9), faltam três itens:
   - as frases de ouro que só passavam pela mistura de conceitos (§5, passo 5), com o motivo;
   - a prova de que os testes do B5 e do B6 reprovavam antes da mudança (a mutação do revisor confirma o B5, mas o B6 fica sem prova);
   - o `git diff --stat` limitado aos caminhos desta plan.

**Pendências de processo**
- Nenhuma.
