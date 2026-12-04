---
tipo: "plan"
titulo: "Frase vaga volta a abrir o token geral"
objetivo: "Corrigir a regressão da busca por assunto: as frases vagas de `token-search.geral.test.ts` voltam a abrir o ajuste geral do grupo (borderWidth, motionDurationNormal, borderRadius, mode), sem perder o que a busca por assunto entrega"
dominio: "Painel / Design Engine"
status: "🟢 Aprovado"
prioridade: "Alta"
tags: ["plan", "painel", "busca", "regressao", "release"]
relacionados: ["[[06-painel-de-customizacao-e-preview]]"]
depende_de: ""
retida_por: ""
destino_sintese: "06-painel-de-customizacao-e-preview"
---

# 1. Objetivo

- As quatro frases que reprovam em `src/features/DesignEngine/utils/__tests__/token-search.geral.test.ts` voltam a abrir o ajuste geral:

  | Frase | Esperado | Hoje |
  |---|---|---|
  | quero bordas mais grossas | `borderWidth` | `chartThickness` |
  | velocidade das animações | `motionDurationNormal` | `chatAnimationSpeed` |
  | deixar os cantos mais retos | `borderRadius` | `btnBorderRadius` |
  | como deixo o site escuro | `mode` | `bgGradientMode` |

- A busca por assunto continua igual: completude e exclusividade por assunto, plural, os seis idiomas e o clique que sai da busca.
- **Esta plan segura a `9.0.0-rc.2`.** O `npm version` reprova no `preversion` por estes 4 testes.

# 2. Contexto

Em 2026-12-03, o `npm version prerelease --preid=rc` reprovou no `gates:full`: 4 de 7.688 testes falharam, todos neste arquivo.

O revisor rodou o arquivo em cópias fora do repositório:

| Commit | Resultado |
|---|---|
| `72e8558d` (antes da busca por assunto) | 6 de 6 verdes |
| `ac9adff8` (a busca por assunto) | 4 de 6 reprovam, os mesmos de hoje |

Nada mexeu na busca depois de `ac9adff8`. A regressão entrou com a busca por assunto. A spec 06 §2.2 promete as duas coisas: o assunto devolve os membros dele, e a frase vaga abre o geral antes do específico.

Os 2 casos que continuam verdes ("arredondamento da tabela" → `tableBorderRadius` e "velocidade de digitação do chat" → `chatAnimationSpeed`) também ficam verdes ao fim.

# 3. Escopo

## 3.1 Dentro
- `src/features/DesignEngine/utils/token-search.ts`, `token-index.ts`, `token-typo.ts`, `searchGroups.ts` e o leitor do catálogo de assuntos na mesma pasta.
- `src/features/DesignEngine/config/token-search-concepts.json` e o catálogo de assuntos em `src/features/DesignEngine/config/`.
- Testes novos ou ajustados em `src/features/DesignEngine/utils/__tests__/`, **exceto** `token-search.geral.test.ts`, que é a trava e não muda.

## 3.2 Fora
- Rótulo, descrição, `tags` e `categories` de token, o schema e o catálogo de tokens (`src/core/Design/`), presets, temas e `config/design-decisions.json`. Se a correção só fechar mexendo num deles, pare e relate.
- `dist/`, `sarak-ui/`, `sarak-dev/` e os dois `buildInfo.ts`: quem os regenera é o `npm version`. **Não rode build.**
- O item #7 do backlog (os sinônimos "hint" e "profundidade") não entra, salvo pedido do dono.

# 4. Referências obrigatórias

| Tipo | Referência | Por quê |
|---|---|---|
| Contexto | `specs/00-contexto.md` | sempre |
| Spec fixa | `specs/specs/06-painel-de-customizacao-e-preview.md` §2.2 | a ordem prometida: assunto, geral antes do específico |
| Código | `src/features/DesignEngine/utils/token-search.ts` | onde o assunto e a ordem se encontram |
| Teste | `src/features/DesignEngine/utils/__tests__/token-search.geral.test.ts` | a trava que reprova hoje |
| Teste | os testes de assunto, de ouro (`token-search.golden.json`) e de validação (`token-search.validation.json`) | continuam verdes |
| Skill | `padrao-escrita` + `padrao-typescript` · `test-unitario` | sempre |

# 5. Instruções de execução

1. **Diagnóstico.** Para cada uma das 4 frases, mostre no resumo:
   - qual assunto ou conceito a frase casa hoje;
   - a lista de candidatos e a pontuação dos 5 primeiros;
   - por que o específico vence o geral.
