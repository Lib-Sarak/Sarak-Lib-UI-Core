---
tipo: "plan"
titulo: "Lote de quatro temas nas lacunas medidas e paleta própria do corporate-ledger"
objetivo: "Criar quatro temas onde o catálogo tem lacuna medida (claro amarelo, claro neutro, escuro de fundo médio, escuro contido) e dar ao corporate-ledger uma paleta que não seja a do aurora-veil"
dominio: "Temas"
status: "🟢 Aprovado"
prioridade: "Média"
tags: ["plan", "temas", "catalogo", "diversidade"]
relacionados: ["[[09-temas-e-presets]]", "[[06-painel-de-customizacao-e-preview]]", "[[11-testes-e-cobertura]]"]
depende_de: ""
retida_por: ""
destino_sintese: "09-temas-e-presets"
---

# 1. Objetivo

- O catálogo passa de 25 para 29 temas. Cada tema novo ocupa uma lacuna medida e passa em todas as travas de tema.
- `corporate-ledger` deixa de ter a mesma cor de `aurora-veil`.

# 2. Contexto

Pedido do dono (2026-11-28): avaliar os temas atuais e criar novos, se viável.

Medida do catálogo (`npx tsx gates/scripts/audit/verify_diversity.ts`, `catalog.generated.ts` e os temas):

| Id | Lacuna ou achado |
|---|---|
| L1 | Nenhum tema **claro amarelo**. O amarelo só existe no escuro (`high-contrast`, `dot-matrix-elegant`). |
| L2 | Nenhum tema **neutro** (primária com saturação abaixo de 20), em nenhum modo. |
| L3 | Só dois temas com fundo de luminosidade média (L entre 25 e 75): `blueprint-protocol` (25) e `organic-clay` (68). Falta um **escuro de fundo médio**, tipo ardósia. |
| L4 | Nenhum **escuro com primária contida** (saturação abaixo de 55); o menor é `nebula-space`, com 61. |
| L5 | `aurora-veil` e `corporate-ledger` usam a mesma paleta (`ametista-petroleo`) e têm a mesma amostra, os dois claros. Dezenas de paletas de `src/core/Design/palette/presets.ts` não têm tema. |
| L6 | 18 das cerca de 45 fontes de `THEME_FONTS` são usadas como título. Manuscritas, várias serifadas e várias mono nunca foram usadas. Outfit e JetBrains Mono aparecem 4 vezes cada. |
| L7 | Bloqueados para tema novo pelo critério 5 do `verify_diversity`: ciano e magenta. |

**Decisão do dono (2026-11-28):** criar o lote de quatro e trocar a paleta do `corporate-ledger`. Nomes e cores passam pelo dono antes de virar código.

| Tema (nome de trabalho) | Lacuna | Rumo |
|---|---|---|
| Mostarda | L1 | claro, amarelo ou âmbar-mostarda, saturação de 60 ou mais |
| Grafite | L2 | claro, primária neutra (saturação abaixo de 20) |
| Ardósia | L3 e L4 | escuro, azul-índigo perto de H240 (a mais de 25° do `blueprint-protocol`, H211), fundo com L médio, saturação contida |
| Bordô | L4 | escuro, vermelho-vinho, saturação contida, a mais de 25° do `kinetic-flow` (H5) e fora da faixa de magenta |

# 3. Escopo

## 3.1 Dentro
- Os quatro temas em `src/core/Design/presets/themes/`, cada um com contraparte, pelo procedimento da [[09-temas-e-presets]] §7 e da skill `ui-criar-tema`:
  - id, arquivo, `all.ts`, `loaders.ts`, `index.ts`;
  - catálogo gerado (`npm run themes:catalog`) e cartões gerados;
  - descrições nos seis idiomas (`src/core/i18n/presetTexts/themeDescriptions.ts`);
  - a Personalidade mais próxima no mapa de `themeBars.test.ts`.
  - o tom e a forma da barra de rolagem, pela régua de [[09-temas-e-presets]] §5 ("Cada tema declara a própria barra de rolagem": identidade, Personalidade e os pisos de cor e contraste), dentro da proposta do passo 1.
- A paleta do `corporate-ledger`: uma paleta sem tema, que o mantenha claro e sóbrio, passando no contraste.
- Os números fixos de contagem de tema nos testes (`themeSetCoverage.test.ts`, `compose.test.ts`) e nas specs de navegador que os citam, e o snapshot que lista os temas.
- O comentário desatualizado de `all.ts` ("14 temas").

## 3.2 Fora
- Os outros 24 temas, além da paleta do `corporate-ledger`.
- Os critérios do `verify_diversity` e as demais travas.
- As Personalidades.
- **A `plan-198` corre no mesmo worktree** (busca do painel: `src/features/DesignEngine/utils/`, `src/features/DesignEngine/Main/`, `src/features/DesignEngine/config/token-search-concepts.json` e `search-subjects.json`, e `src/core/i18n/catalogEntries.panelColumn.ts`). Não leia esses arquivos para "limpar", não os reverta e não os formate. Vermelho de teste nesses caminhos é dela: relate, sem consertar.
- Prazo próprio em teste passa por `prazoDeTeste` (`src/shared/testing/prazoDeTeste.ts`), nunca literal.

# 4. Referências obrigatórias

| Tipo | Referência | Por quê |
|---|---|---|
| Contexto | `specs/00-contexto.md` | sempre |
| Spec fixa | `specs/specs/09-temas-e-presets.md` §5, §5.2, §5.3, §6 e §7 | catálogo, diversidade, completude, travas e procedimento |
| Skill | `ui-criar-tema` (checklist inteiro, inclusive `themes:diversity -- --new <ids>`) | o procedimento de tema |
| Doc | `docs/roteiro-de-validacao-dos-temas.md` | o roteiro de validação |
| Skill | `padrao-escrita` + `padrao-typescript` · `test-unitario` | sempre |

# 5. Instruções de execução

1. **Proposta, antes de código:** para cada tema novo e para o `corporate-ledger`, proponha:
   - nome final e descrição curta;
   - paleta (de preferência uma sem tema), matiz, saturação e luminosidade do fundo da primária, nos dois modos;
   - fonte de título (uma sem uso como título; uma manuscrita ou serifada nova é bem-vinda) e fonte de corpo;
   - Personalidade mais próxima, densidade, raio, borda, textura de cartão e estilo de botão;
   - o quadro do `themes:diversity -- --new <os quatro ids>` calculado sobre a proposta, com os critérios 1 a 8.

   Grave a proposta em `C:\tmp\sarak-previa-196\proposta.md`, com uma amostra visual de cada um (o cartão de tema do painel serve), e **pare para o dono aprovar**.
2. **Temas:** depois do ok, crie os quatro temas e troque a paleta do `corporate-ledger`, pelo procedimento da §3.1.
3. **Travas:**
   - `themes:diversity -- --new <os quatro ids>` verde, critérios 1 a 8;
   - completude, contraste, contrato do painel, catálogo e cartões gerados, peso por tema abaixo do teto e fecho do boot;
   - a combinação textura + botão + fonte de título não se repete.
