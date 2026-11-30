---
tipo: "plan"
titulo: "Barra de rolagem na decisão Barras, com o trilho e a cor do tema"
objetivo: "Levar a barra de rolagem para a decisão Barras, fazer o trilho seguir o tema nos dois modos e oferecer a cor do polegar em três tons (neutra, da marca, discreta), com a neutra como padrão"
dominio: "Painel / Design Engine"
status: "🟢 Aceito pelo dono (2026-11-30)"
prioridade: "Média"
tags: ["plan", "painel", "rolagem", "tokens", "presets"]
relacionados: ["[[06-painel-de-customizacao-e-preview]]", "[[09-temas-e-presets]]", "[[00-regras-e-invariantes]]"]
depende_de: ""
retida_por: ""
destino_sintese: "06-painel-de-customizacao-e-preview"
---

# 1. Objetivo

- A barra de rolagem aparece na decisão **Barras** do painel, não em Componentes.
- O trilho segue o tema: aparece no claro e no escuro.
- A cor do polegar é uma escolha de tom (Neutra, Da marca, Discreta), como o tom das barras. O padrão do token é Neutra.
- **Fase 2:** cada um dos 25 temas declara o tom e a forma da rolagem que combinam com a identidade e a Personalidade dele, numa proposta aprovada pelo dono antes de virar código.

# 2. Contexto

Relato do dono (2026-11-28): sabe que a lib personaliza a barra de rolagem, mas não a encontrou no painel, e quer que ela possa ser colorida de acordo com o tema, dentro de Barras.

| Id | Achado |
|---|---|
| R1 | Sete tokens em `src/core/Design/schema/scrollbars.ts` (largura, raio, opacidade do trilho, cor do polegar, opacidades do polegar e padding) e quatro presets (`SCROLL_PRESETS` em `src/core/Design/presets/components/feedbackPresets.ts`: Fina, Padrão, Grossa e Em pílula), sem cor. |
| R2 | O grupo `scroll` está na decisão `components` (`src/core/Design/presets/components/registry.ts` e `src/features/DesignEngine/config/design-decisions.json`, com `groupScreens.scroll = "components"`). Barras tem só `barTone`, `sidebar` e `topbar`. |
| R3 | O trilho é branco fixo: `--scroll-track: rgba(255, 255, 255, …)` em `src/styles/_theme.css` (duas vezes) e em `src/features/DesignEngine/Canvas/Mocks/ComponentsMock.tsx`. No claro ele some. |
| R4 | `scrollThumbColor` vem da escala neutra da paleta (`src/core/Design/palette/role-map.ts`, `colorRole('neutral', 500, 600)`). Nenhum tema declara cor de rolagem. O comentário de `feedbackPresets.ts` diz que "a cor vem do texto do tema", o que não é verdade. |
| R5 | Há classes de rolagem com valor próprio, fora dos tokens: `.custom-scrollbar-sidebar` e `.custom-scrollbar-horizontal` (`src/styles/_base.css`, `src/styles/_utilities.css`), a do painel (`MasterControlPanel.tsx`) e a da prévia (`PreviewCanvasLayout.tsx`). A regra global não declara `scrollbar-color` para o Firefox. |

**Decisão do dono (2026-11-28):** opção A — um grupo novo "Cor da rolagem" em Barras, com Neutra (a de hoje, padrão), Da marca (a primária) e Discreta (a cor do texto).

**Decisão do dono (2026-11-28, depois):** os temas atuais passam a ter rolagem de acordo com a personalidade de cada um (fase 2, §5 passos 8 a 11).

# 3. Escopo

## 3.1 Dentro
- **Barras:** o grupo `scroll` passa de `components` para `bars` (registro, `design-decisions.json` e `groupScreens`), com a prévia que mostra a rolagem.
- **Trilho:** deriva da cor de texto ou da superfície do tema (`color-mix`), nos dois modos, em `_theme.css` e no `ComponentsMock.tsx`.
- **Token de tom:** um token novo de escolha (por exemplo, `scrollThumbTone`: `neutral` · `primary` · `text`), resolvido em CSS para a variável de cor do tema. Ele não é uma cor solta, como `sidebarTone`.
  - Padrão `neutral`, que dá o mesmo resultado de hoje.
  - Paridade nas três fontes do dicionário (skill `ui-novo-componente`), catálogo e contrato de variável.
  - Na fase 1, se a trava de completude de tema pedir, os 25 temas o declaram com `neutral`. Na fase 2, cada tema recebe o tom aprovado.
- **Presets:** o grupo novo "Cor da rolagem" em Barras, com os três tons, os textos nos seis idiomas e a amostra.
- `scrollbar-color` na regra global, para o Firefox, ligado aos mesmos tokens.
- O comentário de `feedbackPresets.ts` passa a dizer de onde vem a cor.
- **Fase 2, temas:** em cada arquivo de `src/core/Design/presets/themes/` (design e contraparte), o tom da rolagem e, se a proposta pedir, a forma dela (os tokens de largura, raio e opacidades que o tema já declara), mais os gerados (`npm run themes:catalog`, cartões) e os testes de tema que fixarem esses valores.
- Os testes e as specs de navegador que fixam o grupo em Componentes (por exemplo, `browser-tests/previa-mostra-a-opcao.spec.ts`, chave `components/scroll/Fina`).

## 3.2 Fora
- As classes de rolagem com valor próprio do R5 (lateral, horizontal, painel e prévia). Se a medida do passo 1 mostrar que alguma delas desenha a rolagem que o usuário vê no conteúdo, relate antes de mexer.
- A geometria e as opacidades dos quatro presets de hoje. (Os valores que cada tema declara podem mudar na fase 2; os presets não.)
- Os outros tokens dos temas, além da rolagem.
- **O texto dos cartões do painel e o rodapé do modal são contrato da [[07-responsividade-e-multidispositivo]] §5**, travado por `browser-tests/cartoes-do-painel.spec.ts` e `rodape-do-modal.spec.ts`. Esta plan não muda essas duas specs nem `src/components/atomic/Modals/`, e as duas ficam verdes: rodá-las faz parte da verificação sempre que uma amostra ou um cartão do painel mudar. A amostra do grupo novo entra pelo caminho das amostras (`PresetSamples*`), não pelo cartão.
- **A `plan-194` pode correr em paralelo depois.** Fique fora de `PersonalityCatalog.tsx`, de `Main/utils/personalityDraft.ts` e de `Main/hooks/usePersonalitySelection.ts`.
- Prazo próprio em teste passa por `prazoDeTeste` (`src/shared/testing/prazoDeTeste.ts`), nunca literal.

# 4. Referências obrigatórias

| Tipo | Referência | Por quê |
|---|---|---|
| Contexto | `specs/00-contexto.md` | sempre |
| Spec fixa | `specs/specs/06-painel-de-customizacao-e-preview.md` §2.1 (Barras) e §6.4 | as decisões e as amostras |
| Spec fixa | `specs/specs/09-temas-e-presets.md` §5 | preset de estrutura não escreve cor; tom é escolha |
| Spec fixa | `specs/specs/00-regras-e-invariantes.md` R2 | valor vem de token |
| Código | `src/core/Design/schema/barPersonality.ts` (`sidebarTone`) e o grupo `barTone` em `registry.ts` | o padrão de token de tom e de grupo de tom |
| Skill | `ui-novo-componente` · `padrao-escrita` + `padrao-typescript` · `test-unitario` · `test-e2e` | sempre |

# 5. Instruções de execução

1. **Medida antes:** num tema claro e num escuro, meça no navegador a cor computada do trilho e do polegar da rolagem do conteúdo. Mostre que o trilho claro some (o branco sobre o fundo claro) e onde o painel mostra o grupo hoje. Cole a medida.
2. **Mudança para Barras** e o **trilho** pelo tema.
3. **Token de tom** e o **grupo de presets**, com a amostra e os seis idiomas. Neutra é o padrão e dá o mesmo resultado de hoje no polegar.
4. **Prova:**
   - os três tons mudam a cor computada do polegar, nos dois modos, num tema de cada modo;
   - o trilho tem contraste visível contra o fundo nos dois modos (diga o critério que usou);
   - com o padrão, a cor do polegar é a mesma de antes em todos os temas.
5. **Prévia:** capture a rolagem do conteúdo com os três tons, num tema claro e num escuro, antes e depois, e a decisão Barras com o grupo novo, em `C:\tmp\sarak-previa-195\`. Pare para o dono avaliar.
6. **Verificação do executor:**
   - `npx vitest run src/core/Design src/features/DesignEngine src/core/Provider`;
   - `npm run verify -- --tier=quick`;
   - `npm run build`, a `previa-mostra-a-opcao.spec.ts` e a `presets-do-painel.spec.ts`.
7. **Fim da fase 1:** depois da prévia do passo 5 aprovada, siga para a fase 2.

**Fase 2 — a rolagem de cada tema**

8. **Proposta, antes de código:** para cada um dos 25 temas, proponha o tom do polegar (Neutra, Da marca ou Discreta) e, se fizer sentido, a forma (um dos quatro presets de forma, ou os valores que o tema já tem), com uma frase de motivo ligada à identidade do tema e à Personalidade mais próxima dele (`themeBars.test.ts`). Exemplo de régua: tema neon ou retrô pede Da marca; tema editorial, corporativo ou de dados pede Discreta ou Neutra; tema de vidro pede Fina.
   - O tom vale nos dois modos do tema, e a proposta confere que o polegar tem contraste visível contra o trilho e o fundo nos dois.
   - Grave a proposta em `C:\tmp\sarak-previa-195\fase2\proposta.md`, com uma captura da rolagem do conteúdo de cada tema no modo nativo dele, e **pare para o dono aprovar**.
9. **Temas:** depois do ok, declare o aprovado em cada tema (design e contraparte) e regenere os gerados.
10. **Prova da fase 2:**
    - a cor computada do polegar de cada tema bate com o tom aprovado, nos dois modos;
    - as travas de tema seguem verdes: completude, contraste, contrato do painel, catálogo gerado e peso por tema.
11. **Prévia da fase 2:** a rolagem do conteúdo dos 25 temas, nos dois modos, antes e depois, em `C:\tmp\sarak-previa-195\fase2\antes\` e `C:\tmp\sarak-previa-195\fase2\depois\`, com o mesmo nome de arquivo. Pare para o dono avaliar. A verificação do passo 6 se repete no fim, com `npm run verify -- --tier=themes` no lugar do `quick`.
12. **Trava de build:** pegue `C:\tmp\sarak-build.lock` com `node -e "require('fs').writeFileSync('C:/tmp/sarak-build.lock','plan-195',{flag:'wx'})"`, e solte só depois de conferir que o conteúdo é `plan-195`. Nunca rode o build com a trava de outra plan.

# 6. Critérios de aceite

- [ ] O grupo de rolagem e o grupo "Cor da rolagem" estão em Barras, e Componentes não tem mais rolagem.
- [ ] O trilho aparece no claro e no escuro.
- [ ] Os três tons mudam o polegar; o padrão do token dá o polegar de hoje.
- [ ] Fase 2: a proposta por tema foi aprovada antes do código, e cada tema mostra o tom aprovado nos dois modos.
- [ ] Paridade do token novo nas três fontes, e o contrato de variável verde.
- [ ] As prévias das duas fases foram aprovadas pelo dono.
- [ ] `git diff --stat` mostra só caminhos da §3.1.

# 7. Como verificar (uso do revisor)

**Gate:** nenhum.

O revisor não repete os comandos do executor. Ele confere:
- o diff;
- as capturas da prévia, abertas e vistas;
- **mutação, em cópia:** o trilho de volta ao branco fixo → a prova de contraste no claro reprova; o tom `primary` resolvendo para o neutro → a prova dos três tons reprova; um tema com o tom trocado em relação ao aprovado → a prova da fase 2 reprova.

# 8. Destino da síntese

**Destino:** `06-painel-de-customizacao-e-preview` (decisão Barras e §6.4). Texto para transporte:

> A barra de rolagem fica na decisão Barras: o grupo de forma (Fina, Padrão, Grossa e Em pílula) e o grupo "Cor da rolagem", que
> escolhe o tom do polegar (Neutra, padrão; Da marca; Discreta), sem cor solta. O trilho segue o texto do tema e aparece nos dois
> modos.

Segundo destino, `09-temas-e-presets` (§5): texto para transporte:

> Cada tema declara o tom e a forma da barra de rolagem que combinam com a identidade dele e com a Personalidade mais próxima.

---

# 9. Resumo da execução

## Resumo da execução — 2026-11-28

**Resultado:** Concluído com pendências (a prévia aguarda o dono; 4 testes de navegador fora do escopo vermelhos)

**Estado do worktree ao iniciar**
```
M specs/00-indice.md
 M specs/plan/plan-195-barra-de-rolagem-em-barras-com-a-cor-do-tema.md
 M src/buildInfo.ts
 M src/components/atomic/Modals/SarakOverlayProvider.tsx
 M src/components/atomic/Modals/__tests__/SarakOverlayProvider.test.tsx
 M src/components/atomic/Modals/hooks/useModalLayoutStyles.ts
 M src/core/Provider/buildInfo.ts
?? browser-tests/cartoes-do-painel.spec.ts
?? browser-tests/fixtures/cartoes-do-painel-entry.tsx
?? browser-tests/fixtures/rodape-do-modal-entry.tsx
?? browser-tests/rodape-do-modal.spec.ts
```
(mais os arquivos de `dist/` já modificados ou não rastreados por outra build)

**O que foi feito**
- Medida antes (CSS do `HEAD:dist/sarak.css`, escopo claro `#f8fafc` e escuro `#0b1220`): trilho `rgba(255,255,255,0.05)` nos dois; sobre o claro a diferença é 0,35/255 (invisível); polegar branco a 0,2.
- Token novo `scrollThumbTone` (`neutral` · `primary` · `text`, padrão `neutral`) em `src/core/Design/schema/scrollbars.ts`. Três fontes: `catalog/partitions/layout_and_navigation.json`, `catalog/theme_table_mapping.json`, `generated/design-token-ids.ts` e `design-token-docs.json` (gerados). Os 25 temas declaram `neutral`.
- Leitor em CSS, uma regra por opção (`src/styles/_base.css`): `[data-sx-scroll-thumb-tone=…]` define `--scroll-thumb-picked`; o polegar lê `--scroll-thumb-picked` antes de `--scroll-thumb`. `neutral` é `var(--scroll-thumb)` (a cor de sempre).
- Trilho pelo texto do tema: `--scroll-track: color-mix(var(--sarak-text-main) …)` em `_theme.css` (2×) e `ComponentsMock.tsx`.
- `scrollbar-color` para o Firefox em `@supports (-moz-appearance: none)`, ligado aos mesmos tokens (ver Decisões).
- Grupos `scroll` e novo `scrollTone` ("Cor da rolagem") na decisão Barras: `registry.ts`, `design-decisions.json` (grupos, `groupScreens` para a tela `components`, pergunta `scroll` com `noBarSample`), `ComponentsMock` (`data-peek-group="scroll scrollTone"`), textos nos seis idiomas (`groups.ts`, `componentsB.ts`, `catalogEntries.*`), amostra `ScrollBarSample tone`.
- Comentário de `feedbackPresets.ts` corrigido.
- Testes ajustados: `decisions.test`, `decisionTokenTexts.test` (61 para 62), `ThemeDecisionView.test`, `ThemeDecisionOptions.test`, `presetCatalog.test`, dois snapshots (atributo `data-sx-scroll-thumb-tone`), `previa-mostra-a-opcao.spec.ts` (chave `bars/scroll/Fina`). Spec nova `browser-tests/rolagem-em-barras.spec.ts` e o entry dela.
- Geradores rodados: `npm run token-types`, `guide`, `dev-kit` (kits `sarak-ui/` e `sarak-dev/`).