2. **Correção na causa.** O critério "geral antes do específico" vale também dentro do resultado de um assunto e de uma frase que combina assunto e resto. Se o dado do token não basta para dizer qual é o geral, use o que a busca por assunto já usa para isso, e escreva a regra no cabeçalho da função.
   - Não use lista de ids na busca, nem caso especial por frase.
3. **Prova.**
   - `token-search.geral.test.ts` verde, sem mudar uma linha dele.
   - Um caso novo, com frase diferente das quatro, que reprove antes da correção, para a regra e não só para estas frases.
   - A mutação que desfaz a correção reprova o arquivo da trava.
4. **Verificação do executor:**
   - `npx vitest run src/features/DesignEngine` **inteiro**, com o cwd em `C:/` maiúsculo e `--reporter=json`. Cole no resumo o número de arquivos e de testes, e confirme que `token-search.geral.test.ts` está entre os arquivos rodados.
   - `npm run verify -- --tier=quick`.

# 6. Critérios de aceite

- [ ] As 4 frases da §1 abrem o token geral, e os 2 casos do específico seguem verdes.
- [ ] Os testes de assunto, ouro e validação seguem verdes.
- [ ] O caso novo da regra reprova sem a correção e passa com ela.
- [ ] Nenhum arquivo fora da §3.1 mudou, e `dist/` não foi regenerado.

# 7. Como verificar (uso do revisor)

**Gate:** `token-search.geral.test.ts`, que já existe e reprova hoje.

O revisor não repete os comandos do executor. Ele confere:
- o diff e o diagnóstico do passo 1;
- a busca real, para 3 assuntos da busca por assunto e para as 4 frases, num idioma além do português;
- **mutação, em cópia fora do repositório:** desfazer a correção reprova a trava e o caso novo.

Depois do 🟢, o dono faz o commit e roda de novo o `npm version prerelease --preid=rc`.

---

## Resumo da execução — 2026-12-03

**Resultado:** Concluído com pendências (1 teste fora do escopo estourou o tempo na rodada completa; passa sozinho)

**Estado do worktree ao iniciar**
(limpo)

A plan chegou com `status: "🔴 Pendente"`. Pela §2 de `00-prompt-executor`, não movi o status.

**Diagnóstico (passo 1), medido no `HEAD` antes da edição**

Legenda: `min`/`sum` são o menor nível e a soma dos níveis de casamento (3 palavra no nome ou categoria, 2 conceito no nome, 1 fora do nome); `imp` é a importância; `G` marca o token geral. Nas quatro, os termos casados são 2 de 2 (na última, 1 de 1, porque `site` é palavra de escopo), sem verbo e sem nome exato.

| Frase | Assunto / conceito | 5 primeiros em `searchTokens` | Esperado | Painel (`searchPanelTokens`) |
|---|---|---|---|---|
| quero bordas mais grossas | assunto `borders`, resto `grossas`; conceitos `borda` e `espessura` | `chartThickness` min3 sum6 imp75; `sidebarBorderWidth` 2/5/80; `topbarBorderWidth` 2/5/80; `borderWidth` G 2/5/65; `cardBorderWidth` 2/5/60 | 4º | já abria `borderWidth` |
| velocidade das animações | assunto `movement`, resto `velocidade`; conceitos `velocidade` e `animacao` | `chatAnimationSpeed` 3/6/60; `btnNeonPulseSpeed` 3/6/60; `bgNoiseAnimation` 3/6/50; `motionDurationNormal` G 1/4/85; `motionDurationFast` G 1/4/85 | 4º | errado: `chatAnimationSpeed` |
| deixar os cantos mais retos | assunto `corners`, resto `retos`; conceito `arredondamento` | `btnBorderRadius` 3/6/90; `cardBorderRadius` 3/6/85; `modalBorderRadius` 3/6/80; `borderRadius` G 3/6/75; `inputBorderRadius` 3/6/75 | 4º | já abria `borderRadius` |
| como deixo o site escuro | sem assunto; conceito `modo` | `bgGradientMode` 3/3/85; `preferenceModePosition` 3/3/80; `shadowColorMode` 3/3/65; `mode` G 1/1/100; `systemTone` 1/1/95 | 4º | errado: `bgGradientMode` |

**Por que o específico vencia:** `ac9adff8` moveu o critério `general` de antes do nível de casamento para depois de nível, soma, importância e efeito visual (`token-search-ranking.ts`). Em três frases o específico tem nível maior (a palavra está no nome ou na categoria dele); nos cantos o nível empata e a importância decide (90 contra 75).

