---
tipo: "plan"
titulo: "Lote de quatro temas nas lacunas medidas e paleta própria do corporate-ledger"
objetivo: "Criar quatro temas onde o catálogo tem lacuna medida (claro amarelo, claro neutro, escuro de fundo médio, escuro contido) e dar ao corporate-ledger uma paleta que não seja a do aurora-veil"
dominio: "Temas"
status: "🟡 Em execução"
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