4. **Prévia:** a vitrine (`browser-tests/generate-showcase.mts`) dos quatro temas novos e do `corporate-ledger`, nos dois modos, em `C:\tmp\sarak-previa-196\`. O `corporate-ledger` vai antes e depois. Pare para o dono avaliar.
5. **Verificação do executor:**
   - `npx vitest run src/core/Design src/features/DesignEngine src/core/Provider`;
   - `npm run verify -- --tier=themes`;
   - `npm run build` e as specs de navegador que percorrem todos os temas: `barra-de-topo-estreita`, `contraste-do-cromo-nas-barras`, `contraste-do-cromo-tom-padrao`, `grade-e-camadas`, `teclado-no-cromo-e-no-painel`, `amostras-reais-custo` e `tema-sob-demanda`.
6. **Trava de build:** pegue `C:\tmp\sarak-build.lock` com `node -e "require('fs').writeFileSync('C:/tmp/sarak-build.lock','plan-196',{flag:'wx'})"`, e solte só depois de conferir que o conteúdo é `plan-196`. Nunca rode o build com a trava de outra plan.

# 6. Critérios de aceite

- [ ] A proposta foi aprovada pelo dono antes de virar código.
- [ ] `themes:diversity -- --new` verde, e cada tema novo ocupa a lacuna da §2.
- [ ] `corporate-ledger` tem paleta própria, diferente da de `aurora-veil`.
- [ ] Todas as travas de tema verdes, e as specs de navegador que percorrem os temas passam com 29.
- [ ] A prévia final foi aprovada pelo dono.
- [ ] `git diff --stat` mostra só caminhos da §3.1.

# 7. Como verificar (uso do revisor)

**Gate:** `npm run verify -- --tier=themes`.

O revisor não repete os comandos do executor. Ele confere:
- o diff;
- a proposta e as capturas da prévia, abertas e vistas;
- **mutação, em cópia:** um tema novo com a paleta de um existente da mesma família e modo → `themes:diversity -- --new` reprova; `corporate-ledger` de volta a `ametista-petroleo` → a amostra dele volta a ser igual à de `aurora-veil`.

# 8. Destino da síntese

**Destino:** `09-temas-e-presets` (§5 e §5.2). Texto para transporte:

> O catálogo tem 29 temas. O lote de 2026-11 cobriu as lacunas medidas: claro amarelo, claro neutro, escuro de fundo médio e
> escuro de cor contida. `aurora-veil` e `corporate-ledger` deixaram de dividir a paleta.

---

# 9. Resumo da execução

## Resumo da execução (parada do passo 1, proposta corrigida) — 2026-11-30

**Resultado:** Parada no passo 1, à espera do dono. Nenhum código nem arquivo de tema foi tocado.

**Estado do worktree ao iniciar**
Os 134 itens de `git status --short`: `dist/` modificado ou apagado (artefato gerado, de outra tarefa) e, fora de `dist/`, 21 itens, todos da plan-198 ou de geração (`src/buildInfo.ts`, `src/core/Provider/buildInfo.ts`, `src/features/DesignEngine/{Canvas,Main,config,utils}/…`, `search-subjects.json`, `searchSubjects.ts` e os testes `plan198-current-diagnostic.test.ts` e `searchSubjects.test.ts`). Conferido ao fim: o `git status --short` difere do início em três pontos, nenhum meu além do primeiro: esta plan (`M`); `specs/plan/plan-198-….md` (`M`, da plan-198 em paralelo, e é do revisor/da outra execução); e o arquivo `plan198-current-diagnostic.test.ts`, que saiu da lista de não rastreados (a plan-198 o removeu). Não toquei em nenhum dos dois últimos.

**O que foi feito**
- Proposta reescrita em `C:\tmp\sarak-previa-196\proposta.md` conforme os achados 1 a 5 do veredito de 2026-11-30, e amostra nova em `C:\tmp\sarak-previa-196\amostras.html`.
- Achado 1: `tinta-azul` fica só na Ardósia. O `corporate-ledger` passa a `emerald-mist`. As cinco paletas (`oliva-dourada`, `granito-cinza`, `tinta-azul`, `oliva-viva`, `emerald-mist`) são diferentes entre si, e nenhuma está hoje em tema (busca em `colorPalette`, `src/core/Design/presets/themes/`).
- Achado 2: Grafite com fundo e superfície neutros sobrescritos (`#f1f1ef`, `#fafaf9`). Grafite × `corporate-ledger`: distância de matiz da primária 55°, saturação 15 × 73, fundo neutro × verde, lado a lado na amostra.
- Achado 3: tom, largura, folga, área de cor, raio, opacidades e contraste do polegar (repouso e hover, nativo e contraparte) de cada tema, na §3 da proposta. Todos acima dos pisos de 2:1 e 3:1; o Musgo no claro (2,05 e 3,24) e a Ardósia (2,69 e 2,82) ficam com margem fina.
- Achado 4: contraparte de cada tema (primária, fundo, superfície, texto e razões), na §2 da proposta. A amostra mostra a contraparte proposta, e não a paleta padrão. Na Ardósia e no Grafite as cores da contraparte são autoradas.
- Achado 5: este bloco.

**Arquivos alterados**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `specs/plan/plan-196-….md` | alterado | este bloco na §9 |

Fora do repositório: `C:\tmp\sarak-previa-196\proposta.md` e `amostras.html`, regravados. Dois scripts descartáveis em `gates/` foram usados para medir e apagados.

**Verificações executadas**
- Cálculo em script descartável (`composeThemeForMode`, `parseColor` do gate de contraste e razão WCAG própria) sobre os cinco temas, nos dois modos; saída colada nas tabelas da proposta.
- Quadro do `themes:diversity -- --new`: na rodada anterior, 8 de 8 critérios com os quatro temas hipotéticos; nesta versão não mudou nenhuma medida do gate (só fundo e superfície do Grafite, que o gate não mede além de `fundoL`, que é do corpo). Não reexecutei o script de critérios.

**Critérios de aceite**
- [ ] A proposta foi aprovada pelo dono antes de virar código — pendente, é o que esta parada pede.
- [ ] Os demais critérios dependem do passo 2 em diante e não foram iniciados.

**Decisões e suposições**
- Contraparte do Grafite e da Ardósia: cores autoradas por mim (`#171717`, `#202020`, `#464a94`, `#e8ebf5`, `#f6f7fb`); o dono pode ajustar.
- O `corporate-ledger` mantém a rolagem dele (0,3 / 0,6); a medida da §3 não o inclui, e o spec de navegador o mede na execução.
- `primária / superfície` aparece como informativa (várias ficam abaixo de 4,5, como já ocorre hoje no `corporate-ledger`); quem decide é o `auditor_contraste`, na execução.

**Achados fora do escopo (não corrigidos)**
- Nenhum novo.

**Pendências / riscos**
- Decisões do dono (§5 da proposta): Musgo no lugar do Bordô; Ardósia com três sobrescritas; Mostarda oliva-mostarda; Grafite de fundo neutro; `emerald-mist` no `corporate-ledger`.
- `emerald-mist` fica a 8° do `data-terminal` (claro, verde).

## Resumo da execução (passos 2 a 5 dos quatro temas; `corporate-ledger` parado) — 2026-12-01

**Parada atual:** o `corporate-ledger` **não foi tocado**. Por decisão do dono, a amostra `C:\tmp\sarak-previa-196\ledger-x-data-terminal.html` mostra o tema em `emerald-mist` (sem a primária fixa `#8158c9`) ao lado do `data-terminal`, nos dois modos. Medido pelo motor: claro, 8° de matiz da primária, saturação 73 × 73, luminosidade 29 × 29; escuro, 10°, saturação 52 × 53, luminosidade 37 × 37. Ficam a decidir: `emerald-mist` ou outra paleta sem tema. A prévia do `corporate-ledger` (antes e depois) e o critério "paleta própria" esperam essa escolha.

**Feito (quatro temas, como na proposta aprovada):**
- `mostarda`, `grafite`, `ardosia` e `musgo` em `src/core/Design/presets/themes/`, cada um com `contraparte`; ids em `index.ts`, linhas em `all.ts` e `loaders.ts`; `npm run themes:catalog` e `npm run card-presets` (29 temas); descrições nos seis idiomas em `themeDescriptions.ts`; Personalidade em `themeBars.test.ts` e tom da rolagem em `themeScrollbars.test.ts`; comentário "14 temas" de `all.ts`.
- Contagens 25 → 29: `themeSetCoverage.test.ts`, `compose.test.ts` e as specs de navegador (`amostras-reais-custo`, `barra-de-topo-estreita`, `contraste-do-cromo-nas-barras`, `contraste-do-cromo-tom-padrao`, `personalidades-legiveis`, `rolagem-dos-temas` e a fixture `rolagem-dos-temas-entry.tsx`); a tabela de tons de `rolagem-dos-temas.spec.ts`; os snapshots `CardsCatalog` e `PresetsCatalog` (só a contagem e a lista de temas).

**Desvios da proposta (para o revisor e o dono):**
1. **Mostarda trocou de Personalidade: `editorial` → `executive`.** Com `editorial` as barras ficam `neutral`/`neutral` e `themeBars.test.ts` aceita no máximo 3 (já há `blueprint-protocol`, `editorial-ink` e `industrial-terminal`). Não mexi na trava. Efeito: barra lateral de papel e topo `secondary`, em vez da barra lateral neutra.
2. **Ardósia: primária `#b8bae0` → `#c4c6e8`.** `primaryColor` sobre o cartão é par de 4,5:1 no `compose.test.ts`, e `#b8bae0` dava 4,17. Agora 4,71 no cartão e 5,71 no fundo.
3. **Campos e camadas derivados, fixados no Grafite e na Ardósia** (`colorBgLayer1`, `colorBgLayer2`, `inputBg`, `tableHeaderBg`, `cardHeaderBg`, `btnSecondaryBg`, nos dois modos, cada um com a justificativa em comentário). Sem isso a paleta os calculava sobre o fundo dela: campos azulados no Grafite e quase pretos na Ardósia. Foram vistos na vitrine antes e depois.
4. **Texto de item da barra lateral** (`sidebarItemTextColor`) declarado em Mostarda (`#5c5c51` claro, `#87877c` escuro) e Musgo (`#5a5e54` claro, `#84887e` escuro). O cargo do usuário caía a 4,46:1 e 4,49:1 no navegador (spec `contraste-do-cromo-tom-padrao`); a paleta calcula 4,74 contra o fundo da barra, mas o rodapé é mais escuro.
5. A `contraparte` leva as chaves de modo que o gate de completude exige (27, como a do `aurora-veil`), com os mesmos valores do modo nativo (tema plano, sem sombra), mais as cores fixas da proposta. `formFieldDensity` usa `tight` e `relaxed` (valores do schema), no lugar de `compact` e `spacious`.
6. `themePalettes.test.ts`: a lista de paletas "só da galeria" caiu para `ciano-azul` e `rosa-synthwave` (as outras três passaram a ter tema). Mexi porque a lista é um espelho do conjunto.
7. `sarak-ui/` (kit gerado por `npm run guide`): `catalog.json`, `VERSION`, `GUIA-FRONTEND.md` e `START-HERE.md` mudaram só pela contagem e pela lista de temas; o `guide:check` reprovava sem isso.