**Alternativas medidas e descartadas**
- Devolver `general` para antes do nível, na ordem inteira: as 4 frases passam, mas 25 frases de ouro saem do top 3 e 2 asserções de `fundo` reprovam.
- A mesma chave só em consultas de 2+ termos: de 2 a 3 frases de ouro fora, mais `contraste da tela` na validação.

**O que foi feito**
- `utils/token-search-ranking.ts` — nova `leadWithGeneral`, com a regra no cabeçalho: sobe ao primeiro lugar só o geral mais bem colocado entre os que casam os mesmos termos e verbos do primeiro, em palavra ou conceito (não só prefixo); nome exato continua em primeiro; o resto da ordem não muda.
- `utils/token-search.ts` — `rankTokens` aplica a regra em consulta de 2+ termos com casamento completo (o casamento parcial fica como estava); nova `narrowsTarget`; opção `phraseLeadsWithGeneral`; JSDoc de `searchTokens`.
- `utils/searchSubjects.ts` — `rankSubjectMembers` recebe o `match`: consulta que só nomeia assuntos (resto vazio ou só escopo) não aplica a regra; com resto que restringe, aplica.
- `utils/__tests__/token-search.frase.test.ts` — caso novo da regra.
- Nenhuma lista de ids na busca e nenhum caso por frase. `token-search.geral.test.ts` não mudou.

