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

# 10. Veredito