**Resultados:**
- `themes:diversity -- --new mostarda,grafite,ardosia,musgo`: critérios 1 a 8 OK (mostarda amarelo/claro S93; grafite neutro/claro S15; ardosia azul/escuro H237 S44 fundo L30; musgo verde/escuro S47). `theme-completeness:check`: 29 de 29.
- `npx vitest run src/core/Design`: 55 arquivos, 1424 testes verdes. `npm run verify -- --tier=themes`: verde, **menos `boot:measure`** (ver abaixo); `guide:check` passou depois do `npm run guide`.
- `npx vitest run src/features/DesignEngine src/core/Provider`: 8 falhas, 6 delas da plan-198 (`token-search.geral`, `token-search.validation`, `plan198-diagnostic`), que **não toquei**; as 2 de snapshot eram minhas e foram atualizadas.
- `npm run build`: verde, com a trava `plan-196`, solta depois de conferir o conteúdo.
- Specs de navegador (`barra-de-topo-estreita`, `contraste-do-cromo-nas-barras`, `contraste-do-cromo-tom-padrao`, `grade-e-camadas`, `teclado-no-cromo-e-no-painel`, `amostras-reais-custo`, `tema-sob-demanda`, mais `rolagem-dos-temas` e `personalidades-legiveis`): 230 passaram na primeira rodada; 2 falharam (a tabela de tons da `rolagem-dos-temas` e o cargo do usuário, desvio 4) e, depois dos ajustes e do rebuild, `contraste-do-cromo-tom-padrao`, `contraste-do-cromo-nas-barras`, `grade-e-camadas` e `rolagem-dos-temas` passaram (17 testes). `audit:baseline` igual ao baseline.
- Rolagem medida no navegador (desktop, repouso / hover; nativo e contraparte): Mostarda 3,74 / 10,06 e 5,24 / 11,32; Grafite 4,34 / 10,07 e 5,91 / 10,83; Ardósia 3,07 / 4,74 e 2,67 / 4,80; Musgo 2,23 / 3,59 e 2,04 / 3,20. Todos acima de 2:1 e 3:1, com margem fina no Musgo claro (2,04 e 3,20).

**Fora do meu controle:** `npm run boot:measure` reprova (472,4 KB gzip, teto absoluto de 470,5 KB). Já reprovava antes: o backlog #5 mede 470,7 KB no `HEAD` e 471,9 KB com a fase 1 da plan-195; os 0,5 KB que sobram vêm das quatro entradas novas do catálogo leve. Subir o teto é decisão do dono; não mexi.

**Prévia:** `C:\tmp\sarak-previa-196\vitrine\index.html` (40 capturas: quatro temas, dois modos, lateral e topo, desktop e celular, telas e modal). Falta a do `corporate-ledger`, antes e depois, que espera a escolha da paleta.

**Pendências para o dono:** (a) paleta do `corporate-ledger`; (b) avaliar a vitrine dos quatro; (c) os desvios 1 a 3 (Personalidade da Mostarda, primária da Ardósia, derivados fixados); (d) o teto do boot.

**Arquivos fora da §3.1, por consequência direta:** `sarak-ui/*` e os dois snapshots (gerados), `themePalettes.test.ts` e `rolagem-dos-temas.spec.ts` (espelhos de contagem). `dist/`, `src/buildInfo.ts` e `src/core/Provider/buildInfo.ts` mudam por causa do `npm run build`; `specs/00-indice.md` e os arquivos da plan-198 não são meus.

## Resumo da execução (achado 1 do veredito de 2026-12-01, `corporate-ledger` e prévia final) — 2026-12-01

**Parada atual:** prévia final para o dono avaliar (Ardósia refeita e `corporate-ledger` antes e depois, nos dois modos). A plan segue `🟡` até a aprovação da prévia.

**Achado 1 — a primária da Ardósia chega à tela:**
- Causa confirmada: botão, título, gráfico, foco e item ativo saíam dos papéis da `tinta-azul` (base `#5279ac`, H214). Sem as sobrescritas, o teste novo mede `#5279ac` no botão e `#676f7a` no gráfico.
- `ardosia.ts` passou a declarar 17 papéis derivados da primária (`btnPrimaryBg`, `btnPrimaryText`, `titleColor`, `cardTitleColor`, `navItemActiveColor`, `navActiveMarkerColor`, `sidebarBrandBackground`, `topbarBrandBackground`, `sidebarActiveColor`, `rangeActiveColor`, `switchTrackActiveBg`, `checkboxActiveColor`, `inputFocusBorderColor`, `chartColorPalette`, `cardActionBtnPrimaryBg`, `cardActionBtnHoverBg`, `emphasisColor`), nos dois modos. Os valores são o que o motor calcula de uma semente `monochromatic` na primária de cada modo (`#c4c6e8` no escuro, `#464a94` no claro): todos em H235–237. A faixa da marca (`sidebarBrandBackground` e `topbarBrandBackground`) vale `#c4c6e8` nos dois modos, porque `themePalettes.test.ts` exige a mesma cor nos dois.
- Teste novo: `src/core/Design/presets/themes/__tests__/ardosiaPrimaria.test.ts`. Compõe a Ardósia nos dois modos e confere o matiz (234 a 240, a 20° ou mais de H211) de dez papéis visíveis, que `btnPrimaryBg` é a `primaryColor`, e o `sidebarTone` `surface`.
- Capturas novas da Ardósia: `C:\tmp\sarak-previa-196\vitrine-ardosia\screens\` (10 imagens). Medido: botão primário e título em lavanda, e não mais `#547bad`.

**Decisões do dono aplicadas:**
- `corporate-ledger` em `warm-terra-cotta`, sem a primária fixa `#8158c9` nos dois modos; saiu também o véu lilás da sombra do topo no escuro (`rgba(166,159,232,0.14)` → `rgba(0, 0, 0, 0.4)`).
- Mostarda segue com `executive`.
- Ardósia com `sidebarTone` `surface`: a Personalidade passou de `corporate` (barra lateral `inverse`) para `executive` (barra lateral `surface`, topo `secondary`, item ativo em pílula), no mapa de `themeBars.test.ts`. É a única das compatíveis com a trava (`corporate` dá `inverse`).

**Desvios novos (para o revisor):**
1. **`corporate-ledger` declara `primaryColor` outra vez**, em `#c44310` (claro, o valor que a paleta já calcula) e `#ee7c52` (escuro, contraparte). A primária calculada no escuro (`#d75527`) deixava a engrenagem do topo (botão fantasma, cor `--sarak-primary-color`) a 2,71:1 no cromo; `#ee7c52` dá 6,4:1 sobre o topo. Não é a `#8158c9`, mas é uma primária fixa de novo; se o dono preferir a paleta pura, a alternativa é uma cor de topo própria no escuro.
2. **Ardósia: texto de item da barra** fixado (`#a9b0ba` escuro, `#4f565f` claro): o cargo do usuário caía a 4,30 e 4,42:1 no rodapé da barra `surface`. Tirei a sobrescrita `topbarIconColor` que eu mesma pus: no topo `secondary` claro o ícone caía a 1,55:1.