**Arquivos alterados**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/features/DesignEngine/utils/token-search-ranking.ts` | alterado | `leadWithGeneral` |
| `src/features/DesignEngine/utils/token-search.ts` | alterado | aplicação da regra, `narrowsTarget`, opção nova |
| `src/features/DesignEngine/utils/searchSubjects.ts` | alterado | regra dentro do resultado de assunto |
| `src/features/DesignEngine/utils/__tests__/token-search.frase.test.ts` | criado | 12 testes |

**Verificações executadas**
- `npx vitest run src/features/DesignEngine --reporter=json` (cwd em `C:/`) → 182 arquivos, 1 reprovado; 1.233 testes, 1.232 passaram, 1 falhou, 0 pendentes. `token-search.geral.test.ts` rodou: 6/6. `searchSubjects` 29/29, `token-search.golden` 15/15, `token-search.validation` 7/7, `token-search` 75/75, `token-search.frase` 12/12.
- A falha: `presetSearch.test.ts`, "todo sinônimo declarado acha o preset dele", 5.114 ms contra o limite de 5.000 ms. `npx vitest run …/presetSearch.test.ts` sozinho → 14/14. Ele usa `findPresetHits`, que passa por `matchesText`, e não por `rankTokens`. Não rodei controle em `HEAD` limpo.
- Mutação (no worktree, desfeita em seguida; não foi em cópia fora do repositório): `MIN_PHRASE_TERMS = 999` → `token-search.geral` + `token-search.frase`: 12 falharam, 6 passaram. Reprovam as 4 frases da trava e, no arquivo novo, `arredondar as quinas`, `velocidade do movimento`, `borda mais fina`, `site no modo claro`, `animation speed`, `dark site` e duas das quatro do painel.
- `npm run verify -- --tier=quick` → verde (`tsc`, baseline com `tsc`, gates do nível, Anel 0 simulado: 92 linhas, 0 achados).
- Build não rodado; `dist/` intocado.

**Critérios de aceite**
- [x] As 4 frases abrem o token geral e os 2 casos do específico seguem verdes — evidência: `token-search.geral.test.ts` 6/6; no painel, as 4 em `token-search.frase.test.ts`.
- [x] Testes de assunto, ouro e validação verdes — 29/29, 15/15, 7/7.
- [x] O caso novo reprova sem a correção e passa com ela — mutação acima.
- [x] Nada fora da §3.1 mudou e `dist/` não foi regenerado — `git status --short`: os 4 arquivos da tabela (mais este resumo).

**Decisões e suposições**
- "Frase" é a consulta com 2 ou mais termos depois das palavras ignoradas.
- No painel, consulta que só nomeia assuntos (`cor de fundo`, `fundo da página`) mantém a ordem por relevância: aplicar a regra ali abria `colorBgModal` no lugar de `colorBgBody`.
- Não removi `generalPriority`/`generalImpact` (`preferGeneral`, `preferHighImpactGeneral`). Não medi se ficaram redundantes.

**Achados fora do escopo (não corrigidos)**
- A planilha (`MasterControlPanel.tsx`) usa `searchTokens` sem assunto. Ali a regra muda o primeiro resultado também de `cor de fundo` e `fundo da página` (`colorBgBody` → `colorBgModal`), `largura da barra lateral` (`sidebarWidth` → `isAutoHideEnabled`), `sombras mais fortes` (`shadowIntensity` → `textGlowIntensity`), `bordas dos cartões` (`cardBorderRadius` → `cardBorderColor`) e `velocidade da animação do botão` (`btnNeonPulseSpeed` → `motionDurationInstant`). Em todas, o novo primeiro é o mesmo que `72e8558d` devolvia (medido); o token antes líder fica em 2º nas medidas contra o `HEAD`.
- O dado `general` vem do schema (`token-index.ts`, `GENERAL_SCHEMA_IDS`) e é grosso: `colorBgModal` e `cardBackgroundColor` contam como gerais; `colorBgBody` e `globalContrast` não.
- `cor do título da página` no painel abre `textColorMaster`, e não `titleColor`, igual ao `HEAD`.
- Outros idiomas no painel: `animation speed` e `dark site` passaram a abrir o geral. Continuam no específico, como no `HEAD`: `speed of animations`, `velocidad de las animaciones`, `velocità delle animazioni`. `thicker borders` e `bordi più spessi` abrem `cardBorderColor`, com `borderWidth` em 2º. `sitio oscuro`, `sito scuro` e `site sombre` não abrem `mode`, nem antes nem depois; o primeiro resultado mudou (`maxContentWidth` em es/it, `borderWidth` em fr).

**Pendências / riscos**
- A spec 06 §2.2 descreve a ordem sem a regra nova; a atualização é da síntese.
- `token-search.ts` está com 235 linhas, perto do teto de 250.


## Veredito — 2026-12-03 — 🔴 Reprovado (o geral passa por cima de quem nomeia o componente)

**O que foi verificado e como**
- Diff dos três arquivos de `utils/` e do teste novo. Todos estão na §3.1; `token-search.geral.test.ts` não mudou, e `dist/` não foi regenerado.
- **Sonda do revisor, em cópias fora do repositório** (worktree, `HEAD` e `72e8558d`), com `searchPanelTokens` (painel) e `searchTokens` (planilha), 26 consultas em `pt`, `en` e `es`:
  - as 4 frases da §1 abrem o geral no painel e na planilha; `animation speed` e `dark site` (`en`) também;
  - "arredondamento da tabela" e "velocidade de digitação do chat" seguem no específico;
  - assuntos (`es`: "barra lateral", "sombras", "ancho de la barra lateral") não mudaram em relação ao `HEAD`.
- O resto da sonda está no achado 1.

**Achados**
1. `src/features/DesignEngine/utils/token-search-ranking.ts` (`leadWithGeneral`) e `token-search.ts` (`rankTokens`): o geral sobe ao primeiro lugar também quando a frase nomeia o componente. A spec 06 §2.2 promete o específico para quem nomeia o componente, e a §1 pede que a busca por assunto não perca nada.
   - Ficam piores que no `HEAD` (primeiro resultado):

     | Consulta | Onde | `HEAD` | Agora |
     |---|---|---|---|
     | borda do botão | painel e planilha | `btnBorderRadius` | `borderWidth` |
     | sombra do card | planilha | `cardShadow` | `borderWidth` |
     | largura da barra lateral | planilha | `sidebarWidth` | `isAutoHideEnabled` |
     | cor da barra lateral | planilha | `sidebarColor` | `navigationStyle` |
     | sombras mais fortes | planilha | `shadowIntensity` | `textGlowIntensity` |
     | cor de fundo / fundo da página | planilha | `colorBgBody` | `colorBgModal` |
     | velocidade da animação do botão | planilha | `btnNeonPulseSpeed` | `motionDurationInstant` |

   - O resumo diz que o novo primeiro é o que `72e8558d` devolvia. Isso vale para parte da lista, mas "sombra do card" → `borderWidth` não vem de lá (`72e8558d` dá `surfaceColor`). E o `HEAD` acertava todos.
   - **Causa provável:** a regra aceita qualquer geral que case os mesmos termos em nível ≥ 1, inclusive só na descrição, contra um líder que tem na palavra do nome o componente que a frase pede.
   - **Correção:** o geral só sobe quando a frase não nomeia o componente (ou a área) do líder. Escreva o critério no cabeçalho da função, sem lista de ids nem caso por frase.
   - **Prova:**
     - um teste de tabela com as consultas acima, no painel e na planilha, exigindo o primeiro do `HEAD`;
     - `token-search.geral.test.ts` e `token-search.frase.test.ts` verdes;
     - a mutação que tira o critério novo reprova a tabela.

**Para o backlog** (não reprova)
- Em `es` e `it`, "velocidad de las animaciones" e "velocità delle animazioni" seguem em `chatAnimationSpeed`, e "sitio oscuro" e "sito scuro" não abrem `mode`. A regra deveria valer nos seis idiomas.

**Pendências de processo**
- A mutação foi feita no worktree. A regra é fazê-la em cópia fora do repositório.
- `presetSearch.test.ts` estourou 5.000 ms (5.114 ms) na rodada de `src/features/DesignEngine` e passa sozinho. Não é efeito desta plan, mas é o tipo de falha que já derrubou um `npm version`. Na correção, cole o tempo dele na rodada completa.

---

## Resumo da execução (correção 1) — 2026-12-03

**Resultado:** Concluído

**Estado do worktree ao iniciar**
```
 M specs/00-backlog.md
 M specs/00-indice.md
 M specs/plan/plan-199-frase-vaga-volta-a-abrir-o-token-geral.md
 M src/features/DesignEngine/utils/searchSubjects.ts
 M src/features/DesignEngine/utils/token-search-ranking.ts
 M src/features/DesignEngine/utils/token-search.ts
