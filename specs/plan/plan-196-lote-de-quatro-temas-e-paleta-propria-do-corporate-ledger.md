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

# 10. Veredito