**Prévia final (`C:\tmp\sarak-previa-196\`):**
- `vitrine-ardosia\screens\` (Ardósia nova, dois modos, lateral e topo, desktop e celular).
- `ledger-antes\screens\` (do `dist/` antes da troca) e `ledger-depois\screens\` (`warm-terra-cotta`), 10 capturas cada.
- `vitrine\index.html` segue valendo para Mostarda, Grafite e Musgo (aprovados).

**Resultados:**
- `npm run verify -- --tier=themes`: tudo verde, **menos `boot:measure`** (472,4 KB, teto 470,5; backlog #5, não mexi). `themes:diversity -- --new`: 8 critérios OK com a Ardósia nova (H237, S44, fundo L30). `tsc --noEmit`: 0 erros.
- Specs de navegador (as nove: `barra-de-topo-estreita`, `contraste-do-cromo-nas-barras`, `contraste-do-cromo-tom-padrao`, `grade-e-camadas`, `teclado-no-cromo-e-no-painel`, `amostras-reais-custo`, `tema-sob-demanda`, `rolagem-dos-temas`, `personalidades-legiveis`): 232 passaram, 0 falharam, depois do rebuild final. Antes dos desvios 1 e 2, `contraste-do-cromo-tom-padrao` reprovava quatro peças (engrenagem do ledger escuro, cargo da Ardósia nos dois modos, ícone do topo da Ardósia clara).
- Build com a trava `plan-196`, solta depois de conferir o conteúdo. A execução foi interrompida duas vezes por desligamento do PC; refiz o que não terminou (a spec de contraste e a bateria inteira).

## Resumo da execução (correção 3: achados 1 a 3 do veredito de 2026-12-01 sobre a Ardósia e a prévia final) — 2026-12-01

**Resultado:** Concluído com pendência (achado fora do escopo, abaixo). **Parada para o dono avaliar a prévia.**

**Estado do worktree ao iniciar** (`git status --short`, sem as linhas de `dist/`, que o build regenera; foto em `status-correcao3.txt` do scratchpad da sessão)
```
 M browser-tests/{amostras-reais-custo,barra-de-topo-estreita,contraste-do-cromo-nas-barras,contraste-do-cromo-tom-padrao,personalidades-legiveis,rolagem-dos-temas,teclado-no-cromo-e-no-painel}.spec.ts
 M browser-tests/fixtures/rolagem-dos-temas-entry.tsx
 M sarak-ui/{GUIA-FRONTEND.md,START-HERE.md,VERSION,catalog.json}
 M specs/00-indice.md
 M specs/plan/plan-196-lote-de-quatro-temas-e-paleta-propria-do-corporate-ledger.md
 M src/buildInfo.ts
 M src/core/Provider/buildInfo.ts
 M src/core/Design/presets/components/cardsThemes.generated.ts
 M src/core/Design/presets/themes/{__tests__/compose.test.ts,__tests__/themeBars.test.ts,__tests__/themePalettes.test.ts,__tests__/themeScrollbars.test.ts,__tests__/themeSetCoverage.test.ts,all.ts,catalog.generated.ts,corporate-ledger.ts,index.ts,loaders.ts}
 M src/core/i18n/presetTexts/themeDescriptions.ts
 M src/features/DesignEngine/Canvas/components/TypographyCatalog.tsx
 M src/features/DesignEngine/Canvas/components/__tests__/{TypographyCatalog.test.tsx,__snapshots__/CardsCatalog.test.tsx.snap,__snapshots__/PresetsCatalog.test.tsx.snap}
?? src/core/Design/presets/themes/{ardosia.ts,grafite.ts,mostarda.ts,musgo.ts}
?? src/core/Design/presets/themes/__tests__/ardosiaPrimaria.test.ts
```
`TypographyCatalog.tsx` e o teste dele estão modificados só por fim de linha (veredito acima): não são meus nem desta rodada.

**O que foi feito**
- **Achado 1 — papéis restantes da família da primária** (`ardosia.ts`, nos dois modos, cada um com a justificativa em comentário):
  - `accentColor` e `tertiaryColor` (`#c5c7df` escuro, `#494e83` claro), `chatUserBg` (`#191927` / `#eaedff`), `switchPulseColor` (`#8486a6` / `#7981d0`) e `sidebarHoverColor` (`rgba(196, 198, 232, 0.14)` / `rgba(214, 220, 255, 0.6)`). Valores: o que o motor calcula de uma semente `monochromatic` na primária de cada modo, com o véu do hover ajustado à barra nova.
  - **A 1ª série do gráfico escuro** sai da semente `chartColorPalette`, e não do `accentColor`: sem a sobrescrita de `accentColor` a 1ª série segue `#828bd7` (H234) e só o `accentColor` volta a `#6e8cc3` (H219). Medi o motor: com `chartColorPalette` `#c5c7e3` (croma baixo) ele devolve `#6394d5` (H214), porque o índigo de croma mínimo fica a 2,95:1 do fundo `#3b4560` e o motor só aceita 3:1 antes de trocar o matiz. A semente nova `#6b72bc` fecha em `#828bd7` (H234). Medido na captura nova: linha do gráfico escuro `#838cd7` (H234), antes `#6695d6` (H215).
- **Achado 2 — `ardosiaPrimaria.test.ts` reescrito** (12 testes): 
  - o caso do gráfico compõe a Ardósia, monta as mesmas entradas de `resolvePalette` (`useEChartsTheme.ts:83`) e confere o matiz da 1ª cor que `deriveCategoricalPalette` devolve (234 a 240, nos dois modos), e não o token de entrada;
  - os papéis do achado 1 entram numa segunda lista (matiz 228 a 242);
  - a barra: `sidebarTone` `surface`, barra escura sem ser mais escura que o fundo e igual à superfície, e item/cargo a 4,5:1 e ícone a 3:1 sobre a barra e o rodapé, nos dois modos.
  - **Prova por mutação em memória** (tema sem cada sobrescrita, composto e passado ao motor):

    | Sem a sobrescrita | Efeito medido |
    |---|---|
    | `chartColorPalette` | 1ª série `#6394d5` (H214): o caso do gráfico reprova |
    | `accentColor` | `accentColor` `#6e8cc3` (H219): o caso da família reprova |
    | `sidebarColor` | barra `#191b1e`: o caso da barra reprova |
    | `sidebarHoverColor` | `rgba(22, 49, 82, 0.6)` (H213): o caso da família reprova |
- **Achado 3 — barra lateral escura na família da superfície** (`ardosia.ts`): `sidebarColor` `#465170` (a superfície fixa), `sidebarFooterBackground` `#3f4a66`, `sidebarBorderColor` `rgba(90, 102, 133, 0.64)`, `sidebarIconColor` `#c4ccdf`, `sidebarItemTextColor` `#d2d8e6`; as irmãs do claro (`#edeff1`, `#d9dee5`, `rgba(217, 222, 229, 0.64)`, `#636a72`) repetem o que a paleta já dava, e o claro não muda. Contrastes sobre a barra escura (e o rodapé): texto 5,5 (6,2), ícone 4,9 (5,5).
  - **`navItemActiveColor` `#c4c6e8` → `#d8daf1`** (mesma família, mais clara): sobre a barra nova com o véu da primária o texto na primária exata mede 3,9:1 (`compose.test.ts` pede 4,5); `#d8daf1` mede 4,7.
- **Prévia** (`C:\tmp\sarak-previa-196\previa-final.html`): barra atual × corrigida, lado a lado, nos dois modos (`ardosia-barra-atual\` e `ardosia-barra-corrigida\`, 10 capturas cada), mais o `corporate-ledger` antes e depois (`ledger-antes\` e `ledger-depois\`, 10 cada). Pixels medidos nas capturas de desktop com barra lateral:

  | | Atual | Corrigida |
  |---|---|---|
  | barra lateral escura | `#191c1f` | `#465271` |
  | item "Relatórios" sob o cursor, escuro | `#18283e` (H215) | `#5a6383` |
  | linha do gráfico, escuro | `#6695d6` (H215) | `#838cd7` (H234) |
  | item sob o cursor, claro | `#d8e6f9` (H215) | `#dfe4f9` (H229) |
  | linha do gráfico, claro | `#484c91` (H237) | `#484c91` (H237) |

**Arquivos alterados**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/core/Design/presets/themes/ardosia.ts` | alterado | achados 1 e 3, descritos acima |
| `src/core/Design/presets/themes/__tests__/ardosiaPrimaria.test.ts` | alterado | achado 2 |
| `dist/`, `src/buildInfo.ts`, `src/core/Provider/buildInfo.ts`, `sarak-ui/*`, catálogo e cartões gerados | regenerados | `npm run build` e `npm run guide` (sem diferença de conteúdo nos gerados de tema: o `themes:catalog:check` segue em dia) |

`corporate-ledger.ts`, `mostarda.ts`, `grafite.ts` e `musgo.ts` não foram tocados nesta rodada.

**Verificações executadas**
- `npx vitest run src/core/Design/presets/themes/__tests__/ardosiaPrimaria.test.ts` → 12 de 12.
- `npx vitest run src/core/Design src/core/Provider/utils src/components/atomic/Navigation` → 2260 passaram, **2 falharam** (`presetsReadable.test.ts`, mostarda e musgo; ver achados fora do escopo). A varredura de hover (`SarakMenuItem.test.tsx`) passou com o véu novo.
- `npm run build` sob a trava `plan-196` (solta depois de conferir o conteúdo) → verde. Vitrine da Ardósia (10 capturas) gerada.
- `npx playwright test --config=browser-tests/playwright.config.ts contraste-do-cromo-tom-padrao contraste-do-cromo-nas-barras grade-e-camadas rolagem-dos-temas` → 17 passaram; `CHROME_DEFAULT_TONE_MEASUREMENTS` com 0 pares abaixo do piso (29 temas, 116 cenas).
- `npm run verify -- --tier=quick` → verde (`tsc`, baseline com tsc, `theme-completeness`, `themes:catalog:check`, `card-presets:check`, `guide:check` e demais).

**Critérios de aceite (achados 1 a 3)**
- [x] Achado 1: a linha do gráfico, o item sob o cursor, o balão e o pulso na família da primária, nos dois modos — evidência: tabela de pixels acima e as quatro mutações.
- [x] Achado 2: o teste confere o que o motor pinta e reprova sem cada sobrescrita — evidência: tabela de mutação.
- [x] Achado 3: barra lateral escura na superfície do tema, com os contrastes medidos — evidência: `ardosiaPrimaria.test.ts`, a spec `contraste-do-cromo-tom-padrao` (0 abaixo) e a vitrine; a escolha entre as duas versões é do dono.
- [ ] A prévia final aprovada pelo dono — pendente: ele avalia `previa-final.html`.

**Decisões e suposições**
- O motor de gráfico limita o que o tema alcança: no escuro, H234 a H240 só passa pela semente `#6b72bc`; é frágil a qualquer mudança do fundo `#3b4560` ou da faixa do motor, e o teste do gráfico acusa se isso mudar.
- `navItemActiveColor` ficou numa tinta mais clara da primária (`#d8daf1`), e não na `#c4c6e8` exata, por causa do contraste (acima). Se o dono quiser a primária exata no item ativo, a alternativa é tirar o véu `sidebarActiveColor`.
- O topo da Ardósia (`secondary`, escala neutra da paleta, `#2b3138` no escuro) não foi tocado: o veredito pediu só a barra lateral. Ao lado da barra lateral nova ele fica mais escuro; é o que a vitrine mostra.
- `chatUserBg` escuro (`#191927`) é o balão mais escuro do assistente, na família da primária.

**Achados fora do escopo (não corrigidos)**
- `src/core/Design/presets/components/__tests__/presetsReadable.test.ts`: **mostarda** e **musgo** reprovam em `bar-tone-primary`, `bar-tone-secondary` e `bar-tone-inverse` (claro): `sidebarItemTextColor` sobre `sidebarColor>colorBgBody`. Vêm do `sidebarItemTextColor` que eu fixei nesses dois temas na rodada anterior (desvio 4 do resumo de 2026-12-01: `#5c5c51` na Mostarda e `#5a5e54` na contraparte do Musgo), que a spec de navegador não mede com os tons da Personalidade. Não passam por esta correção (Mostarda e Musgo ficam como estão), então decisão do revisor: nova rodada para Mostarda e Musgo.

**Pendências / riscos**
- O achado acima: a suíte completa não está verde por causa dele.
- `boot:measure` segue o backlog #5 (472,4 KB, teto 470,5 KB); não mexi.
- Não rodei de novo as nove specs de navegador inteiras (só as quatro ligadas ao cromo, à rolagem e à grade); as demais não leem a barra lateral da Ardósia.

## Resumo da execução (correção 4: achado 1 do veredito de 2026-12-01 sobre Mostarda e Musgo em `presetsReadable`) — 2026-12-01

**Resultado:** Concluído. O veredito indicava ajustar o rodapé; a medição mostrou que o rodapé não é a causa (ver Decisões), e a correção foi outra, dentro do mesmo escopo (só `mostarda.ts` e `musgo.ts`).

**Estado do worktree ao iniciar** (`git status --short`, sem as linhas de `dist/`; 37 linhas)
Os quatro temas novos e o `ardosiaPrimaria.test.ts` como não rastreados; `corporate-ledger.ts`, `all.ts`, `index.ts`, `loaders.ts`, os testes de tema, as specs de navegador, `sarak-ui/*`, os snapshots, `themeDescriptions.ts`, `cardsThemes.generated.ts`, `catalog.generated.ts`, `buildInfo.ts` (dois), `TypographyCatalog.tsx` e o teste dele, `specs/00-indice.md` e esta plan como modificados. Ao entregar, a lista de arquivos é a mesma, mais arquivos de **outra tarefa** que apareceram depois da fotografia e que não toquei: `bin/scaffold/*`, `src/verify/*`, `.agents/skills/ui-integra-consumidor/SKILL.md` (e o espelho em `.claude/`), `docs/migracoes.md`, `sarak-ui/docs/migracoes.md` e `sarak-ui/skill/SKILL.md`.

**O que foi feito**
- `mostarda.ts` e `musgo.ts`: a cor da barra lateral (`sidebarColor`) passa a ser fixada junto com o `sidebarItemTextColor` que já estava fixado, nos dois modos, com a justificativa em comentário. Valores: o que a paleta já calculava para a barra (Mostarda `#efefe8` claro e `#1b1b14` escuro; Musgo `#edf0e9` claro e `#191c15` escuro). O texto segue como estava (Mostarda `#5c5c51` / `#87877c`; Musgo `#84887e` / `#5a5e54`). Por isso a cor da barra de cada tema não muda na tela; o que muda é que os presets de tom de barra deixam de pôr texto escuro sobre barra escura (a barra fica a que o tema declara).
- Os arquivos voltaram ao estado da rodada anterior com essa única inclusão (`sidebarColor`, 2 linhas por tema, uma em cada modo).

**Arquivos alterados**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/core/Design/presets/themes/mostarda.ts` | alterado | `sidebarColor` fixada nos dois modos, com o texto de item que já era fixo |
| `src/core/Design/presets/themes/musgo.ts` | alterado | idem |
| `dist/`, `src/buildInfo.ts`, `src/core/Provider/buildInfo.ts`, `sarak-ui/*` | regenerados | `npm run build` e `npm run guide`; o catálogo e os cartões gerados não mudaram (`themes:catalog:check` em dia) |

`ardosia.ts`, `corporate-ledger.ts` e `grafite.ts` não foram tocados.

**Verificações executadas**
- `npx vitest run src/core/Design/presets/components/__tests__/presetsReadable.test.ts src/core/Design/presets/themes` → 15 arquivos, 403 testes verdes (antes: 2 falhas, Mostarda e Musgo).
- **Mutação, no estado final** (tiro só a barra fixa e deixo o texto fixo, a sobrescrita antiga; arquivos restaurados em seguida): `presetsReadable` reprova de novo, Mostarda e Musgo, em `bar-tone-primary`, `bar-tone-secondary` e `bar-tone-inverse` (claro), `sidebarItemTextColor sobre sidebarColor>colorBgBody`. Restaurado: 31 de 31.
- `npm run build` sob a trava `plan-196` (solta depois de conferir o conteúdo) → verde.
- `npx playwright test --config=browser-tests/playwright.config.ts contraste-do-cromo-tom-padrao contraste-do-cromo-nas-barras grade-e-camadas rolagem-dos-temas` → 17 passaram; `CHROME_DEFAULT_TONE_MEASUREMENTS` com `failedScenes` 0 e `failedPairs` 0 (29 temas, 116 cenas); **0 pares abaixo do piso**.
- `npx vitest run src/core/Design src/core/Provider/utils src/components/atomic/Navigation` → 114 arquivos, 2262 testes verdes (inclui a varredura de hover da barra).
- `npm run verify -- --tier=quick` → **3 falhas, todas da outra tarefa que apareceu no worktree**: `audit:baseline --with-tsc` (`auditor_sectionpointers.mortos` de 0 para 2), `section-pointers:check` (`.agents/skills/ui-integra-consumidor/SKILL.md:332 -> §3.15`) e `check-trail-citation` (`bin/scaffold/checkUpdate/verificationKit.mjs:67` e `.../__tests__/verificationKit.test.mjs:83` citam "veredito"). Nenhum desses arquivos é meu; o resto do quick (inclusive `theme-completeness`, `themes:catalog:check`, `card-presets:check`, `guide:check`) passou na rodada anterior e nada de tema mudou além das 4 linhas.

**Critérios de aceite (achado 1)**
- [x] `presetsReadable.test.ts` verde — evidência: 31 de 31.
- [x] `contraste-do-cromo-tom-padrao` com 0 pares abaixo do piso — evidência: `failedPairs` 0 na saída da spec.
- [x] A mutação que volta a sobrescrita antiga reprova — evidência: tabela acima.
- [x] O texto do item legível nos cinco tons de barra — evidência: `presetsReadable` em todos os presets `bar-tone-*`.

**Decisões e suposições**
- **O rodapé não é a causa**: uma primeira tentativa (rodapé igual à barra, texto da paleta) deixou o `presetsReadable` verde, mas a spec de navegador seguiu com 4,46 e 4,49. A spec mede o cargo do usuário sobre a barra **mais o véu de 5% da cor do marcador** (`USER_STRIP_TINT` em `SarakShellUserWidget.tsx:62`), e não sobre o rodapé; com o texto da paleta, a margem de 4,74:1 sobre a barra cai a 4,48 com o véu. Desfiz essa tentativa.
- **Clarear o marcador não fecha**: com 60% de clareamento o texto só chega a 4,65:1, e o marcador cai a 1,46:1 da barra (piso 3:1).
- **Um texto fixo só serve a uma barra fixa**: com os cinco tons de barra, nenhum texto de uma cor só passa 4,5:1 sobre a barra clara e sobre a primária escura. Fixar a barra é o mesmo que a Ardósia já faz (`sidebarColor` fixa); o efeito colateral é o mesmo.
- **Efeito colateral para o dono ver:** em Mostarda, Musgo e Ardósia, trocar o tom da barra (`sidebarTone`) pelo painel não muda mais a cor da barra, porque a cor declarada pelo tema vale por cima do tom. O texto e os ícones da barra seguem legíveis. Se o dono quiser os tons de barra funcionando nesses temas, o caminho é o texto da paleta com mais margem (mexer no motor da paleta, ou no `USER_STRIP_TINT` do componente), que é decisão fora desta correção.

**Achados fora do escopo (não corrigidos)**
- As três falhas do `--tier=quick` acima, da tarefa em curso em `bin/scaffold`, `src/verify` e `ui-integra-consumidor/SKILL.md`.

**Pendências / riscos**
- A prévia final (Ardósia atual × corrigida e `corporate-ledger` antes e depois, `C:\tmp\sarak-previa-196\previa-final.html`) segue com o dono; esta correção não a muda (Mostarda e Musgo ficam visualmente iguais).
- `boot:measure` segue o backlog #5.

# 10. Veredito

## Veredito — 2026-11-30 — 🔴 Reprovado (proposta do passo 1)

**O que foi verificado e como**
- Não há resumo nesta §9. O que existe é `C:\tmp\sarak-previa-196\proposta.md` e `amostras.html`. Nenhum arquivo do repositório mudou.
- O achado do Bordô confere com o gate: em `gates/scripts/audit/verify_diversity.ts`, a família vermelha vai de H345 a H15. Com o `kinetic-flow` (escuro) em H5, o ponto mais distante dela fica a 20°, e o critério 6 pede 25°. Nenhum vermelho escuro passa, e o vinho do registro cai em magenta (critério 5).
- As paletas propostas (`oliva-dourada`, `granito-cinza`, `tinta-azul` e `oliva-viva`) não estão em tema nenhum hoje (busca por `colorPalette` em `src/core/Design/presets/themes/`).
- Contraste da primária sobre o fundo, nas cores da proposta: Ardósia 5,05:1, Musgo 4,82:1, Grafite 4,56:1, Mostarda 4,55:1 e `corporate-ledger` 4,52:1.
- `amostras.html` foi aberta e vista (captura feita pelo revisor). A coluna do modo oposto de todos os temas mostra a paleta padrão da lib (ciano, violeta e magenta), e não o tema.

**Achados**
1. Proposta, §3 e §1: `tinta-azul` é a paleta da Ardósia **e** a paleta nova do `corporate-ledger`. Isso recria o problema L5 que a plan veio corrigir: dois temas com a mesma paleta. Critério violado: §6 ("`corporate-ledger` tem paleta própria").
   - **Correção:** cada um dos cinco fica com uma paleta que nenhum outro tema usa. Uma das duas troca.
2. Proposta, §3: o `corporate-ledger` com `tinta-azul` (H214, S37, claro) e o Grafite (H215, S16, claro, fundo `#edf4ff`) saem quase iguais na amostra: cinza-azulado sobre papel azulado, com o botão no mesmo tom. O critério 6 não compara os dois, porque o Grafite cai na família neutra e o `corporate-ledger` não é tema novo. Mesmo assim, o lote existe para abrir lacuna, e não para pôr dois claros azul-acinzentados lado a lado.
   - **Correção:** a proposta mostra os dois lado a lado e mede a distância de matiz e de saturação entre eles. Se ficarem a menos de 25° com fundo do mesmo tom, uma das duas paletas troca (por exemplo, o Grafite com fundo neutro de verdade, sem o azul).
3. Proposta, §1: falta o tom e a forma da barra de rolagem de cada tema. A §3.1 os põe **dentro** da proposta do passo 1, pela régua da [[09-temas-e-presets]] §5 ("Cada tema declara a própria barra de rolagem"), e a proposta diz que os fecha no código.
   - **Correção:** uma linha por tema com `scrollThumbTone`, a largura e a folga por tamanho (com pelo menos 2 px de cor) e o contraste do polegar em repouso e no hover, medido nos dois modos (pisos de 2:1 e 3:1).
4. Proposta, §1, e `amostras.html`: o passo 1 pede a paleta "nos dois modos". A tabela dá um modo só, e a amostra do modo oposto é a paleta padrão da lib. O dono não consegue avaliar a contraparte, que é desenho autorado ([[09-temas-e-presets]] §2.1).
   - **Correção:** a proposta traz a contraparte de cada tema: primária, fundo e superfície, com o contraste. A amostra mostra essas cores ou, se ainda não houver contraparte proposta, deixa a coluna em branco com o aviso. A paleta padrão não aparece no lugar.
5. §9 vazia: a parada do passo 1 se registra na §9 (o que foi feito, onde está a prévia e o que se pede ao dono), como em toda parada.

**Pendências de processo**
- As decisões que a proposta pede ao dono (§4 dela) vão a ele depois da correção, junto com a amostra nova. A troca do Bordô pelo Musgo já está conferida no gate e pode ser decidida agora.

## Veredito — 2026-11-30 — 🔵 Proposta corrigida, aguarda decisão do dono

**O que foi verificado e como**
- `C:\tmp\sarak-previa-196\proposta.md` foi lida. `amostras.html` foi aberta e vista (captura do revisor).
- Achado 1: cinco paletas diferentes entre si (`oliva-dourada`, `granito-cinza`, `tinta-azul`, `oliva-viva` e `emerald-mist`), e `tinta-azul` fica só na Ardósia.
- Achado 2: o Grafite tem fundo e superfície neutros sobrescritos (`#f1f1ef` e `#fafaf9`), a 55° de matiz do `corporate-ledger` novo. Os dois aparecem lado a lado na amostra.
- Achado 3: rolagem de cada tema com tom, largura, folga, área de cor (pelo menos 2 px) e contraste do polegar nos dois modos, todos acima de 2:1 e 3:1. A margem é fina no Musgo claro (2,05 e 3,24) e na Ardósia (2,82 e 2,69 em repouso).
- Achado 4: a contraparte de cada tema está na proposta e na amostra, e a paleta padrão saiu da coluna do modo oposto.
- Achado 5: a parada está na §9.

**Achados**
- Nenhum bloqueante na proposta.

**Para a decisão do dono**
- O `corporate-ledger` em `emerald-mist` deixa de ser gêmeo do `aurora-veil`, mas fica a 8° do `data-terminal` (claro, verde, saturação parecida), como a própria proposta avisa (§4 dela). A amostra não mostra os dois lado a lado. Se o dono quiser julgar a vizinhança à vista, a amostra ganha esse par antes do código.

**Pendências de processo**
- As seis decisões da §5 da proposta estão com o dono. Com o ok dele, o executor segue para o passo 2.

**Decisão do dono (2026-11-30): aprovado, com as recomendações do revisor.**
1. **Musgo no lugar do Bordô**, **Ardósia** com as três cores fixas e a contraparte clara da proposta, **Mostarda** com a primária oliva-mostarda (`oliva-dourada`) e **Grafite** com fundo e superfície neutros: aprovados como estão na proposta. O passo 2 segue para os quatro temas novos.
2. **`corporate-ledger`:** a paleta ainda não está decidida. Antes de mexer no tema, a amostra mostra o `corporate-ledger` em `emerald-mist` ao lado do `data-terminal`, nos dois modos, e o executor para só nesse ponto para o dono escolher entre `emerald-mist` e outra paleta sem tema. Os quatro temas novos não esperam essa escolha.
3. Nomes, fontes, Personalidades, contrapartes e rolagem: ficam os da proposta.

## Veredito — 2026-12-01 — 🔴 Reprovado (passos 2 a 5 dos quatro temas)

**O que foi verificado e como**
- Diff:
  - `mostarda.ts`, `grafite.ts`, `ardosia.ts` e `musgo.ts`, cada um com contraparte;
  - ids em `index.ts`, `all.ts` e `loaders.ts`;
  - catálogo e cartões gerados;
  - descrições em `themeDescriptions.ts`;
  - Personalidade e rolagem nos testes de tema;
  - as contagens de 25 para 29 nos testes e nas specs de navegador.
  - Os caminhos fora da §3.1 estão declarados no resumo (`sarak-ui/`, os snapshots, `themePalettes.test.ts`, `dist/` e `buildInfo`) e são consequência direta da mudança.
- `themes:diversity -- --new mostarda,grafite,ardosia,musgo`: o quadro confere com a proposta (Mostarda amarelo/claro S93, Grafite neutro/claro S15, Ardósia azul/escuro H237 com fundo L30, Musgo verde/escuro S47).
- **Mutação, em cópia fora do repositório** (`verify_diversity`):

  | Mutação | Resultado |
  |---|---|
  | sem mutação | verde |
  | Musgo com a paleta do `cyberpunk-neon` (`verde-neon`) | reprova os critérios 3 e 6 |
  | Ardósia com a paleta do `blueprint-protocol` (`azul-projeto`) | **passa**, porque o gate lê só a `primaryColor` sobrescrita (achado 1) |

- **Vitrine aberta e vista** (as 40 capturas existem; os quatro temas foram vistos no desktop com a barra lateral). Pixels da Ardósia escura medidos na captura:
  - fundo `#3c4660`, como na proposta;
  - "Criar o primeiro" e "Primário" em `#547bad`;
  - título de vitrine em azul-claro, e não em lavanda.
- **Amostra `ledger-x-data-terminal.html`** aberta e vista: com `emerald-mist`, a primária do `corporate-ledger` (`#147f5d`) e a do `data-terminal` (`#14804f`) ficam iguais à vista, nos dois modos. Só secundária e destaque diferem.
- Paletas sem tema para o `corporate-ledger`, medidas pelo gate em cópia, com o tema tratado como novo e sem a primária fixa:
  - `emerald-mist`, verde H161, a 8° do `data-terminal`;
  - `warm-terra-cotta`, laranja H17, a 18° do `golden-hour`;
  - `indigo-velvet`, azul H240, a 14° do `neo-brutalism`;
  - `petroleo-profundo`, ciano H174, a 10° do `cyber-retro-wave`;
  - `ocean-breeze` H201, a 7° do `neumorphic-mobile`;
  - `solar-eclipse` H271, a 9° do `aurora-veil`;
  - `ruby-velvet` H349, a 2° do `playful-pastel`.

  Nenhuma paleta existente passa de 25° num claro da mesma família: o catálogo claro está cheio. O critério 6 vale só para tema novo, então isso é informação para a escolha do dono, e não trava.
- A combinação de textura, botão e fonte de título é travada por `themeSetCoverage.test.ts` (`duplicateCombinations`), que roda com `src/core/Design`.
- `npx tsc --noEmit` com 0 erros, `check-audit-baseline` igual ao baseline e `check-trail-citation` OK.

**Achados**
1. `src/core/Design/presets/themes/ardosia.ts:13`: a primária aprovada não chega à tela.
   - A sobrescrita `primaryColor` (`#c4c6e8`, lavanda, H237) muda só o token `primaryColor`.
   - O botão primário, o título e o gráfico saem dos papéis que a paleta `tinta-azul` calcula da base `#5279ac` (H214): a captura mede `#547bad`.
   - A Ardósia aparece como um tema escuro azul a 3° do `blueprint-protocol` (H211), que é a vizinhança que a troca de paleta devia evitar. A "índigo suave" aprovada pelo dono não existe na tela.
   - O gate mede H237 e passa, e a mutação acima mostra que ele passaria com qualquer paleta.
   - **Correção:** a cor que a pessoa vê como primária na Ardósia, nos dois modos, é a aprovada. Isso vale para o botão primário, o título, o gráfico, o anel de foco e o item ativo da barra. Os papéis que a paleta deriva da base passam a seguir a primária fixa, sobrescritos no tema com a justificativa, como já foi feito para campos e camadas (desvio 3). A contraparte clara também.
   - **Prova:**
     - um teste que compõe a Ardósia e confere que `btnPrimaryBg` e a cor do título têm matiz ≥ 236 nos dois modos;
     - as capturas novas da Ardósia na vitrine;
     - o contraste dos pares que o `compose.test.ts` mede.
2. **Desvios que pedem o dono antes da prévia final** (não bloqueiam, estão registrados):
   - **Mostarda com Personalidade `executive`, e não `editorial`.** A trava de `themeBars.test.ts` admite no máximo 3 temas `neutral`/`neutral`, e a Personalidade aprovada era `editorial`.
   - **Ardósia com a barra lateral `inverse`.** Na captura, a barra lateral é quase branca (`#e2eaf4`) num tema escuro. Estava na proposta como token, mas a amostra do passo 1 não a mostrava.
   - A troca da primária da Ardósia (`#b8bae0` → `#c4c6e8`, desvio 2) é refeita no achado 1.

**Fora do escopo, registrado**
- `boot:measure` mede 472,4 KB com os quatro temas (backlog #5, atualizado). A medida é do executor e não foi repetida.
- O gate de diversidade lê a `primaryColor` declarada, e não a primária que a paleta põe na tela. Foi para o backlog (#6), porque a §3.2 deixa os critérios do gate fora desta plan.
- `src/features/DesignEngine/Canvas/components/TypographyCatalog.tsx` e o teste dele aparecem como modificados só por fim de linha (CRLF), sem diferença de conteúdo. Não são de nenhuma das duas plans e não entram em commit.

**Pendências de processo**
- Decisão do dono: a paleta do `corporate-ledger` (relatório na conversa) e os dois desvios do achado 2.
- Depois do achado 1 e da escolha da paleta, a prévia final vai ao dono com os quatro temas e o `corporate-ledger` antes e depois.

**Decisão do dono (2026-12-01): prévia aprovada, com as recomendações do revisor.**
1. A vitrine de Mostarda, Grafite e Musgo está aprovada como está.
2. **`corporate-ledger` em `warm-terra-cotta`**, sem a primária fixa `#8158c9`, nos dois modos.
3. **Mostarda fica com a Personalidade `executive`**, e a trava de `themeBars.test.ts` não muda.
4. **Ardósia com `sidebarTone` `surface`**, no lugar de `inverse`.
5. O achado 1 do veredito de 2026-12-01 segue: a primária aprovada da Ardósia tem de chegar à tela. A vitrine da Ardósia e a do `corporate-ledger` (antes e depois) voltam ao dono.

## Veredito — 2026-12-01 — 🔴 Reprovado (achado 1 da Ardósia e prévia final)

**O que foi verificado e como**
- Diff da rodada:
  - `ardosia.ts` com 17 papéis da primária sobrescritos nos dois modos e `sidebarTone` `surface`;
  - `corporate-ledger.ts` em `warm-terra-cotta`, com `primaryColor` `#c44310` (claro) e `#ee7c52` (contraparte) e a sombra do topo sem o véu lilás;
  - `ardosiaPrimaria.test.ts` novo;
  - a Personalidade da Ardósia em `themeBars.test.ts` (`corporate` → `executive`).
- **Capturas abertas e vistas:** `vitrine-ardosia\screens\` (as 10) e `ledger-antes\screens\` × `ledger-depois\screens\`. Pixels medidos nas capturas de desktop com barra lateral:

  | Peça | Ardósia escura | Ardósia clara |
  |---|---|---|
  | botão primário | `#c4c6e8` (H237) | `#474b94` (H237) |
  | faixa da marca | `#c4c6e8` (H237) | `#c4c6e8` (H237) |
  | linha do gráfico | **`#6494d6` (H215)** | `#464a90` (H237) |
  | item da barra sob o cursor ("Relatórios") | **`#18283e` (H215)** | **`#d8e6f9` (H215)** |
  | balão da pessoa no assistente | **`#0a1c33` (H214)** | `#e4f0ff` (H213) |
  | barra lateral | **`#1a1c1f` (L11)** | `#edeff1` |

- Papéis compostos da Ardósia que seguem no azul da `tinta-azul` (H200 a H225, saturação ≥ 25), medidos por `composeThemeForMode`: 30 no escuro e 29 no claro. Os visíveis na vitrine são `accentColor` e `tertiaryColor` (`#6e8cc3`, H219), `sidebarHoverColor` (`rgba(22, 49, 82, 0.6)`), `chatUserBg` (`#091b32` / `#e4f0ff`) e `switchPulseColor` (`#648bc0`).
- `corporate-ledger`, antes × depois: fundo `#f4f1fe` → `#fff0eb` (claro) e `#0f0d15` → `#150c09` (escuro); botão `#8662d4` → `#d64817`; faixa da marca `#8a62d4` → `#c94817`. A barra lateral segue `inverse` nos dois modos, como antes; só o matiz mudou.
- **Mutação, em cópia fora do repositório** (`src/core/Design/presets/themes`, mais a composição dos dois temas):

  | Mutação | Testes de `presets/themes` | Composição |
  |---|---|---|
  | sem mutação | 365 verdes | — |
  | `corporate-ledger` de volta a `ametista-petroleo` | só `themeCatalogParity` reprova (deriva do catálogo gerado) | botão `#8a62d4` e fundo `#f4f1fe` / `#0f0d15`, **iguais aos do `aurora-veil`** nos dois modos: a mutação da §7 confere |
  | Ardósia sem a sobrescrita de `btnPrimaryBg` | 4 reprovam, entre eles os dois do `ardosiaPrimaria` no escuro | — |
  | Ardósia com `sidebarTone` `inverse` | 4 reprovam (`ardosiaPrimaria`, `themeBars` e `compose` nos dois modos) | — |

- `npx tsc --noEmit` com 0 erros, `check-audit-baseline` igual ao baseline e `check-trail-citation` OK.

**Achados**
1. `src/core/Design/presets/themes/ardosia.ts`: o gráfico do modo escuro continua no azul da paleta (H215), e não na primária aprovada. É uma das cinco peças que o achado 1 do veredito anterior nomeou.
   - O motor de gráfico (`src/components/engines/charts/SubEngines/useEChartsTheme.ts`, `resolvePalette`) monta as séries com `deriveCategoricalPalette` a partir de `chartColorPalette`, `secondaryColor`, `accentColor` e `tertiaryColor`. No escuro, a cor `#c5c7e3` sai da 1ª série e quem pinta a linha é o `accentColor` da paleta (`#6e8cc3`, H219).
   - Os outros papéis visíveis que seguem no azul (o item sob o cursor na barra, o balão do assistente e o pulso do interruptor) são da mesma família: a paleta os calcula da base H214.
   - **Correção:** `accentColor`, `tertiaryColor`, `sidebarHoverColor`, `chatUserBg` e `switchPulseColor` passam à família da primária nos dois modos, sobrescritos com a justificativa, como os 17 de agora. A 1ª série do gráfico escuro tem de sair em H234 a H240.
   - **Prova:** a linha do gráfico e o item sob o cursor medidos na captura nova, nos dois modos.
2. `src/core/Design/presets/themes/__tests__/ardosiaPrimaria.test.ts`: o teste confere o token, e não o que a tela pinta. Ele passa com `chartColorPalette` em H236, e a tela mostra a linha em H215.
   - **Correção:** o caso do gráfico confere a 1ª cor que o motor de gráfico usa (a saída de `deriveCategoricalPalette` com as mesmas entradas de `resolvePalette`), e não o token de entrada. Os papéis do achado 1 entram na lista.
   - **Prova:** sem a sobrescrita de `accentColor`, o teste reprova.
3. `ardosia.ts`, barra lateral no escuro: o tom `surface` pinta a barra com a escala 900 da secundária da paleta (`src/core/Design/palette/tone-plan.ts`, `TONE_SPECS.surface`). O resultado é `#1a1c1f` (L11), quase preto, ao lado do fundo `#3b4560` (L30). A superfície fixa do tema é `#465170`.
   - É a mesma causa do desvio 3 da rodada anterior (derivado da paleta de fundo L5), e a lacuna L3 é justamente o escuro de fundo médio. A decisão do dono foi o tom `surface` no lugar do `inverse` quase branco. Ele ainda não viu o resultado.
   - **Correção:** a cor da barra lateral escura segue a superfície fixa (a família de `#465170`, sobrescrita com a justificativa), com os contrastes da barra medidos (item, cargo do usuário e ícone). A vitrine nova vai ao dono com as duas versões lado a lado, a de agora e a corrigida, e ele escolhe.

**Desvios aceitos, para o dono ver**
- `corporate-ledger` com `primaryColor` fixa de novo (`#c44310` claro, `#ee7c52` escuro), no lugar da paleta pura. As duas ficam na família do `warm-terra-cotta` (H15 a H17), e não é a `#8158c9` que a decisão tirou. No escuro, o botão continua `#d64817` (da paleta) e só os papéis que leem o token, como a engrenagem do topo, usam `#ee7c52`; o título mede `#da582a`. Na captura, isso não destoa.
- A Personalidade da Ardósia passou a `executive`, a única compatível com a barra lateral `surface` sem mudar a trava.

**Pendências de processo**
- A vitrine de Mostarda, Grafite e Musgo e o `corporate-ledger` depois da troca não mudam com esta correção. A prévia do `corporate-ledger` vai ao dono junto com a da Ardósia corrigida.
- O `boot:measure` segue o backlog #5.

## Veredito — 2026-12-01 — 🔴 Reprovado (correção 3: Ardósia resolvida; Mostarda e Musgo ilegíveis com os tons de barra)

**O que foi verificado e como**
- Diff da rodada: só `ardosia.ts` (papéis do achado 1, barra lateral escura na superfície e `navItemActiveColor` `#d8daf1`) e `ardosiaPrimaria.test.ts` (12 casos), mais o que o build regenera. O `corporate-ledger` e os outros três temas não mudaram.
- **Capturas abertas e vistas:** `previa-final.html` (8 imagens, atual × corrigida) e `ardosia-barra-corrigida\screens\` (10). Pixels medidos pelo revisor na captura corrigida (desktop, barra lateral):

  | Peça | Escuro | Claro |
  |---|---|---|
  | barra lateral | `#475271` (antes `#1a1c1f`) | `#edeff1` (igual) |
  | item sob o cursor | `#5a6382` (antes `#18283e`, H215) | `#dfe4f9` (H228) |
  | linha do gráfico | `#828bd7` (H234, antes H215) | `#464a90` (H237) |
  | balão da pessoa | `#1a1a28` (H240) | `#eaedff` (H231) |
  | botão primário | `#c4c6e8` (H237) | `#474b94` (H237) |

  Confere com a tabela do resumo. Os achados 1 e 3 do veredito anterior estão resolvidos na tela.
- **Mutação, em cópia fora do repositório** (`ardosiaPrimaria.test.ts`):

  | Mutação | Resultado |
  |---|---|
  | sem mutação | 12 verdes |
  | sem `chartColorPalette` no escuro | 2 reprovam, entre eles "a 1ª série que o motor de gráfico pinta" |
  | sem `sidebarColor` no escuro | reprova o caso da barra |
  | sem `accentColor` no escuro | reprova o caso da família da primária |

  O achado 2 está resolvido: a trava agora mede o que o motor pinta.
- `npx vitest run presetsReadable.test.ts`, rodado pelo revisor: **2 falhas** (Mostarda e Musgo), as mesmas que o resumo relata.
- `npx tsc --noEmit`, `check-audit-baseline` e `check-trail-citation` foram conferidos na rodada anterior. Esta rodada mexe só em dado de tema e em teste, e o `verify --tier=quick` do executor inclui o `tsc` e o baseline.

**Achados**
1. `src/core/Design/presets/themes/mostarda.ts` e `musgo.ts` (contraparte clara): `presetsReadable.test.ts` reprova `sidebarItemTextColor sobre sidebarColor>colorBgBody` nos presets `bar-tone-primary`, `bar-tone-secondary` e `bar-tone-inverse`, no claro.
   - Causa: o `sidebarItemTextColor` escuro fixado na rodada de 2026-12-01 (`#5c5c51` na Mostarda, `#5a5e54` no Musgo) vale também quando a pessoa aplica um tom de barra escura. Lá, o texto escuro cai sobre a barra escura.
   - A trava estava vermelha desde aquela rodada, e o veredito dela não pegou. O critério da §6 ("todas as travas de tema verdes") não fecha.
   - **Correção:**
     - o cargo do usuário volta a passar em 4,5:1 no rodapé da barra padrão, que era o motivo da sobrescrita;
     - o texto do item continua legível nos cinco tons de barra.
     - Um caminho possível é ajustar o rodapé, em vez do texto, como a Ardósia fez com `sidebarFooterBackground`. Outro caminho é reproduzir o que faz a Ardósia passar com o texto fixado.
   - **Prova:**
     - `presetsReadable.test.ts` verde;
     - `contraste-do-cromo-tom-padrao` com 0 pares abaixo do piso;
     - uma mutação que volte a sobrescrita antiga reprova.

**Para a decisão do dono** (a prévia está pronta e não depende do achado 1)
- **Barra lateral escura da Ardósia:** `C:\tmp\sarak-previa-196\previa-final.html` mostra a barra atual (quase preta) e a corrigida (a superfície do tema), lado a lado.
- **Efeitos da versão corrigida:**
  - o item ativo usa uma tinta mais clara da primária (`#d8daf1`), por contraste;
  - o topo (`secondary`, `#2b3138`) fica mais escuro que a barra lateral.
- **`corporate-ledger`:** antes e depois na mesma página, com `primaryColor` fixa da família terra-cota (desvio aceito no veredito anterior).

**Pendências de processo**
- O resumo traz a foto do worktree e a lista do que não rodou (cinco das nove specs de navegador). Para dado de barra lateral, as quatro specs de cromo, rolagem e grade bastam.

## Veredito — 2026-12-01 — 🔵 Correção 4 conferida, aguarda a prévia do dono

**O que foi verificado e como**
- Diff da rodada: `sidebarColor` fixada em `mostarda.ts` e `musgo.ts`, nos dois modos, ao lado do `sidebarItemTextColor` que já era fixo, com a justificativa em comentário. Ardósia, Grafite e `corporate-ledger` não mudaram.
- A Mostarda e o Musgo não mudam na tela: sem a sobrescrita, a composição devolve a mesma barra (`#efefe8` no claro da Mostarda).
- Fixar a cor da barra lateral no tema é padrão do catálogo: 16 temas existentes já fazem isso (entre eles `blueprint-protocol`, `golden-hour`, `organic-clay` e `editorial-ink`). O efeito colateral relatado (o tom da barra no painel não troca a cor da barra nesses temas) já vale para eles e não é uma classe nova.
- **Mutação, em cópia fora do repositório** (`presetsReadable.test.ts`):

  | Mutação | Resultado |
  |---|---|
  | sem mutação | 31 verdes |
  | Mostarda sem `sidebarColor` no claro | reprova `mostarda` |
  | Musgo sem `sidebarColor` no claro (contraparte) | reprova `musgo` |

- `npx tsc --noEmit` com 0 erros. As três falhas do `--tier=quick` relatadas (`section-pointers`, `trail-citation` e o baseline com tsc) estão em `bin/scaffold/`, `src/verify/` e `ui-integra-consumidor/SKILL.md`, todos da `plan-197`, que corre em paralelo. Nenhuma cai em caminho desta plan: `check-trail-citation` filtrado pelos caminhos dela dá 0 ocorrência.

**Achados**
- Nenhum. O achado 1 do veredito anterior está resolvido.

**Para a decisão do dono**
- A prévia final, em `C:\tmp\sarak-previa-196\previa-final.html`:
  - a barra lateral escura da Ardósia, atual (quase preta) × corrigida (superfície do tema), com a recomendação do revisor pela corrigida;
  - o `corporate-ledger` antes e depois.
- Com o ok, a plan vai a 🟢. O commit separa os caminhos desta plan dos da `plan-197`. Os gerados compartilhados (`sarak-ui/`, `dist/` e `buildInfo`) entram no commit que sair primeiro.

**Pendências de processo**
- `boot:measure` segue o backlog #5 (472,4 KB, teto de 470,5 KB): decisão do dono antes do `npm version`.

## Veredito — 2026-12-01 — 🟢 Aprovado (prévia final aprovada pelo dono)

**O que foi verificado e como**
- O dono aprovou a prévia final (`C:\tmp\sarak-previa-196\previa-final.html`) em 2026-12-01:
  - a barra lateral escura da Ardósia na superfície do tema (`#465170`), que é a versão que está no código;
  - o `corporate-ledger` em `warm-terra-cotta`.
- A correção 4 foi conferida no veredito anterior e o código não mudou desde então.

**Desvios aceitos**
- `corporate-ledger` com `primaryColor` fixa da família terra-cota (`#c44310` claro, `#ee7c52` escuro).
- Ardósia com Personalidade `executive`.
- Mostarda e Musgo com `sidebarColor` fixo, como outros 16 temas do catálogo: o tom de barra do painel não muda a cor da barra lateral neles.

**Pendências de processo**
- Os arquivos gerados que a `plan-197` também regenera (`dist/`, `sarak-ui/`, os dois `buildInfo.ts`) entram no commit da `plan-197`, depois do build final dela.
- A síntese em `09-temas-e-presets` e a remoção desta plan acontecem depois do commit.