?? src/features/DesignEngine/utils/__tests__/token-search.frase.test.ts
```

**Achado 1 — o geral passava por cima de quem nomeia o componente**
- Critério novo em `leadWithGeneral` (`token-search-ranking.ts`), escrito no cabeçalho: o primeiro fica onde está quando a frase nomeia o componente (ou a área) dele, isto é, quando um termo, ou um membro do mesmo conceito, está no rótulo do schema de origem (`componentLabel`) ou no prefixo do id. Sem lista de ids, sem caso por frase, sem mexer em dado de token.
- `token-index.ts`: campo `component` no índice.
- `token-search.ts`: `namesComponent` calculado em `rankTokens`; nova `synonymsOf`, que substitui as duas montagens de sinônimos repetidas; `matchesText` ganhou o campo vazio; JSDoc de `searchTokens`.
- `token-search.frase.test.ts`: tabela com as 8 consultas do veredito, exigindo o primeiro do `HEAD` na planilha (`searchTokens`) e no painel (`searchPanelTokens`).
- `token-search.geral.test.ts` não mudou.

| Consulta | Primeiro, planilha e painel (igual ao `HEAD`, medido) |
|---|---|
| borda do botão | `btnBorderRadius` |
| sombra do card | `cardShadow` |
| largura da barra lateral | `sidebarWidth` |
| cor da barra lateral | `sidebarColor` |
| sombras mais fortes | `shadowIntensity` |
| cor de fundo | `colorBgBody` |
| fundo da página | `colorBgBody` |
| velocidade da animação do botão | `btnNeonPulseSpeed` |

As 4 frases da §1 seguem abrindo o geral na planilha e no painel; `animation speed` e `dark site` (`en`) também.

**Correção ao resumo anterior:** a afirmação de que em todas as consultas listadas o novo primeiro era o de `72e8558d` não valia para "sombra do card", como o veredito aponta. A lista inteira de "Achados fora do escopo" sobre a planilha deixou de existir com este critério.

**Verificações executadas**
- `npx vitest run src/features/DesignEngine --reporter=json` (cwd em `C:/`) → 182 arquivos, 0 reprovados; 1.241 testes, 1.241 passaram, 0 falharam, 0 pendentes. `token-search.geral` 6/6, `token-search.frase` 20/20, `searchSubjects` 29/29, `token-search.golden` 15/15, `token-search.validation` 7/7, `token-search` 75/75.
- `presetSearch.test.ts` na rodada completa: 14/14, arquivo em 15.976 ms. "todo sinônimo declarado acha o preset dele": **2.891 ms** (limite 5.000 ms). Os testes "pelo próprio nome": pt 2.465, en 1.977, es 2.737, fr 2.128, de 1.779, it 1.582 ms.
- **Mutação em cópia fora do repositório** (`git archive` do `HEAD` + os arquivos desta entrega, `node_modules` por junção; junção removida antes de apagar a cópia, `node_modules` do repositório conferido). `token-search.frase` + `token-search.geral`:
  - com a correção: 26/26;
  - sem o critério do componente (`|| leader.namesComponent` retirado): 8 reprovam, as 8 linhas da tabela; 18 passam;
  - sem a regra da frase (`MIN_PHRASE_TERMS = 999`): 12 reprovam, entre eles as 4 frases da trava; 14 passam.
- `npm run verify -- --tier=quick` → verde (`tsc`, baseline com `tsc`, gates do nível, Anel 0 simulado: 237 linhas, 0 achados).
- Build não rodado; `dist/` intocado.

**Arquivos alterados nesta rodada**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/features/DesignEngine/utils/token-search-ranking.ts` | alterado | campo `namesComponent` e o critério em `leadWithGeneral` |
| `src/features/DesignEngine/utils/token-search.ts` | alterado | cálculo de `namesComponent`, `synonymsOf` |
| `src/features/DesignEngine/utils/token-index.ts` | alterado | campo `component` |
| `src/features/DesignEngine/utils/__tests__/token-search.frase.test.ts` | alterado | tabela das 8 consultas |