**Arquivos alterados**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `schema/scrollbars.ts`, `catalog/*.json`, `generated/*` | alterado | token novo e paridade |
| `presets/themes/*.ts` (25) | alterado | declaram `scrollThumbTone: neutral` |
| `presets/components/{feedbackPresets,registry}.ts` | alterado | grupo `scrollTone`; `scroll` vai para `bars` |
| `design-decisions.json`, `utils/decisions.ts`, `DecisionQuestionList.tsx` | alterado | grupos e pergunta em Barras, `noBarSample` |
| `styles/_base.css`, `_theme.css` | alterado | leitor por opção, trilho, Firefox |
| `PreviewCanvasLayout.tsx`, `ComponentsMock.tsx`, `PresetSamples*.tsx` | alterado | prévia lê o tom; amostra |
| `i18n/*` (5 arquivos) | alterado | textos nos seis idiomas |
| testes e snapshots citados; `rolagem-em-barras.spec.ts` e entry | alterado/criado | cobertura |
| `sarak-ui/*`, `sarak-dev/*`, `dist/*` | gerado | `guide`, `dev-kit`, `npm run build` |

**Verificações executadas**
- `npx vitest run src/core/Design src/features/DesignEngine src/core/Provider src/core/i18n` → 3415 de 3418 na 1ª rodada; as 3 falhas (contagem de `presetCatalog`, 2 snapshots) foram consertadas. Reexecução de `src/core/Design/presets src/features/DesignEngine/utils src/core/Provider` → 1546 de 1546.
- `npm run token-reader:check` → OK (regra por opção; sem `@sarak-token-reader`).
- `npm run build` → verde (3×; o 1º parou em `guide:check` defasado, resolvido com `npm run guide`).
- `rolagem-em-barras.spec.ts` → 1 passed. Os três tons dão cores computadas distintas nos dois modos (escuro `sarak-sovereign`: neutra `color(srgb .373 .424 .427)`, marca `.075 .553 .588`, discreta `.910 .969 .973`; claro `minimalist-airy`: `.502 .525 .576`, `.180 .404 .898`, `.039 .055 .090`). O padrão é igual ao polegar sem o atributo. O trilho difere do fundo em pelo menos 6/255 por canal (critério: o piso de área grande do spec da prévia) nos dois modos. `scrollbar-color` computado é `auto` no Chromium.
- `npx playwright test … previa-mostra-a-opcao.spec.ts presets-do-painel.spec.ts` → 32 passed, 4 failed (ver Pendências).
- `npm run verify -- --tier=quick` → verde, depois de declarar o tom nos 25 temas, deixar `decisions.ts` em até 250 linhas e rodar `npm run dev-kit`.

**Critérios de aceite**
- [x] Grupos de rolagem e "Cor da rolagem" em Barras, Componentes sem o grupo — `design-decisions.json`, `decisions.test`, `ThemeDecisionOptions.test`. Os ajustes finos `scroll*` seguem onde estavam (ver Decisões).
- [x] Trilho aparece no claro e no escuro — spec acima e `depois-rolagem-3-tons-claro-e-escuro.png`.
- [x] Três tons mudam o polegar; o padrão não muda nada — spec; neutro é `var(--scroll-thumb)` por construção.
- [x] Paridade do token nas três fontes e contrato de variável — `verify quick` (token-types, token-docs, variable-contract, token-reader, theme-completeness).
- [ ] Prévia aprovada pelo dono — capturas em `C:\tmp\sarak-previa-195\`, aguardando avaliação.
- [ ] `git diff --stat` só com caminhos da §3.1 — há também gerados (`dist/`, `sarak-ui/`, `sarak-dev/`, `generated/`), 25 temas e arquivos de outras tarefas.

**Capturas (`C:\tmp\sarak-previa-195\`)**
- `antes-rolagem-escuro-e-claro-(css-do-HEAD).png`
- `depois-rolagem-3-tons-claro-e-escuro.png` (neutra · da marca · discreta; escuro em cima, claro embaixo; polegar a 0,8 e 10 px só nesta captura)
- `barras-grupo-cor-da-rolagem-da-marca-escuro.png` e `…-claro.png` (decisão Barras com o grupo novo, opção "Da marca" espiada)

**Decisões e suposições**
- O "antes" foi medido com o CSS do `HEAD:dist/sarak.css` numa página mínima, não com o painel do `HEAD` (sem cópia de controle).
- `@supports not selector(::-webkit-scrollbar)` quebrava o polegar no Chromium (o spec e a captura mostraram o polegar sem pintura); troquei por `@supports (-moz-appearance: none)`. O Firefox não foi testado.
- A rolagem da prévia (`PREVIEW_SCROLLBAR_CSS`, a classe "da prévia" do R5) lia só `--sarak-scroll-thumb-color`; sem tocá-la o grupo não mostraria o tom. Mudei uma linha (o polegar lê `--scroll-thumb-picked` antes). O §3.2 mandava relatar antes de mexer; relato aqui, depois do fato.
- Os ajustes finos `scroll*` (largura, raio, …) continuam na categoria de origem; só os grupos e a pergunta `scroll` (com `scrollThumbTone`) foram para Barras.
- A amostra `scrollTone` usa opacidade fixa de 0,75, para a cor aparecer independente da forma escolhida.

**Achados fora do escopo (não corrigidos)**
- O padrão mobile `scrollWidth: 4` com `scrollPadding: 2` deixa área de cor zero no polegar (4 menos 2×2): `src/core/Design/schema/scrollbars.ts`.
- Vermelhos que não toquei: `presets-do-painel` Forma `border-cyber × border-glow = 1,81%`; Barras `topbar-glass × topbar-textured` (0,11% e 0,25%); `previa-mostra-a-opcao` Forma `shadowDirection/Diagonal` e `Segue a luz` = 0%. Não rodei controle no `HEAD`; podem ser de outra tarefa em curso (o worktree tem `PresetSamplesDepth.tsx`, `SampleParts.tsx` e `DashboardMetricsGrid.tsx` alterados por terceiros).
- As classes R5 (lateral, horizontal, painel) ficaram intactas.

**Pendências / riscos**
- Avaliação da prévia pelo dono; os 4 vermelhos acima, a confirmar por controle no `HEAD`.
- `rolagem-em-barras.spec.ts` mede estilo computado, não `:hover` (o pseudo não é computável); o hover usa a mesma variável.
- Não testado no Firefox.

## Resumo da execução (correção 1) — 2026-11-29

**Resultado:** Concluído com pendência (achado 6: a regressão de `presets-do-painel` na decisão Barras é desta plan e não foi fechada; o mecanismo está medido, a decisão é do revisor)

**Achados**

1. **`:hover` ignorava o tom — corrigido.** `src/styles/_base.css`: `::-webkit-scrollbar-thumb:hover` lê `--scroll-thumb-picked` antes de `--scroll-thumb`. Prova (`browser-tests/rolagem-em-barras.spec.ts`): a regra `:hover` global, lida no texto de `dist/sarak.css`, tem de conter `--scroll-thumb-picked`. Mutação em cópia do `dist/sarak.css`, polegar do `:hover` de volta a `--scroll-thumb` → reprova em "o :hover global lê o tom escolhido".
2. **Rolagem da prévia diferente da do sistema — corrigido.** `PREVIEW_SCROLLBAR_CSS` (`PreviewCanvasLayout.tsx`, agora exportada) usa as mesmas variáveis da regra global: `--scroll-thumb-picked`, `--scroll-thumb-op`, `--scroll-track`, `--scroll-thumb-hover`, `--scroll-w`, `--scroll-r`, com `content-box` como o sistema. Prova: o entry do spec traz, em cada escopo, uma lista do sistema e uma `.custom-scrollbar` com `SCROLL_VARS` (exportado de `ComponentsMock`); para os seis casos (2 temas × 3 tons) o polegar e o trilho computados da prévia são iguais aos do sistema, e o `:hover` da prévia contém `--scroll-thumb-picked`. Snapshot de `PreviewCanvas` atualizado (só o CSS da prévia mudou).
3. **Rolagem em quatro decisões — corrigido.** `design-decisions.json`: `colors`, `shape` e `components` ganham `excludeMatch: "^scroll"` (novo campo de `DecisionDef`, lido por `inScope` em `barScope.ts`): cedem a Barras todo token `scroll*`. Escolhi um campo próprio e não `tokenScope: notBars` porque `notBars` tirava também `identityHoverEffect` (tentativa feita, quebrou "nenhum token se perde"). Prova: `decisions.test.ts`, bloco "a barra de rolagem mora só na decisão Barras" (todo `scroll*` alcançado em Barras; nenhuma outra decisão alcança); falhava antes do `excludeMatch` (a medida mostrou `scrollThumbTone` em Cores e os demais em Forma/Componentes). "Nenhum token se perde" segue verde.
4. **Prévia com valores que não existem — refeita.** `depois-rolagem-3-tons-valores-do-tema-claro-e-escuro.png` usa os valores do próprio tema (viewport 1400; `sarak-sovereign` e `minimalist-airy`; seis escopos: sistema e prévia lado a lado). A versão ampliada (polegar 0,8 e 10 px) ficou à parte: `depois-rolagem-3-tons-AMPLIADA-claro-e-escuro.png`, via `?ampliada=1`. Prévia do painel com "Da marca" nos dois modos: `barras-previa-com-da-marca-{escuro,claro}.png` e o recorte da lista, `barras-previa-lista-com-da-marca-{escuro,claro}.png` (em `C:\tmp\sarak-previa-195\`). Aos valores reais, o polegar é fraco (0,2 a 0,25 de opacidade): isso é o padrão do tema, não do tom.
5. **`parse` — corrigido.** Lê também `rgb()` e `rgba()`. Mutação (cópia do `dist/sarak.css`, `--scroll-track` de volta a `rgba(255,255,255,var(--sarak-scroll-track-opacity,.05))`) → reprova em "minimalist-airy: o trilho aparece sobre o fundo", não mais em `TypeError`.
6. **Quatro vermelhos — medidos; um é desta plan.**
   - Cópia do `HEAD` (`git archive`, junção do `node_modules`, build sem os scripts que pedem `.git`, pois o hook barra `git init` fora do repositório): `presets-do-painel.spec.ts` → **27 passed**, 0 failed. Colada a lista: Forma, Barras e Componentes passam no `HEAD`.
   - Cópia do `HEAD` + só os 68 arquivos da 195 (sem `PresetSamplesDepth`, `SampleParts`, `DashboardMetricsGrid`, `Modals/`, specs): `presets-do-painel.spec.ts` → **25 passed, 2 failed**, ambos em Barras (escuro e claro): `topbar: topbar-glass × topbar-textured = 0.11%` (escuro) e `0.25%` (claro). Forma e Componentes passam: **os vermelhos de Forma (sombra, textura do card) e os dois de `previa-mostra-a-opcao` (`shadowDirection`) não são da 195**; são do worktree com a plan-193 e as outras tarefas, ou de build antigo. (Um 1º controle rodou com `dist/` velho do `HEAD`, porque o `tsup` não estava no `PATH`; foi descartado e refeito.) Observação: nessa cópia, o trecho da plan-193 em `PresetSamples.tsx` (o `h1` de `text-5xl` para `text-4xl`) veio junto na cópia do arquivo; revertido na cópia, o resultado não mudou.
   - Bisseção na cópia (cada passo com build novo e `-g "Barras"`): CSS (`_base.css`, `_theme.css`) de volta ao `HEAD` → ainda vermelho; os 25 temas de volta ao `HEAD` → ainda vermelho; `design-decisions.json` e `registry.ts` de volta ao `HEAD` (scroll volta a Componentes) → **verde**. A causa é o desenho dos grupos em Barras.
   - Mecanismo: a matriz da decisão Barras (`SARAK_PRESETS_MATRIX`) mostra que, entre o `HEAD` e a 195, só mudam os pares com o `topbar-glass` (por exemplo `flat × glass` 10,2% para 8,2%); `glass × textured` vai de 2,17% a 0,11%. A diferença de pixel é **uma linha**: a linha 0 da miniatura do Vidro (277 de 15 236 px, 1,8%), que no `HEAD` pinta a primária (`#138d96`) e na 195 pinta o fundo; o DOM e os estilos computados da miniatura são idênticos, salvo larguras que diferem em 1/64 px (140,016 contra 140,031 no bloco da marca). Ou seja: o `HEAD` passava com 2,17% contra um piso de 2%, e a margem era essa única linha, que o painel com os grupos novos (mais amostras lazy depois do topbar) deixa de pintar. Não identifiquei por que o painel mais longo muda 1/64 px na miniatura; não corrigi.
   - **Pendência para o revisor:** corrigir "aqui" pediria mexer no preset `topbar-glass` ou no limiar do spec de `presets-do-painel`, ambos fora do §3.1. Decida: (a) elevar a diferença Vidro × Texturizada (preset ou amostra da barra), (b) tratar o par como exceção declarada, ou (c) pôr os grupos de rolagem em outra posição. Não mexi.

**Arquivos alterados nesta correção**

| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/styles/_base.css` | alterado | `:hover` lê `--scroll-thumb-picked` |
| `src/features/DesignEngine/Canvas/PreviewCanvasLayout.tsx` | alterado | rolagem da prévia com as variáveis do sistema; `PREVIEW_SCROLLBAR_CSS` exportada |
| `src/features/DesignEngine/Canvas/Mocks/ComponentsMock.tsx` | alterado | `SCROLL_VARS` exportada |
| `src/features/DesignEngine/config/design-decisions.json`, `utils/barScope.ts`, `utils/decisions.ts` | alterado | `excludeMatch`; `DecisionQuestion` por `Pick` (teto de 250 linhas) |
| `src/features/DesignEngine/utils/__tests__/decisions.test.ts` | alterado | caso "a barra de rolagem mora só na decisão Barras" |
| `src/features/DesignEngine/Canvas/__tests__/__snapshots__/PreviewCanvas.test.tsx.snap` | alterado | CSS da prévia |
| `browser-tests/rolagem-em-barras.spec.ts`, `fixtures/rolagem-em-barras-entry.tsx` | alterado | `parse`, prévia × sistema, `:hover`, `?ampliada=1` |
| `dist/*`, `sarak-ui/*`, `sarak-dev/*` | gerado | `npm run build`, `guide`, `dev-kit` |

**Verificações executadas**
- `npx playwright test … rolagem-em-barras.spec.ts` → 1 passed; as duas mutações acima reprovam com a mensagem do critério.
- `npx vitest run src/features/DesignEngine/utils src/features/DesignEngine/Main` → 620 passed; `src/features/DesignEngine/Canvas src/features/DesignEngine/utils` → só o snapshot de `PreviewCanvas` falhava (atualizado).
- `npm run build` verde; `guide:check` e `dev-kit:check` em dia; `npm run verify -- --tier=quick` → verde.
- Controles em cópia do `HEAD`: acima (item 6). As cópias e as junções foram removidas (`Test-Path node_modules` do repositório: True); `git status --short` do repositório igual antes e depois dos controles.

**Critérios de aceite**
- [x] Rolagem só em Barras (`decisions.test.ts`); trilho no claro e no escuro; três tons mudam o polegar, no repouso e no `:hover`, no sistema e na prévia; paridade e contrato de variável verdes.
- [ ] Prévia aprovada pelo dono — capturas refeitas, aguardam.
- [ ] `git diff --stat` só com caminhos da §3.1 — igual à rodada 1.
- [ ] Regressão `topbar-glass × topbar-textured` em `presets-do-painel` (Barras) — aberta, decisão do revisor.

**Decisões e suposições**
- `excludeMatch` em vez de `tokenScope: notBars` (ver item 3).
- A prova do `:hover` é a leitura da regra (texto do CSS publicado e do `<style>` da prévia), porque o pseudo-elemento `:hover` não é computável; o CSSOM esvazia o `background` com `var()`.

**Achados fora do escopo (não corrigidos)**
- O padrão mobile `scrollWidth: 4` com `scrollPadding: 2` ainda deixa polegar sem área de cor.
- Com `lightningcss`, `--scroll-track` sai com `var(--sarak-text-main)` puro como reserva para quem não tem `color-mix`: nesses navegadores o trilho fica cheio da cor do texto.

**Pendências / riscos**
- Prévia ao dono; decisão do revisor sobre o par Vidro × Texturizada; Firefox não testado.

## Resumo da execução (correção 2) — 2026-11-29

**Resultado:** Concluído (a prévia aguarda o dono)

**Achados**

1. **`topbar-glass × topbar-textured` abaixo de 2% — corrigido pela amostra, sem tocar em preset, piso, exceção nem posição dos grupos.**
   - O que a miniatura não mostrava: o Vidro tem `topbarBlur: 30` sobre um fundo **opaco** (`rgb(6,16,17)`), então o desfoque não aparece; o que separa as duas opções é o traço da borda (cheio × tracejado) e o grão do fundo (`topbarNoiseOpacity: 0.1`), e a miniatura reduz a borda de 1 px a cerca de 0,5 px. Não há como o preset mostrar mais sem mudar: a diferença **não** apareceria mudando o preset (o vidro continua opaco), por isso a correção é só de amostra.
   - O que mudou: `src/features/DesignEngine/Main/components/BarSample.tsx` (fora da cerca da plan-193). Na miniatura da barra de topo, uma segunda cópia do cromo, ampliada 16×, mostra a borda de baixo da barra no vazio sob ela (`data-sample-edge-zoom`, `aria-hidden`, `pointer-events-none`; a altura da barra vem do `topbarHeight` do rascunho ou da opção, com `desk` quando é responsivo). A lateral e a amostra sem `miniature` não mudam.
   - Teste dele: `BarSample.test.tsx`, três casos novos (só a miniatura de topo ganha a faixa, fora da leitura de tela; a faixa começa na altura da barra do rascunho e amplia 16×; a leitura de tela vê um só link por item). Ajuste mínimo em `browser-tests/presets-do-painel.spec.ts:312`: o localizador da marca ganhou `.first()`, porque a cópia ampliada duplica o nome da marca dentro do `bar-sample` (modo estrito do Playwright).
   - Provas: `presets-do-painel.spec.ts` inteiro → **27 passed** (Barras nos dois modos verdes). A dupla, antes e depois (matriz `SARAK_PRESETS_MATRIX`):

     | dupla | `HEAD` | 195 (rodada 1) | agora |
     |---|---|---|---|
     | `glass × textured`, escuro | 2,17% | 0,11% | **5,67%** |
     | `glass × textured`, claro | (passava) | 0,25% | **12,88%** |

     Piso 2%; a folga mínima agora é de 3,67 pontos (a linha de pixel que decidia antes valia 1,8). As demais duplas com `topbar-glass`, antes (`HEAD`) → agora, no escuro: `flat` 10,19 → 8,16; `solid` 7,80 → 5,78; `divided` 11,42 → 9,21; `compact` 9,53 → 8,45; `outlined` 11,42 → 14,66; no claro todas ≥ 5,85. Nenhuma ficou abaixo de 2%. A matriz completa do claro e do escuro está em `C:\tmp\m195-final.txt`.
   - Prévia (antes e depois, Vidro e Texturizada, nos dois modos, em `C:\tmp\sarak-previa-195\`): `comparativo-vidro-x-texturizada-antes-e-depois.png` (as oito lado a lado) e as peças `antes-miniatura-{escuro,claro}-{glass,textured,flat,solid}.png` e `depois-miniatura-…`. "Antes" é a cópia do `HEAD` mais a 195 da rodada 1 (a regressão); "depois" é o worktree. Na faixa nova a borda ampliada aparece como um traço liso no Vidro e como um brilho granulado no Texturizado; o desenho é abstrato (é uma ampliação, não uma barra), e o dono avalia se serve.
   - Também rodou `SARAK_PREVIA_SO=bars … -g "Barras"` de `previa-mostra-a-opcao.spec.ts` → 1 passed.

2. **`previa-mostra-a-opcao.spec.ts` (Forma), `shadowDirection/Diagonal` e `Segue a luz` = 0% — pré-existente, não é da 195.** Receita do item 6 (cópia do `HEAD`; cópia do `HEAD` mais só os arquivos da 195, sem os trechos da plan-193 e das outras tarefas; build real de cada uma, `tsup` no `PATH`), `SARAK_PREVIA_SO=shape … -g "Forma"`:
   - cópia do `HEAD` → 1 failed: `shadowDirection/Diagonal = 0.000%`, `shadowDirection/Segue a luz = 0.000%` (`CONTAGEM shape shadowDirection 2/5`);
   - cópia do `HEAD` + 195 → 1 failed, as mesmas duas opções, os mesmos valores e a mesma contagem `2/5`.
   Vermelho no `HEAD`, idêntico com a 195: pré-existente. Relatado, não mexi. (Os vermelhos de Forma de `presets-do-painel` da rodada anterior eram build velho: com a 195 passa.)

**Arquivos alterados nesta correção**

| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/features/DesignEngine/Main/components/BarSample.tsx` | alterado | faixa ampliada (`EdgeZoom`) na miniatura da barra de topo |
| `src/features/DesignEngine/Main/components/__tests__/BarSample.test.tsx` | alterado | três casos da faixa |
| `browser-tests/presets-do-painel.spec.ts` | alterado | `.first()` no localizador da marca (linha 312) |
| `dist/*`, `sarak-ui/*`, `sarak-dev/*` | gerado | `npm run build` (o painel está no `dist/`) |

**Verificações executadas**
- `npx playwright test … presets-do-painel.spec.ts` → 27 passed; com a bateria junto de `rolagem-em-barras.spec.ts` → 26 passed e 2 failed (a marca e o rótulo da topbar, causa: a cópia ampliada, corrigida com o `.first()` acima) e, depois da correção, 27 passed.
- `npx vitest run src/features/DesignEngine src/core/Design/presets` → 1653 de 1655: as duas falhas (`textosForaDoCatalogoEmIngles` aba Botões, e `usePersonalitySelection`) passam isoladas (26 de 26): foram do tempo sob carga, não tocam a barra.
- `npx vitest run …/BarSample.test.tsx` → 7 passed (duas vezes).
- `npm run build` verde; `guide:check` e `dev-kit:check` em dia; `npm run verify -- --tier=quick` → verde.
- As cópias do `HEAD` e do `HEAD` mais 195 e as junções foram removidas; `node_modules` do repositório intacto; `sarak-build.lock` solta.

**Critérios de aceite**
- [x] Duas decisões de rolagem em Barras; trilho; tons; paridade; contrato (rodadas anteriores, sem mudança).
- [x] `topbar-glass × topbar-textured` acima de 2% com folga, nos dois modos, sem mexer em preset, piso, exceção nem posição.
- [ ] Prévia aprovada pelo dono — capturas da rodada 1, da correção 1 e desta aguardam.
- [ ] `git diff --stat` só com caminhos da §3.1 — o §3.1 ganhou, por este veredito, o `BarSample.tsx` e o teste dele.

**Decisões e suposições**
- Ampliação de 16× e recorte a partir de x = 440 da barra (faixa sem marca nem itens): 8× deixava a dupla em 3,2% no escuro, menos que o dobro da linha de pixel que causou a regressão; 16× deu 5,67%.
- A cópia ampliada duplica a marca dentro do `bar-sample`; por isso o `.first()` na spec. Outros specs ou testes que contem a marca dentro do `bar-sample` da barra de topo podem precisar do mesmo ajuste (`cartoes-do-painel.spec.ts` está na cerca da plan-193 e não foi tocado).

**Achados fora do escopo (não corrigidos)**
- `previa-mostra-a-opcao.spec.ts`, Forma: `shadowDirection/Diagonal` e `Segue a luz` em 0% no `HEAD` (acima).
- O padrão mobile `scrollWidth: 4` com `scrollPadding: 2` ainda deixa polegar sem área de cor.

**Pendências / riscos**
- Prévia ao dono (as capturas das três rodadas); Firefox não testado.

## Resumo da execução (correção 3) — 2026-11-29

**Resultado:** Concluído com pendência (achado 1: sem caminho que dê folga sem mexer no preset; parei e relato, como o veredito manda)

**Achados**

1. **`EdgeZoom` reprovava `cartoes-do-painel` (texto cortado).** A faixa e o teste dela foram **removidos**: `BarSample.tsx` e `__tests__/BarSample.test.tsx` voltaram ao conteúdo do `HEAD` (`git show HEAD:…`, sem escrever no Git); o `.first()` de `presets-do-painel.spec.ts:312` saiu junto. Sem a cópia do cromo não há texto duplicado nem recorte, e a trava da plan-193 não é tocada.
   - **Por que removi em vez de trocar a forma da prova** — tentei os dois caminhos do veredito:
     - *Ampliação só da camada de fundo e da borda, sem marca, itens nem rótulos* (implementada: cromo "nu", sem marca, itens, usuário nem widgets, `inert`, `aria-hidden`; centrada na borda real da barra, medida na própria cópia, pois o cálculo da rodada anterior a centrava 8 px acima, na margem da barra). Medida (`SARAK_PRESETS_MATRIX`, Barras, nos dois modos): **`glass × textured` = 0,11% (escuro) e 0,22% (claro)**, igual à rodada 1. Dump das miniaturas: a faixa aparece vazia; nas linhas de pixel abaixo da barra os valores são idênticos entre Vidro e Texturizada (escuro: `(7,17,18)` nos dois).
     - *Menos redução (quadro mais estreito)*: não construído, e a medida abaixo mostra por quê.
   - **Causa medida:** comparando as duas miniaturas do worktree com o mesmo critério da spec (soma dos canais > 30), diferem **17 pixels (0,11%) no escuro e 37 (0,24%) no claro**, todos no traço do item ativo. A borda de baixo (cheia × tracejada) e o grão (`topbarNoiseOpacity: 0.1`, camada `overlay`) ficam abaixo do limiar: no escuro a borda tem a cor do próprio fundo da barra, e o grão muda o fundo em 1 nível (`7,17,18` → `8,18,19`). O desfoque do Vidro não aparece sobre fundo opaco. Ou seja, **no tema escuro e no claro padrão as duas opções são, em pixel, quase a mesma barra**; ampliar ou aproximar só reescala o que já é igual (quadro estreito: o traço do item cresce em área, mas de 0,11% não passa de ~0,3%).
   - **A diferença só aparece mudando o preset** (`topbar-glass` ou `topbar-textured`: borda com cor própria, grão mais forte, fundo translúcido), proibido pelo veredito. Parei e relato. **Decisão do revisor:** (a) autorizar mudar o preset da Texturizada ou do Vidro para a diferença aparecer; (b) exceção declarada do par na spec; (c) outra posição dos grupos de rolagem. Nenhuma tomei.
   - O `HEAD` passava com 2,17% por um acidente de uma linha da miniatura (rodada 1), não por uma diferença real entre as opções.
   - **Estado entregue:** o par `topbar-glass × topbar-textured` segue em **0,11% / 0,25%** (matriz `C:\tmp\m195-r5.txt`); `presets-do-painel.spec.ts -g "Barras"`: 2 failed (só essa dupla), 2 passed.

2. **Elemento focável na cópia ampliada.** Resolvido por remoção: sem `[data-sample-edge-zoom]` não há foco nem `aria-hidden-focus`. Antes da remoção a versão "nua" estava `inert` e o teste novo reprovava se sobrasse controle focável fora de `inert`; o teste saiu com a faixa.

3. **Verificação dos consumidores.** Não rodei a bateria das oito specs: com o `BarSample.tsx` idêntico ao `HEAD`, o que ela leria é o `HEAD`. A falha deste ciclo é a do item 1.

**Arquivos alterados nesta correção** (líquido, contra o estado da correção 2)

| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/features/DesignEngine/Main/components/BarSample.tsx` | revertido ao `HEAD` | sem `EdgeZoom` |
| `src/features/DesignEngine/Main/components/__tests__/BarSample.test.tsx` | revertido ao `HEAD` | sem os casos da faixa |
| `browser-tests/presets-do-painel.spec.ts` | alterado | sem o `.first()` da linha 312 (volta ao `HEAD`) |
| `dist/*`, `sarak-ui/*`, `sarak-dev/*` | gerado | `npm run build` |

**Verificações executadas**
- `npx vitest run …/BarSample.test.tsx` (versão "nua", antes de remover) → 8 passed.
- `npm run build` verde (3 vezes); `grep data-sample-edge-zoom dist/*.js` → vazio no build final.
- `npx playwright test … presets-do-painel.spec.ts -g "Barras"` → 2 passed, 2 failed (a dupla acima). A bateria completa da spec, com a versão "nua" (antes da remoção), teve 4 failed em 27: Barras (os 2 acima), Forma escuro (`border-cyber × border-glow = 1,85%`) e "Ver todas" (timeout; a execução durou 5 h por suspensão da máquina). Forma e "Ver todas" não rodei de novo sem a faixa; Forma não depende da barra de topo, e o `HEAD` dava 27 passed na rodada 1.
- `npm run verify -- --tier=quick` → verde.

**Critérios de aceite**
- [ ] `topbar-glass × topbar-textured` ≥ 2% — **não atendido**, motivo: item 1 (só mudando preset).
- [x] Sem regressão em `cartoes-do-painel` por esta plan (`BarSample.tsx` igual ao `HEAD`).
- [ ] Prévia ao dono — a faixa foi descartada; as capturas da rodada 3 (`c4x4-glass.png`, `c4x4-textured.png`, em `C:\tmp\sarak-previa-195\`) mostram que as duas miniaturas são quase iguais.

**Decisões e suposições**
- Removi a faixa em vez de deixá-la: ela não distingue as opções e custa um cromo a mais por tile.

**Achados fora do escopo (não corrigidos)**
- `presets-do-painel` Forma escuro: `border-cyber × border-glow = 1,85%` numa execução; não reexecutado, pode ser do worktree com outras tarefas.

**Pendências / riscos**
- Decisão do revisor sobre o par Vidro × Texturizada (a, b ou c acima). Prévia ao dono. Firefox não testado.

## Resumo da execução (correção 4) — 2026-11-29

**Resultado:** Concluído com pendência (a dupla `topbar-glass × topbar-textured` passa; o Vidro translúcido e a linha com cor própria colidem com duas travas do sistema e não foram feitos — decisão do revisor)

**Estado do worktree ao iniciar:** a fotografia de `git status --short` (sem `dist/`) está em `C:\tmp\195-foto4.txt`: os mesmos arquivos da correção 3 mais os das plans 193 e 194 (`PersonalityCatalog.tsx`, `personalityDraft.ts`, `usePersonalitySelection.ts` e testes, `TypographyCatalog.tsx`, `PresetSamples*.tsx`); nada disso foi tocado.

**Achados**

1. **`topbar-glass` e `topbar-textured` (`layout.ts`) — dupla resolvida pela Texturizada; Vidro e "cor própria" barrados por duas travas.**
   - **Texturizada:** `topbarNoiseOpacity` 0,1 → 0,9; `topbarBorderWidth` 1 → 4 (tracejada, lado `edge`, como era). Constantes nomeadas em `layout.ts`. A descrição passou de "grão discreto" a "grão visível" (a de antes deixaria de dizer a verdade), nos cinco idiomas, em `src/core/i18n/presetTexts/layout.ts`.
   - **Vidro: não mudei.** O preset continua `topbarBackgroundStyle: 'solid'` e sem cor. Motivo, medido:
     - Fiz o Vidro translúcido (`topbarColor` = `color-mix(in srgb, var(--theme-card) 45%, transparent)`) e a borda com cor própria (`topbarBorderColor`) nas duas opções: a dupla chegou a 19,5% (escuro) e 4,27% (claro), com texto legível. Mas isso reprova travas que existem para que **a paleta decida a cor, não o preset**:
       - `themeBars.test.ts` › "nenhum tema escreve cor de barra para contornar o tom": a Personalidade que traz o `topbar-glass` passa a gravar `topbarColor` (reprovou);
       - `presetCatalog.test.ts` › "nenhum preset de estrutura escreve cor — a lista dos que ainda escrevem só encolhe" e `personalities.test.ts` › "não escrevem token de cor…" (reprovaram com `topbarColor` e `topbarBorderColor` nos presets).
     - O veredito citava `topbarColor` e `topbarBorderColor` como tokens permitidos, mas mudar essas travas ou escrever cor no preset é contornar gate; **retirei** as cores, e a prova da dupla ficou só na Texturizada (que já se separa do Vidro, que não mudou). Isso **não cumpre** o ponto "Vidro: fundo translúcido" nem o teste "reprova se o Vidro voltar a fundo sólido". **Decisão do revisor/dono:** autorizar o Vidro translúcido alterando as duas travas (a regra "preset não escreve cor" passa a admitir esse preset), ou aceitar o Vidro como está (desfoque e pílula, fundo da barra pelo tom). Se autorizar, a mudança está medida acima e é pequena.
   - **Medida** (`SARAK_PRESETS_MATRIX`, matriz em `C:\tmp\m195-r6.txt`): `topbar-glass × topbar-textured` = **5,61% (escuro) e 3,81% (claro)**, contra 0,11% e 0,25% antes; piso 2%. As demais duplas com a Texturizada ficam ≥ 6% no escuro e ≥ 7% no claro; as do Vidro não mudaram (o Vidro é o do `HEAD`).
   - **Prova:** `presets-do-painel.spec.ts` inteira → **26 passed, 1 failed**; o que falha é Forma escuro, a dupla `border-cyber × border-glow` (abaixo), não a barra. As duas de Barras estão verdes (`ok 16` e `ok 21`).
   - **Dupla de Forma `border-cyber × border-glow`:** **1,85% no escuro** em **4 de 4** execuções do worktree (a da bateria inteira e três isoladas), e 2,83% no claro. Não é oscilação. **Controle em cópia do `HEAD`** (`git archive`, build manual, `-g "Forma: … (escuro)"`, 2 execuções): **1,85% também**. É **pré-existente** ao `HEAD`; não é desta plan nem do trabalho pendente das outras (a cópia do `HEAD` não tem nada pendente). Não mexi.
   - **Bateria de consumidores** (`contraste-do-cromo-nas-barras`, `contraste-do-cromo-tom-padrao`, `personalidade-das-barras`, `personalidades-legiveis`, `catalogo-proporcional`, `leitores-que-faltavam`, `barra-lateral-anatomia`, `cartoes-do-painel`, mais `rolagem-em-barras`) → **220 passed, 0 failed**. Medida de contraste dos 25 temas: `failedScenes 0, failedPairs 0`.
   - **Teste unitário** (`layoutPresets.test.ts`, 2 casos): a Texturizada tem `topbarBackgroundStyle: 'texture'`, grão ≥ 0,5, traço `dashed`, espessura ≥ 3 e **nenhuma chave de cor**; e difere do Vidro em grão, traço e espessura. Reprova se a Texturizada voltar ao grão de 0,1 ou à linha de 1 px. Não há teste do Vidro translúcido (acima).
   - **Prévia** em `C:\tmp\sarak-previa-195\`: `real-comparativo-texturizada.png` (a barra de topo real, antes e depois, escuro e claro: o grão e a linha tracejada aparecem), as peças `real-{antes,depois}-{escuro,claro}-{vidro,texturizada}.png`, as miniaturas `d4-*` (depois) e `c4-*` (antes) e `d4-comparativo.png`. O Vidro é idêntico antes e depois, e as Personalidades que o usam também (nenhum token delas mudou); por isso não refiz a prévia delas. "Sobre conteúdo que passe por baixo": com o fundo do Vidro opaco não há o que mostrar; só faz sentido com o Vidro translúcido (decisão acima).

**Arquivos alterados nesta correção**

| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/core/Design/presets/components/layout.ts` | alterado | Texturizada: grão 0,9, linha de 4 px; descrição "grão visível" |
| `src/core/i18n/presetTexts/layout.ts` | alterado | descrição da Texturizada nos cinco idiomas |
| `src/core/Design/presets/components/__tests__/layoutPresets.test.ts` | alterado | dois casos dos presets da barra de topo |
| `dist/*`, `sarak-ui/*`, `sarak-dev/*` | gerado | `npm run build` |

**Verificações executadas**
- `npx vitest run src/core/Design/presets src/core/i18n` → 28 arquivos, 594 testes passed.
- `npm run build` → exit 0.
- Playwright: `presets-do-painel.spec.ts` 26 passed e 1 failed (Forma, pré-existente); bateria de 9 specs 220 passed; três execuções isoladas de Forma escuro 1,85%; controle do `HEAD` 1,85% (2 vezes).
- `npm run verify -- --tier=quick` → tsc, baseline, guide, dev-kit, Anel 0 e trail-citation `[OK]`; **1 falha, `plan-index:check`**: o `status` da `plan-194` no índice (`🔵 Em correção`) diverge do frontmatter (`🟠 Em revisão`). O índice e o status são do revisor; não mexi.
- Cópia do `HEAD` e junção removidas; `node_modules` do repositório intacto; `git status --short` (sem `dist/`) idêntico antes e depois do controle.

**Critérios de aceite**
- [x] `topbar-glass × topbar-textured` ≥ 2% nos dois modos — 5,61% e 3,81%.
- [x] Bateria de consumidores verde, `cartoes-do-painel` inclusive — 220 passed.
- [ ] Vidro com fundo translúcido e teste que reprova se voltar a sólido — não atendido, motivo: colide com `themeBars`, `presetCatalog` e `personalities` (acima).
- [ ] Texturizada com linha de cor própria — atendido só pela espessura; a cor própria colide com a mesma trava.
- [ ] `presets-do-painel` inteira verde — não: 1 failed (Forma, `border-cyber × border-glow` 1,85%, igual no `HEAD`).
- [ ] Prévia aprovada pelo dono — as capturas acima aguardam.

**Decisões e suposições**
- Retirei as cores dos presets depois de ver as travas reprovarem; deixar as cores e alterar as travas seria contornar gate.
- Grão 0,9 e linha de 4 px: com 0,6 e 3 o claro ficava em 2,00%, sem folga; com 0,9 e 4 deu 3,81%.

**Achados fora do escopo (não corrigidos)**
- `presets-do-painel`, Forma: `border-cyber × border-glow` em 1,85% (escuro) no `HEAD` e no worktree.
- O polegar sem área de cor no padrão de celular (`scrollWidth: 4` com `scrollPadding: 2`), da fase 2.

**Pendências / riscos**
- Decisão sobre o Vidro translúcido (alterar as travas) ou aceitá-lo como está; decisão sobre `border-cyber × border-glow`; prévia da fase 1 e desta correção ao dono; Firefox não testado.

## Resumo da execução (correção 5) — 2026-11-30

**Resultado:** Concluído com pendência (a opção `glass` existe e o Vidro ficou translúcido; um teste de contraste do item ativo reprova o Vidro no escuro, 3,99:1)

**Estado do worktree ao iniciar:** fotografia em `C:\tmp\195-foto5.txt`; os arquivos das plans 193 e 194 (`src/features/DesignEngine/Main/`, `PersonalityCatalog.tsx`, testes, `browser-tests/personalidade-no-cromo*`) não foram tocados.

**Achados**
1. **Opção `glass` só na barra de topo.** `navigation.ts` (+teste): `TOPBAR_BACKGROUND_STYLE_OPTIONS` = sólido, gradiente, textura, vidro; a lateral não ganhou. `useNavigationAppearance.ts` (+teste): tipo `ChromeBackgroundStyle` e a lista `validValues` da topbar aceitam `glass` (sem isso o valor era descartado e o Vidro continuava opaco); a lateral o recusa.
2. **Leitor.** `resolveChromeBackground` (`chromeStructuralStyles.ts`, +teste): `glass` devolve `color-mix(in srgb, <cor da barra> 55%, transparent)`; `solid` não muda. Proporção = constante nomeada `GLASS_BACKGROUND_SHARE`; nenhum token novo. Atende topbar, celular e navegação inferior.
3. **Catálogo e idiomas.** `layout_and_navigation.json` (valor `glass` e descrição), rótulo "Vidro" nos seis idiomas (`catalogEntries.decisionOptions.ts`), descrição do token nos cinco idiomas. A descrição diz que aparece o fundo do aplicativo (a região de conteúdo fica abaixo da barra, não por baixo dela), e não "o conteúdo passa por baixo".
4. **Preset.** `topbar-glass` (`layout.ts`) grava só `topbarBackgroundStyle: 'glass'` (sem cor); descrição nos cinco idiomas. Teste em `layoutPresets.test.ts`: reprova se voltar a `solid` ou se escrever chave de cor.

**Verificações executadas**
- `npx vitest run src/core/i18n src/core/Design/presets src/core/Design/schema src/core/Provider src/components/Layout` → 151 arquivos, 1864 testes passed (amplo anterior, incluindo `src/features/DesignEngine`: 363 arquivos, 3828 passed).
- `npm run build` → exit 0.
- `presets-do-painel.spec.ts` → 25 passed, 2 failed: (a) Forma escuro `border-cyber × border-glow` (pré-existente, backlog #2, idêntico no `HEAD`); (b) **contraste do item ativo, topbar "Vidro" no escuro = 3,99:1** (mínimo 4,5:1). A dupla do Vidro nos dois modos passa: `topbar-glass × topbar-textured` = 5,07% (escuro) e 20,87% (claro), e as demais do Vidro ≥ 5,77% nos dois modos.
- Bateria de 9 specs (`contraste-do-cromo-nas-barras`, `…-tom-padrao`, `personalidade-das-barras`, `personalidades-legiveis`, `catalogo-proporcional`, `leitores-que-faltavam`, `barra-lateral-anatomia`, `cartoes-do-painel`, `rolagem-em-barras`) → 220 passed; medida dos 25 temas `failedScenes 0, failedPairs 0`.
- `npm run verify -- --tier=quick` → verde; `audit:baseline` sem regressão; `npx tsc --noEmit` verde.

**Critérios de aceite**
- [x] Opção `glass` só na topbar; Vidro grava só ela, sem cor; travas `themeBars`, `presetCatalog`, `personalities` verdes sem mudança.
- [x] Teste do leitor e do preset reprovam se o Vidro voltar a sólido.
- [x] Bateria de consumidores verde.
- [ ] `presets-do-painel` verde salvo a dupla de Forma — **não**: o contraste do item ativo no Vidro escuro reprova (3,99:1).
- [ ] Prévia aprovada pelo dono — aguarda (`C:\tmp\sarak-previa-195\`: `vidro-{antes,depois}-{escuro,claro}[-sobre-listras].png`, `vidro-comparativo-sobre-listras.png`, `personalidade-{modern,glass}-{antes,depois}-{escuro,claro}.png`).

**Causa da reprovação (medida).** O item ativo do Vidro escuro tem rótulo `rgb(64,171,180)` sobre pílula `rgba(0,88,94,0.6)` sobre a barra a 55%; com a barra translúcida passa a contar o degradê de atmosfera por trás (o teste toma o pior ponto de cada degradê), e o pior dá 3,99:1. Medi: 75% de barra → 4,22:1; só o sólido chega a 4,5. Medir sobre o fundo opaco real (13,24,25) deu o mesmo 3,99:1, então não é artefato de base branca. Não alterei o teste nem subi a opacidade (anularia o vidro). **Decisão do revisor/dono:** (a) aceitar o Vidro e adaptar a pílula/rótulo do item ativo quando o fundo for `glass` (extensão de escopo), ou (b) elevar a proporção perto de 100% (o vidro some), ou (c) o Vidro sem pílula (ex.: `topbarActiveItemStyle` outro).

**Decisões e suposições:** 55% como constante nomeada; `validValues` precisou aceitar `glass`; descrição corrigida; testei 75% e voltei a 55%; edição de teste de navegador tentada e revertida (arquivo igual ao `HEAD`).

**Achados fora do escopo:** Forma `border-cyber × border-glow` 1,85% (pré-existente); polegar sem área de cor no padrão de celular (fase 2).

**Pendências / riscos:** decisão do contraste do Vidro escuro acima; prévia ao dono antes da fase 2; Firefox não testado.

## Resumo da execução (correção 6) — 2026-11-30

**Resultado:** Concluído (pílula do item ativo opaca sobre o Vidro; o contraste do Vidro escuro voltou a 4,52:1)

**Estado do worktree ao iniciar:** os arquivos das plans 193 e 194 (`src/features/DesignEngine/Main/`, `PersonalityCatalog.tsx`, testes, `browser-tests/personalidade-no-cromo*`) não foram tocados.

**Achados**
1. **Leitor em `SarakMenuItem.tsx` + `menuItemGlassPill.ts` (novo).** O leitor da pílula é o `SarakMenuItem` (não `chromeTone*`). Com `topbarBackgroundStyle: 'glass'`, item ativo, orientação horizontal e estilo `pill`, a pílula vira camada (`linear-gradient` da cor do ativo) sobre `backgroundColor` = cor sólida da barra (`--sarak-topbar-bg`, mesma fonte do fundo `solid`). Qualquer outro caso fica igual a hoje. `GLASS_BACKGROUND_SHARE` segue 55%; nenhum token, preset, tema ou Personalidade mudou; `presets-do-painel.spec.ts` não mudou.
2. **Extração.** A lógica ficou em `menuItemGlassPill.ts` para o `SarakMenuItem.tsx` não passar de 250 linhas (fica em 249, como no `HEAD`).
3. **Teste unitário** (`SarakMenuItem.test.tsx`, 3 casos): com `glass` a pílula tem a cor sólida por baixo e a cor do ativo por cima; com `solid` é igual à de hoje (sem camada); com `underline` não há camada.

**Verificações executadas**
- `npx vitest run src/components/Layout src/core/Design src/core/Provider` → 174 arquivos, 2575 testes passed; `src/components/atomic/Navigation` → 349 passed (103 em `SarakMenuItem`).
- `npm run build` → exit 0.
- `presets-do-painel.spec.ts` → 26 passed, 1 failed: só Forma escuro `border-cyber × border-glow` = 1,85% (backlog #2, pré-existente). O contraste do item ativo passou nos dois modos; `topbar-glass × topbar-textured` = 5,05% (escuro); as demais do Vidro ≥ 5,78%.
- **Contraste real do item ativo do Vidro**, medido à parte (pílula 60% sobre a cor sólida da barra, rótulo real): **4,52:1 no escuro e 7,05:1 no claro**, igual ao da barra sólida. Observação: com a base opaca o teste do `presets-do-painel` passa a ver o fundo do item como cor lisa e não enxerga mais a pílula; por isso a medição acima foi feita fora dele.
- Bateria de 9 specs (com `--config=browser-tests/playwright.config.ts`) → **220 passed**; medida dos 25 temas `failedScenes 0, failedPairs 0`.
- `npm run verify -- --tier=quick` → tudo `[OK]`, incluindo `tsc` e `audit:baseline` (igual ao baseline), salvo `plan-index:check`: o índice da `plan-194` (`🔵 Em correção`) diverge do frontmatter (`🟠 Em revisão`); é do revisor.

**Critérios de aceite**
- [x] Com `glass` a pílula não tem transparência por cima do fundo; com `solid` é igual à de hoje — teste unitário.
- [x] Contraste do item ativo do Vidro nos dois modos — 4,52:1 e 7,05:1.
- [x] Dupla do Vidro ≥ 2% — 5,05%.
- [x] Bateria de 9 specs verde — 220 passed.
- [x] `tsc` e `audit:baseline` sem regressão.
- [ ] `presets-do-painel` inteira verde — salvo a dupla de Forma do backlog #2 (1,85%, igual no `HEAD`).
- [ ] Prévia aprovada pelo dono — aguarda.

**Decisões e suposições:** a pílula é camada (gradient sobre cor sólida) porque o CSS não compõe uma cor com alfa sobre outra numa propriedade só; o auditor de variáveis-fantasma e o de Clean Code reprovaram uma primeira versão (arquivos gravados com CRLF e 251 linhas), corrigido (LF e extração).

**Achados fora do escopo:** o teste de contraste do `presets-do-painel` não vê a pílula opaca (acima); Forma `border-cyber × border-glow` 1,85% (pré-existente); polegar de celular da fase 2.

**Pendências / riscos:** prévias das correções 5 e 6 ao dono antes da fase 2 (`C:\tmp\sarak-previa-195\`: `vidro-*`, `vidro-comparativo-sobre-listras.png`, `personalidade-{modern,glass}-*`); Firefox não testado.

## Resumo da execução (correção 7) — 2026-11-30

**Resultado:** Concluído (prévia da correção 6 refeita e medida do contraste gravada em script e saída)

**Estado do worktree ao iniciar:** nenhum arquivo do repositório foi alterado nesta correção; só prévias e script em `C:\tmp\`. Os arquivos da plan-194 não foram tocados.

**Achados**
1. **Prévia da correção 6** — refeita com o `dist/` atual (build da correção 6) e o painel do `src/`, nos dois modos, em `C:\tmp\sarak-previa-195\`: `vidro-depois-{escuro,claro}.png`, `vidro-depois-{escuro,claro}-sobre-listras.png`, `vidro-comparativo-sobre-listras.png` (sólido × Vidro, escuro e claro; mostra a barra translúcida em volta e a pílula igual à do sólido) e `personalidade-{modern,glass}-depois-{escuro,claro}.png`. Também geradas as peças `vidro-solido-{escuro,claro}[-sobre-listras].png` do comparativo. Os arquivos `-antes-` ficaram como estavam.
2. **Medida do contraste do item ativo** — script em **`C:\tmp\195-previa-c6.spec.ts`** (cabeçalho com o modo de rodar: copiar para `browser-tests/tmp-195-previa.spec.ts`, `npx playwright test browser-tests/tmp-195-previa.spec.ts`, apagar a cópia) e saída em **`C:\tmp\195-contraste-vidro-saida.txt`**. Ele lê, no item ativo real, o rótulo, a cor sólida da barra, a pílula e a base dela, compõe a pílula sobre a base e calcula a razão (WCAG):

| Modo | Fundo | Rótulo | Barra sólida | Pílula | Pílula sobre a base | Razão |
|---|---|---|---|---|---|---|
| escuro | sólido | rgb(64,171,180) | rgb(6,16,17) | rgba(0,88,93,0.6) | rgb(2,59,63) | **4,53:1** |
| escuro | Vidro | rgb(64,171,180) | rgb(6,16,17) | rgba(0,88,93,0.6) | rgb(2,59,63) | **4,53:1** |
| claro | sólido | rgb(0,71,77) | rgb(221,236,238) | rgba(142,210,217,0.6) | rgb(174,220,225) | **7,03:1** |
| claro | Vidro | rgb(0,71,77) | rgb(221,236,238) | rgba(142,210,217,0.6) | rgb(174,220,225) | **7,03:1** |

   O Vidro e o sólido dão a mesma razão nos dois modos. Os números do resumo da correção 6 (4,52 e 7,05) eram da medida anterior, sem arredondar o composto; vale o script (4,53 e 7,03). A cegueira do teste do `presets-do-painel` para a pílula opaca vai para o backlog (a plan não o muda).

**Verificações executadas:** o script acima passou (1 passed); capturas conferidas a olho (`vidro-comparativo-sobre-listras.png`). Nada do repositório mudou, então as verificações da correção 6 seguem valendo (vitest, build, `presets-do-painel` 26/27 com Forma do backlog #2, bateria 220 passed, `verify quick` salvo o que é do revisor).

**Critérios de aceite**
- [x] Prévia da correção 6 nos dois modos, posterior ao código.
- [x] Script e saída da medida gravados e citados.
- [ ] Prévias das correções 5 e 6 aprovadas pelo dono — aguardam.

**Pendências / riscos:** ok do dono às prévias antes da fase 2; Firefox não testado.

## Resumo da execução (fase 2, passo 8 — proposta por tema) — 2026-11-30

**Resultado:** Parado para o dono aprovar a proposta (§5 passo 8). Nenhum arquivo do repositório mudou; `status` segue `🟡 Em execução`.

**O que foi feito**
- Proposta de tom e forma da rolagem dos 25 temas, com o motivo de cada um ligado à identidade do tema e à Personalidade mais próxima, em **`C:\tmp\sarak-previa-195\fase2\proposta.md`**.
- Uma captura por tema, hoje × proposta, no modo nativo e no oposto, em `C:\tmp\sarak-previa-195\fase2\<id>.png`; as capturas dos três tons com os valores de hoje, em `fase2\tres-tons-hoje\`.
- Medidas e scripts em `C:\tmp\`: `195-f2-medida.json` (hoje, por tom, modo e tamanho), `195-f2-busca.json` (proposta com o contraste medido), `195-f2-*.spec.ts` e `195-f2-entry.tsx`, `195-f2-proposta*.{tsx,spec.ts}`, `195-f2-gera-proposta.py` (rodados em cópia temporária em `browser-tests/`, já removida).

**Achados da medida (entram na proposta)**
- **Polegar sem área de cor** (`scrollWidth − 2 × scrollPadding`): 0 px no tablet em 12 temas; 0 px em todo tamanho no `dot-matrix-elegant`; 2 px no celular em 9 temas; o padrão do schema (`scrollWidth` 4/4/6, `scrollPadding` 0/2/2) dá 0 px no tablet.
- **Polegar fraco:** contraste neutro em repouso entre 1,28:1 e 1,7:1 na maioria dos temas; a proposta adota o piso de 2:1 (critério próprio, sem norma) e o mede nos dois modos.

**Decisões que aguardam o dono:** aprovar a tabela; corrigir o padrão do schema (`scrollPadding.tab` 2 → 1), o que amplia a §3.1 para `schema/scrollbars.ts`; o piso de 2:1.

**Pendências:** passos 9 a 11 (declarar nos temas, prova e prévia da fase 2) só depois do ok.

## Resumo da execução (fase 2, passos 9 a 11) — 2026-11-30

**Resultado:** Concluído com pendência (parado na prévia do passo 11 para o dono avaliar; `status` segue `🟡 Em execução`). Dois vermelhos de gate são anteriores a esta plan (abaixo).

**Estado do worktree ao iniciar:** o da fase 1 (ainda não commitado) mais o código da plan-194 já commitado (8d61f2d2); nada da plan-194 foi tocado.

**Itens**
1. **Temas (passo 9).** Em cada um dos 25 arquivos de `src/core/Design/presets/themes/` (design e contraparte): `scrollThumbTone`, `scrollWidth`, `scrollRadius`, `scrollPadding` (por tamanho) e as três opacidades (`scrollTrackOpacity`, `scrollThumbOpacity`, `scrollThumbHoverOpacity`, iguais nos dois blocos). Valores aprovados com os ajustes do dono, em `C:\tmp\sarak-previa-195\fase2\tabela-final.md`; gravados por `C:\tmp\195-f2-aplica.mjs`.
   - **Ajuste 1:** no desktop a largura não ficou menor que a de hoje; `sarak-sovereign`, `nebula-space`, `minimalist-airy`, `editorial-ink` e `aurora-veil` ficam com 6 px e folga de 1 px (4 px de cor).
   - **Ajuste 3:** polegar × fundo ≥ 2:1 em repouso e ≥ 3:1 no hover, nos dois modos; a busca subiu só a opacidade de repouso até o piso e, depois, só a de hover. Usei margem de 0,05 sobre o piso (2,05 e 3,05) para o arredondamento nunca esconder uma reprovação.
2. **Schema (ajuste 2).** `src/core/Design/schema/scrollbars.ts`: `scrollPadding` padrão `{ mob: 0, tab: 2, desk: 2 }` → `{ mob: 0, tab: 1, desk: 2 }`. Gerados regenerados (`token-types`, `themes:catalog`, `card-presets`, `catalog`).
3. **Testes.** `src/core/Design/presets/themes/__tests__/themeScrollbars.test.ts` (novo): tom aprovado por tema, área de cor ≥ 2 px em todo tamanho, hover não abaixo do repouso, 6 px de largura no desktop dos cinco temas, padrão do schema com área de cor ≥ 2 px. `browser-tests/rolagem-dos-temas.spec.ts` + `fixtures/rolagem-dos-temas-entry.tsx` (novos): os 25 temas × 2 modos × 3 tamanhos; cor do polegar = a do tom declarado, área de cor, contraste de repouso e de hover e largura de desktop.
   - Mutação feita: `aurora-veil` com tom Neutra e folga 2 → a spec reprova (aurora-veil sem a cor da marca, contraste 1,79:1); revertida.
   - Snapshots de `PreviewCanvas.test.tsx` e `AtmosphereCatalog.test.tsx` atualizados com `-u` só nesses dois arquivos (o diff é a folga padrão 2 px → 1 px, o atributo do tom do polegar e o CSS da rolagem da prévia, tudo desta plan).

**Verificações executadas**
- `npx vitest run src/core/Design src/core/Provider src/features/DesignEngine src/core/i18n src/components/Layout` → 364 passed, 1 failed (o snapshot do `PreviewCanvas`, que reprovava antes do `-u`; depois dele, os dois arquivos de snapshot passam: 5 testes).
- `npm run build` → exit 0.
- `npm run verify -- --tier=themes` → tudo `[OK]` (catálogo de temas, cartões, completude, fechamento de boot, vitest de temas, diversidade, `audit:baseline`, `plan-index`, guia, dev-kit, Anel 0) **salvo `boot:measure`**: boot 471,9 KB gzip contra o teto absoluto de 470,5 KB. **Pré-existente:** numa cópia do `HEAD` limpa o boot já mede 470,7 KB e reprova igual; o trabalho ainda não commitado da plan-195 soma cerca de 1,2 KB (a fase 2 não pesa: com o `sarak-sovereign.ts` do `HEAD` a medida é a mesma, 471,9 KB). Não mexi no teto.
- Playwright (60 passed, 2 failed): `rolagem-dos-temas.spec.ts`, `rolagem-em-barras.spec.ts` e `cartoes-do-painel.spec.ts` (24) verdes; os dois vermelhos são os do backlog, anteriores a esta plan: `presets-do-painel` Forma escuro `border-cyber × border-glow` (#2) e `previa-mostra-a-opcao` Forma `shadowDirection` 2/5 (#1).

**Critérios de aceite**
- [x] A cor computada do polegar de cada tema bate com o tom aprovado, nos dois modos e nos três tamanhos (`rolagem-dos-temas.spec.ts`).
- [x] Travas de tema verdes: completude, catálogo, contrato do painel, cartões; peso por tema dentro do teto (maior tema `organic-clay` 5,8 KB de 15 KB).
- [ ] `boot:measure` — vermelho já no `HEAD` (470,7 > 470,5 KB); a plan soma ~1,2 KB. Decisão do dono/revisor.
- [ ] Prévia da fase 2 aprovada — aguarda.

**Decisões e suposições**
- **Desvio da tabela aprovada:** `neumorphic-mobile` passa de Neutra a **Discreta**. Com a Neutra o hover não chega a 3:1 nem com a opacidade em 1 (2,79:1 e 2,62:1), e o ajuste do dono só autoriza subir a opacidade; é a mesma troca que a tabela já fez em `organic-clay`. Pílula e demais valores iguais.
- A folga do tablet do padrão do schema foi para 1 (ajuste 2); todo tema passa a declarar a folga que a tabela aprovou.

**Achados fora do escopo**
- `boot:measure` vermelho no `HEAD` (470,7 KB contra 470,5 KB), anterior a esta plan.
- Os dois vermelhos de navegador do backlog (#1 e #2).

**Prévia (passo 11)** em `C:\tmp\sarak-previa-195\fase2\`: `antes\<tema>-{escuro,claro}.png` e `depois\<tema>-{escuro,claro}.png` (os 25 temas, nos dois modos, mesmo nome de arquivo; “antes” aplica os valores que cada tema tinha, tirados de `C:\tmp\195-f2-dump.json`); `comparativo-amostra-{escuro,claro}.png` (seis temas, antes | depois); `tabela-final.md`; a proposta aprovada em `proposta.md`. Scripts: `C:\tmp\195-f2-ad.spec.ts` e `195-f2-ad-entry.tsx`.

**Pendências / riscos:** ok do dono à prévia; decisão sobre o `boot:measure`; Firefox não testado.

# 10. Veredito

## Veredito — 2026-11-28 — 🔴 Reprovado

**O que foi verificado e como**
- Diff da fase 1:
  - token `scrollThumbTone` com uma regra CSS por opção (`_base.css`) e o trilho pelo texto do tema (`_theme.css` e `ComponentsMock.tsx`);
  - grupos `scroll` e `scrollTone` em Barras, com a pergunta `scroll` e `groupScreens`;
  - `scrollbar-color` só no Firefox;
  - os 25 temas com `neutral`.
- Capturas de `C:\tmp\sarak-previa-195\` abertas e vistas: o antes, o depois com os três tons e Barras com o grupo novo, no claro e no escuro.
- Mutação em cópia fora do repositório, sobre o `dist/sarak.css` da cópia, rodando `rolagem-em-barras.spec.ts`:
  - tom `primary` resolvendo para `var(--scroll-thumb)` → reprova em "da marca difere da neutra". A trava pega.
  - trilho de volta ao branco fixo → reprova, mas por `TypeError` em `parse`, que não lê `rgba(...)`, e não pelo critério de contraste (achado 5).
- Medida própria: onde cada token `scroll*` aparece no painel, por `decisionLayers` sobre todas as decisões, num teste descartável:
  - `bars`: os 8 tokens;
  - `colors`: `scrollThumbColor` e `scrollThumbTone`;
  - `shape`: `scrollWidth`, `scrollRadius`, `scrollTrackOpacity` e `scrollThumbOpacity`;
  - `components`: `scrollThumbHoverOpacity`.
- `npx tsc --noEmit` dá 0 erros, `check-audit-baseline` não acusa regressão e `check-trail-citation` está OK.

**O que está certo**
- O tom é escolha de papel, não cor solta.
- `neutral` dá, por construção, a cor de antes.
- O trilho aparece no claro.
- A amostra do grupo novo entra pelo caminho das amostras, longe dos arquivos da `plan-193`.
- A troca de uma linha em `PreviewCanvasLayout.tsx` foi relatada. Fica aceita, porque sem ela o grupo não aparecia na prévia.

**Achados**
1. `src/styles/_base.css`, regra `::-webkit-scrollbar-thumb:hover`: ela lê `var(--scroll-thumb)` e ignora o tom escolhido. Com "Da marca" ou "Discreta", o polegar volta à cor neutra ao passar o mouse. O resumo afirma que "o hover usa a mesma variável", e não usa. Critério violado: §6 ("os três tons mudam o polegar").
   - **Correção:** o `:hover` lê `--scroll-thumb-picked` antes de `--scroll-thumb`, como a regra de repouso.
   - **Prova** que falhe sem a correção. Duas formas servem:
     - o pixel do polegar com o mouse sobre ele, comparado entre os tons;
     - a leitura da regra `:hover` pelo CSSOM.
2. `src/features/DesignEngine/Canvas/PreviewCanvasLayout.tsx` (`PREVIEW_SCROLLBAR_CSS`): a prévia do painel desenha outra rolagem, diferente da do sistema. Ela tem:
   - o polegar sem a opacidade do tema (`scrollThumbOpacity`);
   - o trilho transparente;
   - o hover sempre com a primária.

   Quem escolhe "Da marca" na prévia vê um polegar cheio e, depois de aplicar, recebe o do tema, de 0,2 a 0,3 de opacidade em 18 dos 25 temas. O trilho novo nem aparece na prévia. Critério violado: §3.1 ("com a prévia que mostra a rolagem").
   - **Correção:** a regra da prévia usa as mesmas variáveis da regra global (`--scroll-thumb-picked`, `--scroll-thumb-op`, `--scroll-track`, `--scroll-thumb-hover`).
   - **Prova:** na prévia e no sistema, o mesmo tema dá a mesma cor computada de polegar e de trilho.
3. Os tokens de rolagem aparecem em duas decisões (medida acima): Barras e também Cores, Forma e Componentes. `scrollThumbTone` está em Barras e em Cores, e Componentes ainda mostra `scrollThumbHoverOpacity`. Critério violado: §6 ("Componentes não tem mais rolagem"). Duas portas para o mesmo token deixam a pessoa ajustar a largura numa decisão e o tom em outra.
   - **Correção:** todo token `scroll*` mora só em Barras, saindo das outras decisões pela mesma regra de `tokenScope` que Barras já usa.
   - **Prova:** um caso em `decisions.test.ts` que falhe se um `scroll*` aparecer fora de `bars`, e a cobertura ("nenhum token se perde") segue verde.
4. A prévia do passo 5 não mostra o que o usuário vai ver. O "depois" foi capturado com o polegar a 0,8 e 10 px (resumo, "Capturas"), enquanto os dois temas capturados declaram outra opacidade e outra largura. O dono avalia uma rolagem que não existe.
   - **Correção:** refaça `depois-rolagem-3-tons-claro-e-escuro.png` com os valores do próprio tema. A versão ampliada pode ir junto, com o nome dizendo que é ampliada.
   - Capture também a prévia do painel com "Da marca" depois do achado 2, nos dois modos.
5. `browser-tests/rolagem-em-barras.spec.ts`, função `parse`: ela só lê `color(srgb …)` e `#rrggbb`. Com o trilho de volta ao branco fixo, a spec quebra com `TypeError`, e não com a mensagem do critério.
   - **Correção:** `parse` passa a ler também `rgb()` e `rgba()`, e a mutação do trilho reprova em "o trilho aparece sobre o fundo".
6. Os 4 vermelhos de `presets-do-painel` e `previa-mostra-a-opcao` estão sem dono (resumo, "Achados fora do escopo"). Um deles é da decisão Barras, que esta plan mudou. No mesmo worktree corre a `plan-193`, que mexe em `DashboardMetricsGrid.tsx` (a tela da decisão Barras), em `BorderCornerSample` e em `PresetSamplesDepth.tsx`.
   - **Correção:** rode as duas specs numa cópia do `HEAD` com só o diff da 195 e cole a medida.
   - Se ficarem verdes ali, os vermelhos são da 193: relate e não mexa.
   - Se ficarem vermelhos, diga se já estavam no `HEAD` limpo. Se não estavam, são desta plan e se corrigem aqui.

**Pendências de processo**
- A prévia da fase 1 volta ao dono depois dos achados 1, 2 e 4. A fase 2 só começa com ela aprovada (§5, passo 7).

**Nota do revisor — 2026-11-29 (medida para o achado 6)**
- Numa cópia fora do repositório, com as duas specs lendo `src/`, os 4 vermelhos se reproduzem com o worktree inteiro.
- Com os três arquivos de amostra da `plan-193` de volta ao `HEAD`, só o de Forma `border` passa: ele é da 193 e foi para o veredito dela.
- Os de Barras `topbar-glass × topbar-textured` e de Forma `shadowDirection` continuam. Para fechar o achado 6, basta medir esses dois num `HEAD` limpo: se lá também reprovam, são pré-existentes; se não, são desta plan.

## Veredito — 2026-11-29 — 🔴 Reprovado

**O que foi verificado e como**
- Diff da correção 1:
  - o `:hover` global e o da prévia leem `--scroll-thumb-picked`;
  - `PREVIEW_SCROLLBAR_CSS` usa as variáveis da regra global;
  - `excludeMatch: "^scroll"` em `colors`, `shape` e `components`, lido por `inScope` (`barScope.ts`);
  - `parse` lê `rgb()` e `rgba()`.
- Os achados 1 a 5 da rodada anterior estão resolvidos. As provas novas reprovam sob mutação: as do `:hover` e do trilho, pelo resumo, e a de `excludeMatch`, por mutação própria. Numa cópia fora do repositório, sem a linha `excludeMatch` em `barScope.ts`, o caso "nenhuma outra decisão mostra token scroll*" de `decisions.test.ts` reprova (1 de 34).
- Capturas abertas e vistas:
  - `depois-rolagem-3-tons-valores-do-tema-claro-e-escuro.png`: sistema e prévia iguais, com os valores reais;
  - `barras-previa-lista-com-da-marca-{claro,escuro}.png`.

  Com os valores dos temas, o polegar é fraco: no escuro do `sarak-sovereign` quase não aparece. É o padrão de hoje dos temas, e a fase 2 é o lugar de ajustá-lo.
- A bisseção do executor para a dupla `topbar-glass × topbar-textured` aceita a regressão como desta plan:
  - no `HEAD`, 2,17% contra o piso de 2%;
  - com os grupos de rolagem em Barras, 0,11% e 0,25%;
  - voltar `design-decisions.json` e `registry.ts` ao `HEAD` deixa verde.

**Achados**
1. `presets-do-painel.spec.ts:247` (Barras, nos dois modos): `topbar-glass × topbar-textured` fica abaixo de 2% por causa desta plan. Critério violado: spec 06 §6.4 (toda opção destacada se distingue das outras do mesmo grupo). A pendência do item 6 do resumo fica decidida assim:
   - **Correção (a), pela amostra:** a miniatura de barra da galeria passa a mostrar a diferença entre Vidro e Texturizada, nos dois modos, com folga que não dependa de uma linha de pixel nem de 1/64 px de largura. Fica proibido:
     - mudar o preset `topbar-glass` ou `topbar-textured`;
     - baixar o piso de 2%;
     - declarar exceção;
     - mudar a posição dos grupos de rolagem.
   - O escopo da §3.1 cresce só para o componente que desenha essa miniatura e o teste dele. A cerca da `plan-193` na §3.2 continua valendo: se a miniatura morar num arquivo da cerca, pare e relate.
   - Se a diferença só aparecer mudando o preset, pare e relate.
   - **Prova:** `presets-do-painel.spec.ts`, Barras nos dois modos, verde, com o número da dupla colado e a matriz das duplas com `topbar-glass` antes e depois.
   - **Prévia:** as duas miniaturas (Vidro e Texturizada), antes e depois, nos dois modos, em `C:\tmp\sarak-previa-195\`.
2. `previa-mostra-a-opcao.spec.ts`, Forma (`shadowDirection/Diagonal` e `Segue a luz` = 0%): o resumo diz que esses dois "não são da 195", mas a única spec rodada no `HEAD` e no `HEAD` mais a 195 foi `presets-do-painel`. A conclusão não tem medida, e a nota do revisor de 2026-11-29 mostra que os dois persistem sem as amostras da `plan-193`.
   - **Correção:** rode `previa-mostra-a-opcao.spec.ts` (Forma) numa cópia do `HEAD` e numa do `HEAD` mais só a 195, pela mesma receita do item 6, e cole as duas medidas.
   - Se reprovarem no `HEAD`, são pré-existentes: relate e não mexa.
   - Se reprovarem só com a 195, são desta plan e se corrigem aqui.

**Pendências de processo**
- A prévia da fase 1 vai ao dono depois do achado 1, junto com as capturas desta correção. A fase 2 só começa com ela aprovada.

## Veredito — 2026-11-29 — 🔴 Reprovado

**O que foi verificado e como**
- Diff da correção 2:
  - `EdgeZoom` em `BarSample.tsx` põe, sob a barra de topo da miniatura, uma segunda cópia inteira do `SarakAppChrome` ampliada 16×, recortada por `overflow-hidden`, com `aria-hidden` e `pointer-events-none`;
  - `.first()` em `presets-do-painel.spec.ts:312`;
  - três casos novos em `BarSample.test.tsx`.
- Achado 2 da rodada anterior resolvido: `shadowDirection/Diagonal` e `Segue a luz` dão 0% no `HEAD` e no `HEAD` mais a 195, com a mesma contagem (2/5). São pré-existentes e foram para o backlog.
- Capturas abertas e vistas: `comparativo-vidro-x-texturizada-antes-e-depois.png` e `depois-miniatura-escuro-flat.png`. A faixa nova aparece como uma mancha de gradiente sob a barra, sem forma que se leia como borda ou grão.
- **Consumidores da amostra de Barras**, rodados com o `dist/` desta correção (o `dist/` contém `data-sample-edge-zoom`). A bateria foi `contraste-do-cromo-nas-barras`, `contraste-do-cromo-tom-padrao`, `personalidade-das-barras`, `personalidades-legiveis`, `catalogo-proporcional`, `leitores-que-faltavam`, `barra-lateral-anatomia` e `cartoes-do-painel`. Resultado: 195 passaram e 24 reprovaram, todos em `cartoes-do-painel.spec.ts`, nas 24 combinações.

**Achados**
1. `src/features/DesignEngine/Main/components/BarSample.tsx` (`EdgeZoom`): a cópia ampliada do cromo põe texto cortado na amostra de Barras. `cartoes-do-painel.spec.ts`, a trava da `plan-193` já aprovada, reprova nas 24 combinações (4 temas, 4 larguras, 2 modos). Exemplo em `golden-hour`, 1440 px, escuro:
   - `[bars] Sua marca`: largura visível 292, largura do texto 535, "recortado por ancestral overflow:hidden";
   - o mesmo para `Início`, `Vendas` e `Pedidos`.

   A correção de uma plan não pode reprovar a trava aprovada de outra. Além disso, a faixa não mostra a diferença que o veredito pediu: o que a pessoa vê é um pedaço de texto gigante recortado e uma mancha. A distinção medida vem do recorte, não de uma borda ou de um grão que se leia.
   - **Correção:** troque a forma da prova. A miniatura mostra a diferença entre Vidro e Texturizada **sem duplicar o cromo nem o texto dele**. Dois caminhos servem, e a escolha é do executor:
     - menos redução na miniatura de topo, por exemplo um quadro de referência mais estreito que mostre a barra mais perto do tamanho real, para a borda passar de 1 px;
     - uma ampliação que contenha só a camada de fundo e a borda da barra, sem marca, itens nem rótulos.
   - Continuam valendo as proibições do veredito anterior: sem mexer no preset, no piso, em exceção nem na posição dos grupos. Se nenhum dos dois caminhos der folga sem mexer no preset, pare e relate.
   - **Prova:**
     - `presets-do-painel.spec.ts`, Barras nos dois modos, verde, com o número da dupla;
     - `cartoes-do-painel.spec.ts` inteiro verde. Rodar não é editar: a spec está na cerca da 193 só para mudança;
     - a bateria de consumidores acima, verde.
2. Mesmo arquivo: a cópia está em `aria-hidden`, mas os links `<a href>` dela continuam focáveis. A tecla Tab para em links que o leitor de tela não anuncia (regra `aria-hidden-focus`). O teste novo prova só a leitura de tela (`getAllByRole`), não a ordem de foco.
   - **Correção:** se alguma ampliação ficar, ela não tem elemento focável (`inert`, ou só camadas sem link nem botão).
   - **Prova:** um caso que falhe se houver elemento focável dentro de `[data-sample-edge-zoom]`.
3. Verificação: o resumo previu que "outros specs ou testes que contem a marca dentro do `bar-sample` podem precisar do mesmo ajuste" e citou `cartoes-do-painel.spec.ts`, mas não o rodou. Quando o componente muda, a verificação inclui as specs que o leem. Neste caso são as oito da bateria acima, e é ali que a regressão aparece.

**Pendências de processo**
- A prévia da fase 1 vai ao dono depois do achado 1, com a nova miniatura (Vidro e Texturizada, antes e depois, nos dois modos). A faixa atual não vai: ela sai pelo achado 1.
- O polegar sem área de cor no padrão de celular (`scrollWidth: 4` com `scrollPadding: 2`, do resumo) fica para a fase 2 da plan.

## Veredito — 2026-11-29 — 🔴 Reprovado

**O que foi verificado e como**
- Diff da correção 3: `BarSample.tsx` e o teste dele de volta ao `HEAD` (sem diff), e o `.first()` de `presets-do-painel.spec.ts:312` retirado. Os achados 2 (foco na cópia) e 1, na parte da trava da `plan-193`, deixam de existir com a faixa.
- A parada pedida pelo veredito anterior aconteceu: sem mexer no preset, a dupla fica em 0,11% e 0,22%.
- A causa relatada confere com os presets em `src/core/Design/presets/components/layout.ts`:
  - `topbar-glass` declara `topbarBlur: 30` com `topbarBackgroundStyle: 'solid'`. A descrição é "desfoque forte por trás… o conteúdo passa por baixo", mas o desfoque sobre fundo opaco não aparece;
  - `topbar-textured` declara `topbarNoiseOpacity: 0.1` e borda `dashed` sem cor própria. A descrição é "grão discreto e uma linha tracejada na base", mas, pela medida do executor, o grão muda o fundo em 1 nível e o traço tem a cor do fundo.
  - O `HEAD` passava a 2,17% por uma linha de pixel da miniatura. É defeito pré-existente das duas opções, que esta plan expôs.
- **Decisão do dono (2026-11-29): opção (a).** As duas opções passam a cumprir a própria descrição. Exceção declarada e mudança de posição dos grupos continuam proibidas.

**Achados**
1. `src/core/Design/presets/components/layout.ts` (`topbar-glass`, `topbar-textured`): as duas opções não entregam o que a descrição promete e, por isso, não se distinguem entre si (spec 06 §6.4). `presets-do-painel.spec.ts`, Barras, reprova nos dois modos.
   - **Correção:** o escopo da §3.1 cresce para esses dois presets e o teste deles. Pode mudar os tokens declarados por eles; a descrição só muda se ela deixar de dizer a verdade.
     - **Vidro:** um fundo translúcido, para o desfoque aparecer sobre o conteúdo que passa por baixo.
     - **Texturizada:** grão visível e linha tracejada com cor própria, distinta do fundo da barra, nos dois modos.
   - Use tokens que já existem (`topbarBackgroundStyle`, `topbarNoiseOpacity`, `topbarBorderColor` e os demais do schema). Token novo, mudança no schema ou nos temas: pare e relate.
   - O `topbar-glass` entra em duas Personalidades (`personalities.ts`). Elas mudam junto, de propósito. A prévia mostra as duas.
   - Contraste: o texto da barra segue legível sobre o fundo translúcido. `contraste-do-cromo-nas-barras.spec.ts` e `personalidade-das-barras.spec.ts` ficam verdes.
   - **Prova:**
     - `presets-do-painel.spec.ts` **inteira** verde, com o número da dupla `topbar-glass × topbar-textured` nos dois modos e o da dupla de Forma `border-cyber × border-glow`. Essa dupla apareceu a 1,85% numa execução da correção 3 e saiu a 2,25% na síntese da 193: diga se é oscilação (três execuções) ou regressão;
     - a bateria de consumidores do veredito anterior, verde, inclusive `cartoes-do-painel.spec.ts`;
     - um teste unitário que reprove se o Vidro voltar a fundo sólido ou se a Texturizada voltar a borda sem cor própria.
   - **Prévia** em `C:\tmp\sarak-previa-195\`, antes e depois, nos dois modos:
     - a barra de topo real (não só a miniatura) com Vidro e com Texturizada, sobre conteúdo que passe por baixo;
     - as miniaturas das duas opções;
     - o cromo das duas Personalidades que usam o Vidro.

**Pendências de processo**
- A prévia desta correção vai ao dono junto com a da fase 1, que segue pendente. A fase 2 só começa com as duas aprovadas.

## Veredito — 2026-11-29 — 🔵 Aguarda decisão do dono

**O que foi verificado e como**
- Diff da correção 4: em `layout.ts`, a Texturizada passou a grão 0,9 e linha tracejada de 4 px, com constantes nomeadas. A descrição dela mudou para "grão visível" nos cinco idiomas, e há dois casos em `layoutPresets.test.ts`. O Vidro não mudou.
- A parada aconteceu: o Vidro translúcido e a linha com cor própria fazem o preset escrever cor. Isso reprova `themeBars.test.ts`, `presetCatalog.test.ts` ("nenhum preset de estrutura escreve cor") e `personalities.test.ts`. O executor retirou as cores, não mexeu nas travas e relatou. É a conduta certa.
  - O erro é do veredito anterior, que citou `topbarBorderColor` como token permitido sem conferir essas travas.
- Capturas abertas e vistas:
  - `real-comparativo-texturizada.png`: na barra real, a linha tracejada aparece nos dois modos e o grão é discreto;
  - `d4-comparativo.png`: miniaturas.
- Números do resumo:
  - a dupla `topbar-glass × topbar-textured` fica em 5,61% no escuro e 3,81% no claro;
  - a bateria de 9 specs consumidoras dá 220 verdes.
- A dupla de Forma `border-cyber × border-glow` dá 1,85% no escuro em 4 execuções do worktree e em 2 de uma cópia do `HEAD`. É pré-existente e não oscila, e vai para o backlog. `presets-do-painel.spec.ts` fica verde sem ela.
- A linha com cor própria foi trocada por espessura. O revisor aceita: o pedido era a linha se ver nos dois modos, e ela se vê sem escrever cor.

**Decisão do dono — o Vidro**
O `topbar-glass` declara desfoque (`topbarBlur: 30`) sobre fundo opaco, e o desfoque não aparece. A descrição promete "o conteúdo passa por baixo". Há três caminhos:
- **(a) Nova opção de fundo `glass`** em `topbarBackgroundStyle`. O leitor `resolveChromeBackground` deixa translúcida a cor que a paleta já dá à barra (`color-mix` com transparente), e o preset grava só `topbarBackgroundStyle: 'glass'`, sem cor. As travas continuam intactas.
  - Custo: uma opção no schema, o leitor, o catálogo, o rótulo nos seis idiomas e as duas Personalidades que usam o Vidro.
  - É a recomendação do revisor: o Vidro passa a cumprir o que promete sem abrir exceção à regra "a paleta decide a cor".
- **(b) Afrouxar as três travas** para este preset escrever cor. Abre a primeira exceção a uma regra que só encolhe, e não é recomendado.
- **(c) Manter o Vidro opaco** e corrigir a descrição para o que ele entrega, a pílula e a borda fina. Sai o "desfoque" e o "conteúdo passa por baixo", e sai também o `topbarBlur: 30`, que não tem efeito. É o caminho mais barato, mas o painel fica com uma opção a menos do que promete.

**Pendências de processo**
- A prévia desta correção (Texturizada) e a da fase 1 vão ao dono para aprovação. A fase 2 só começa com as duas aprovadas e a decisão do Vidro tomada.

**Decisão do dono (2026-11-29): opção (a), e prévias aprovadas** (a Texturizada desta correção e a da fase 1).

**Correção 5 — o Vidro com a opção de fundo `glass`**
- **Escopo da §3.1 cresce para:**
  - `src/core/Design/schema/navigation.ts` e o teste dele: a opção `glass` só em `topbarBackgroundStyle`. A lateral não ganha a opção;
  - o tipo `ChromeBackgroundStyle` em `src/core/Provider/useNavigationAppearance.ts`;
  - o leitor `resolveChromeBackground` em `src/components/Layout/chrome/chromeStructuralStyles.ts` e os testes dele. Ele já atende a barra de topo, a de celular e a de navegação inferior;
  - o catálogo (`layout_and_navigation.json`, `theme_table_mapping.json`) e o rótulo da opção nos seis idiomas (`catalogEntries.decisionTokens.ts` e `catalogEntries.decisionTokenDescriptions.chrome.ts`);
  - o preset `topbar-glass` em `layout.ts` e o teste dele.
- **Regra:** `glass` deixa translúcida a cor que a barra já recebe da paleta e do tom (`color-mix` com transparente). O preset grava só `topbarBackgroundStyle: 'glass'`, e nenhum preset, Personalidade ou tema escreve cor. `themeBars.test.ts`, `presetCatalog.test.ts` e `personalities.test.ts` não mudam e continuam verdes.
  - A proporção de transparência é uma constante nomeada no leitor, e não um token novo. Se precisar de token novo, pare e relate.
  - Nenhum tema muda: o `glass` só existe para quem o escolhe.
- **Descrição:** o "conteúdo passa por baixo" só vale se a barra ficar sobre o conteúdo. Se ela empurra o conteúdo para baixo, corrija a descrição nos cinco idiomas para o que se vê.
- **Contraste:** o texto da barra segue legível sobre o fundo translúcido nos dois modos, inclusive com conteúdo claro e escuro passando por baixo. `contraste-do-cromo-nas-barras.spec.ts`, `personalidade-das-barras.spec.ts` e `personalidades-legiveis.spec.ts` ficam verdes.
- **Prova:**
  - um teste unitário do leitor (`glass` dá fundo com transparência e `solid` não) e um do preset (o Vidro reprova se voltar a `solid`);
  - `presets-do-painel.spec.ts` verde, salvo a dupla de Forma do backlog #2, com o número das duplas do Vidro nos dois modos;
  - a bateria de 9 specs da correção 4, verde, e `npx vitest run src/core/Design src/components/Layout src/features/DesignEngine` verde;
  - `audit:baseline` e `npx tsc --noEmit` sem regressão. O catálogo é gerado: rode o gerador, não edite à mão.
- **Prévia** em `C:\tmp\sarak-previa-195\`, nos dois modos:
  - a barra de topo real com o Vidro, sobre conteúdo que passa por baixo;
  - as miniaturas do Vidro;
  - o cromo das duas Personalidades que usam o `topbar-glass`.

  Vai ao dono antes da fase 2.
- Depois de aprovada, a fase 2 começa (polegar sem área de cor no padrão de celular).

## Veredito — 2026-11-30 — 🔵 Aguarda decisão do dono

**O que foi verificado e como**
- Diff da correção 5:
  - `navigation.ts`: a opção `glass` só em `topbarBackgroundStyle`;
  - `useNavigationAppearance.ts`: tipo e `validValues` da barra de topo; a lateral recusa `glass`;
  - `chromeStructuralStyles.ts`: `glass` vira `color-mix(… 55%, transparent)`, com a constante nomeada `GLASS_BACKGROUND_SHARE`, e `solid` não muda;
  - `layout.ts`: `topbar-glass` grava só `topbarBackgroundStyle: 'glass'`.
- Não há token novo e nenhum tema mudou. As travas de cor (`themeBars`, `presetCatalog`, `personalities`) passam sem mudança.
- A descrição foi corrigida para o que se vê: o fundo do aplicativo aparece através da barra, porque a região de conteúdo fica abaixo dela e não por baixo. É a conduta pedida.
- Captura aberta e vista: `vidro-comparativo-sobre-listras.png`, sólido × Vidro nos dois modos, sobre faixas de cor.
- Números do resumo:
  - a dupla do Vidro com a Texturizada dá 5,07% no escuro e 20,87% no claro;
  - a bateria de 9 specs dá 220 verdes;
  - `tsc`, `audit:baseline` e `verify --tier=quick` ficam verdes.
- O revisor não repetiu essas execuções.

**Achado**
1. `presets-do-painel.spec.ts`, contraste do item ativo: com o Vidro no escuro, o rótulo do item ativo fica em **3,99:1**, abaixo do mínimo de 4,5:1.
   - O rótulo tem a cor da marca e está sobre a pílula translúcida, que está sobre a barra a 55%. Com a barra translúcida, o degradê de atmosfera por trás passa a contar, e o pior ponto dele derruba a razão.
   - O executor parou sem mexer no teste nem subir a opacidade, e relatou. É a conduta certa.
   - O que está em jogo é a garantia de legibilidade do cromo, que foi feita para barra opaca. A cor do Vidro já vem da paleta, e o que muda é só a transparência.

**Decisão do dono — o item ativo sobre o Vidro**
- **(a) A pílula do item ativo fica opaca quando o fundo é `glass`.** A pílula é composta sobre a cor sólida que a paleta dá à barra, e não sobre o vidro. O rótulo volta à mesma razão da barra sólida, que passa, e a barra continua translúcida em volta.
  - O escopo cresce para o leitor do estilo do item ativo na barra de topo (`src/components/Layout/chrome/`).
  - É a recomendação do revisor: conserta no leitor, vale para qualquer tema e não mexe no teste nem na opacidade.
- **(b) Subir a proporção de 55% para perto de 100%.** O vidro deixa de se ver e a opção volta a ser igual à sólida. Não é recomendado.
- **(c) Trocar o estilo do item ativo do preset Vidro** (`topbarActiveItemStyle`, por exemplo `underline`). O rótulo fica direto sobre o vidro.
  - É mais barato, mas muda a identidade do Vidro. Ele fica perto da `topbar-flat`, que já usa `underline`, e a distinção entre os dois teria de ser medida de novo.

**Pendências de processo**
- A prévia desta correção vai ao dono junto com a decisão. A fase 2 começa depois das duas.

**Decisão do dono (2026-11-30): opção (a).** A prévia da correção 5 ainda aguarda o ok do dono e vai junto com a desta correção.

**Correção 6 — a pílula do item ativo opaca sobre o Vidro**
- **O escopo da §3.1 cresce para** o leitor do item ativo da barra de topo em `src/components/Layout/chrome/` (`chromeToneStyle.ts` e `chromeToneContrast.ts`, ou onde a pílula é composta), com os testes dele.
  - Se o leitor estiver em `src/components/atomic/Navigation/SarakMenuItem.tsx`, o arquivo entra também, mas a mudança vale só para a barra de topo com fundo `glass`.
- **Regra:** com `topbarBackgroundStyle: 'glass'`, a pílula do item ativo é composta sobre a cor sólida que a paleta e o tom dão à barra, e não sobre o vidro. O rótulo do item ativo fica com a mesma razão de contraste que tem na barra sólida.
  - A barra continua translúcida a 55%, sem mudança em `GLASS_BACKGROUND_SHARE`.
  - Nenhum preset, tema ou Personalidade escreve cor. As travas continuam sem mudança.
  - `presets-do-painel.spec.ts` não muda.
  - Token novo: pare e relate.
- **Prova:**
  - teste unitário do leitor: com `glass`, a pílula do item ativo não tem transparência por cima do fundo, e com `solid` ela é igual à de hoje;
  - `presets-do-painel.spec.ts` verde, salvo a dupla de Forma do backlog #2, com o contraste do item ativo do Vidro nos dois modos e a dupla do Vidro ainda ≥ 2%;
  - a bateria de 9 specs da correção 4, verde;
  - `npx vitest run src/components/Layout src/core/Design src/core/Provider` verde;
  - `tsc` e `audit:baseline` sem regressão.
- **Prévia** em `C:\tmp\sarak-previa-195\`, nos dois modos: a barra real com o Vidro, sobre o fundo do aplicativo e sobre as faixas, e as duas Personalidades que usam o Vidro. Ela vai ao dono antes da fase 2.

## Veredito — 2026-11-30 — 🔴 Reprovado

**O que foi verificado e como**
- Diff da correção 6:
  - `menuItemGlassPill.ts` (novo): com `glass`, item ativo, barra horizontal e estilo `pill`, a pílula vira camada (`linear-gradient` da cor do ativo) sobre a cor sólida da barra (`--sarak-topbar-bg`, a mesma fonte do fundo `solid`). Qualquer outro caso fica igual;
  - `SarakMenuItem.tsx` em 249 linhas;
  - 3 casos em `SarakMenuItem.test.tsx`.
- Nenhum token, preset, tema, Personalidade nem `presets-do-painel.spec.ts` mudou. Isso confere com o pedido.
- Números do resumo:
  - item ativo do Vidro em 4,52:1 no escuro e 7,05:1 no claro;
  - dupla do Vidro em 5,05%;
  - bateria de 9 specs com 220 verdes;
  - `tsc` e `audit:baseline` verdes.
- **Datas das capturas em `C:\tmp\sarak-previa-195\`:** a mais nova é das 01:51, e `menuItemGlassPill.ts` e `SarakMenuItem.tsx` são das 02:06 e 02:08. As capturas `vidro-*` e `personalidade-*` são da correção 5 e mostram a pílula translúcida.

**Achados**
1. **Prévia da correção 6 ausente.** Nenhuma captura é posterior ao código, e o bloco da correção 6 pedia uma prévia antes da fase 2. Sem ela, o dono aprovaria a pílula que esta correção trocou.
   - **Correção:** refaça, com o `dist/` atual e nos dois modos:
     - `vidro-depois-{escuro,claro}.png`;
     - `vidro-depois-{escuro,claro}-sobre-listras.png`;
     - `vidro-comparativo-sobre-listras.png`, sólido × Vidro;
     - `personalidade-{modern,glass}-depois-{escuro,claro}.png`.
   - Os arquivos `-antes-` ficam como estão.
2. **A medida de 4,52:1 não se reproduz.** O resumo diz que, com a base opaca, `presets-do-painel.spec.ts` lê o fundo do item como cor lisa e não vê a pílula. O contraste do item ativo sobre o Vidro passou a ter só uma medida feita à parte, sem script nem saída registrados.
   - **Correção:** grave em `C:\tmp\` o script da medida e a saída dele, com os rótulos, as cores compostas e as razões nos dois modos, e cite os dois caminhos no resumo. O revisor vai rodar o script de novo.
   - O teste do `presets-do-painel` não muda nesta plan, e a cegueira dele vai para o backlog.

**Pendências de processo**
- As prévias das correções 5 e 6 vão juntas ao dono depois do achado 1. A fase 2 começa depois do ok.

## Veredito — 2026-11-30 — 🔵 Fase 1 conferida, aguarda a prévia do dono

**O que foi verificado e como**
- A correção 7 não muda o repositório: só refaz capturas e grava o script em `C:\tmp\`.
- `C:\tmp\195-previa-c6.spec.ts` foi lido inteiro. O revisor o rodou de novo numa cópia temporária em `browser-tests/`, com saída num diretório próprio em `C:\tmp\`, e removeu a cópia e o diretório depois.

  | Modo | Fundo | Pílula sobre a base | Razão |
  |---|---|---|---|
  | escuro | sólido | rgb(2,59,63) | 4,53:1 |
  | escuro | Vidro | rgb(2,59,63) | 4,53:1 |
  | claro | sólido | rgb(174,220,225) | 7,03:1 |
  | claro | Vidro | rgb(174,220,225) | 7,03:1 |

  Os números são idênticos à saída do executor. Sobre o Vidro, o item ativo tem a mesma razão da barra sólida nos dois modos.
- As capturas `vidro-*-depois-*`, `vidro-comparativo-sobre-listras.png` e `personalidade-*-depois-*` são posteriores ao código da correção 6. O comparativo foi aberto e visto: a barra é translúcida em volta e a pílula ativa é opaca, igual à do sólido.
- A correção 6 já estava conferida no veredito anterior, e a cegueira do `presets-do-painel` está no backlog (#4).

**Pendências de processo**
- As prévias das correções 5 e 6 vão ao dono.
- Com o ok dele, a próxima rodada é a fase 2 da plan (§5, passos 8 a 11). Ela começa pela proposta de tom e forma da rolagem por tema, que vai ao dono antes do código, e inclui o polegar sem área de cor no padrão de celular.

**Decisão do dono (2026-11-30): prévias das correções 5 e 6 aprovadas.** A fase 1 está encerrada. A fase 2 (§5, passos 8 a 11) foi liberada e começa pela proposta por tema, que vai ao dono antes do código.

**Decisão do dono (2026-11-30): proposta da fase 2 aprovada com as três recomendações do revisor.**
1. **Tabela** (`C:\tmp\sarak-previa-195\fase2\proposta.md`): aprovada, com um ajuste. No desktop, a largura da rolagem não fica menor que a de hoje. Em `sarak-sovereign`, `nebula-space`, `minimalist-airy`, `editorial-ink` e `aurora-veil`, o desktop fica com 6 px de largura e folga de 1 px (4 px de cor). Celular e tablet seguem a tabela.
2. **Schema:** o padrão `scrollPadding.tab` passa de 2 para 1, e a §3.1 cresce para `src/core/Design/schema/scrollbars.ts` e o teste dele. Os gerados vêm do gerador.
3. **Piso de contraste:**
   - polegar × fundo ≥ 2:1 em repouso e ≥ 3:1 no hover, nos dois modos;
   - onde o hover (repouso + 0,3) não chegar a 3:1, sobe só a opacidade do hover;
   - a medida do hover entra na prova do passo 10 e na tabela final.

## Veredito — 2026-11-30 — 🔵 Fase 2 conferida, aguarda a prévia do dono

**O que foi verificado e como**
- Diff dos 25 arquivos de `src/core/Design/presets/themes/`: toda linha adicionada ou removida é de um dos sete tokens de rolagem (`scrollThumbTone`, `scrollWidth`, `scrollRadius`, `scrollPadding` e as três opacidades) ou da chave de tamanho deles. Nenhum outro token de tema mudou (§3.2).
- Ajuste 1 do dono: `sarak-sovereign`, `nebula-space`, `minimalist-airy`, `editorial-ink` e `aurora-veil` declaram 6 px de largura e 1 px de folga no desktop.
- Ajuste 2: `src/core/Design/schema/scrollbars.ts` traz o padrão de `scrollPadding` `{ mob: 0, tab: 1, desk: 2 }`.
- **Mutação, em cópia fora do repositório** (`themeScrollbars.test.ts`):
  - `aurora-veil` com 4 px no desktop: o caso dos seis pixels reprova;
  - padrão do schema em tablet de volta a 2: o caso do padrão do schema reprova;
  - sem mutação: 32 de 32 verdes.
  - A mutação de contraste em navegador é a do executor (`aurora-veil` Neutra com folga 2 reprova `rolagem-dos-temas.spec.ts`), e não foi repetida.
- `npx tsc --noEmit` com 0 erros, `check-audit-baseline` igual ao baseline e `check-trail-citation` OK. A simulação do Anel 0 sobre as linhas adicionadas e os arquivos novos da árvore deu 0 casamento.
- O desvio de `neumorphic-mobile` (Neutra → Discreta) está declarado e segue a mesma troca que a tabela já fez em `organic-clay`: o ajuste 3 só autoriza subir a opacidade, e com a Neutra o hover não chega a 3:1. A decisão é do dono, junto com a prévia.

**Achados**
- Nenhum bloqueante na fase 2.

**Fora do escopo, registrado**
- `boot:measure` acima do teto absoluto de 481.794 B (470,5 KB), da `plan-182`. A medida é do executor e não foi repetida: 470,7 KB numa cópia do `HEAD` e 471,9 KB com o trabalho da 195, cerca de 1,2 KB a mais. O gate não roda no commit, só no `gates:full` do `npm version`, e vai bloquear o fechamento da rc. Foi para o backlog (#5) com a decisão do dono.
- Na raiz do repositório há um arquivo não rastreado chamado `1`, de 29/11, com distâncias entre pares de presets (`escuro|fontPairs|…`). Ele não está no escopo de nenhuma plan e não entra em commit. A origem não foi achada, mas a data e o conteúdo são da época das correções do `presets-do-painel`.
- Firefox não foi medido (`scrollbar-color`). O Chromium do Playwright é o único navegador instalado. Fica como limite declarado.

**Pendências de processo**
- A prévia da fase 2 (`C:\tmp\sarak-previa-195\fase2\`) vai ao dono, com o desvio de `neumorphic-mobile`. Com o ok dele, a plan vai a 🟢 e sai com os comandos de commit.

**Decisão do dono (2026-11-30): aprovado.** A prévia da fase 2 está aprovada, e o desvio de `neumorphic-mobile` (Neutra → Discreta) foi aceito. A plan está 🟢. O `boot:measure` segue no backlog (#5), para decidir antes do `npm version` da rc.