**Decisões e suposições**
- "Componente ou área" saiu do dado que o token já tem (rótulo do schema e prefixo do id), e não do catálogo de assuntos: pelo assunto, `navigationStyle` e `sidebarColor` são ambos da barra lateral, e `colorBgModal` e `colorBgBody` são ambos de fundo.
- A exclusão das consultas que só nomeiam assuntos (`narrowsTarget`) ficou como estava.

**Achados fora do escopo (não corrigidos)**
- O rótulo do schema só existe em português; em outros idiomas o critério alcança o componente pelo prefixo do id e pelos conceitos. `borde del botón` no painel abre `bodySize`, igual ao `HEAD`.

**Pendências / riscos**
- `token-search.ts` está com 240 linhas, perto do teto de 250.
- A spec 06 §2.2 ainda não descreve a regra nem o critério; é da síntese.


## Veredito — 2026-12-03 — 🟢 Aprovado (correção 1: quem nomeia o componente fica no específico)

**O que foi verificado e como**
- Diff da correção:
  - `namesComponent` em `rankTokens`, calculado pelo campo `component` novo do índice (rótulo do schema e prefixo do id) e pelos sinônimos do termo;
  - `leadWithGeneral` não move o primeiro quando ele é nome exato ou quando a frase nomeia o componente dele;
  - a tabela das 8 consultas em `token-search.frase.test.ts`.
  - `token-search.geral.test.ts` não mudou. Os caminhos estão todos na §3.1, e `dist/` não foi regenerado.
- **Sonda do revisor, em cópias fora do repositório** (correção × `HEAD`), com 38 consultas em `pt`, `en` e `es`, no painel e na planilha. Às 26 da rodada anterior somam-se 12 novas, como "botões mais redondos", "fonte maior", "tabela mais compacta", "rounder buttons" e "cor do texto do menu". O primeiro resultado só muda em três grupos:
  - as 4 frases da §1;
  - "animation speed" e "dark site" (`en`), que agora abrem o geral;
  - "barra lateral" (`es`) na planilha: `preferenceNavigationStylePosition` → `navigationStyle`.

  As 8 consultas do achado 1 voltaram ao primeiro do `HEAD`.
- **Mutação, em cópia** (`token-search.frase` + `token-search.geral`):

  | Mutação | Resultado |
  |---|---|
  | sem mutação | 26 verdes |
  | sem o critério do componente (`|| leader.namesComponent`) | 8 reprovam, as 8 linhas da tabela |

- `presetSearch.test.ts` na rodada completa: o caso que estourou ficou em 2.891 ms, abaixo do limite de 5.000 ms. Os números são do executor; o revisor não repetiu a rodada.
- `verify --tier=quick` do executor (com `tsc` e baseline) verde. `token-search.ts` tem 240 linhas, abaixo do teto de 250.

**Desvios aceitos**
- A regra vale em frase de 2 termos ou mais. O componente sai do rótulo do schema e do prefixo do id, e não do catálogo de assuntos; o motivo está no resumo.
- "deixar tudo mais redondo" segue em `btnBorderRadius`, igual ao `HEAD` (backlog).

**Pendências de processo**
- A síntese em [[06-painel-de-customizacao-e-preview]] §2.2 (a regra da frase e o critério do componente) e a remoção desta plan acontecem depois do commit.
- O commit da correção vem antes do `npm version prerelease --preid=rc`.
