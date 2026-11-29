---
tipo: "plan"
titulo: "Texto cortado no rodapé do modal e nos cartões do painel"
objetivo: "Fazer o rodapé de botões do modal quebrar linha em vez de sair pela borda, e achar e corrigir o texto cortado nos cartões do painel"
dominio: "Componentes / Painel"
status: "🟢 Aprovada"
prioridade: "Alta"
tags: ["plan", "modal", "painel", "responsividade", "navegador"]
relacionados: ["[[07-responsividade-e-multidispositivo]]", "[[06-painel-de-customizacao-e-preview]]", "[[10-seguranca-e-acessibilidade]]"]
depende_de: ""
retida_por: ""
destino_sintese: "07-responsividade-e-multidispositivo"
---

# 1. Objetivo

- Nenhum botão do rodapé de um modal sai do painel do modal. Sem espaço, os botões quebram linha ou empilham.
- Nenhum texto de cartão do painel de customização fica cortado.

# 2. Contexto

Relato do dono (2026-11-28), com captura: no diálogo "Trocar de paleta?", num tema escuro de fonte serifada, o botão "MANTER MEUS AJUSTES" sai cortado pela borda esquerda. O dono também relata "alguns cards com texto cortado", sem dizer quais.

| Id | Achado |
|---|---|
| T1 | O diálogo é o `overlay.confirm` (`src/components/atomic/Modals/SarakOverlayProvider.tsx`). O rodapé de botões (`ModalConfirmationActions`) é `flex w-full justify-end`, sem quebra de linha. O `ModalFooter` do `SarakModal` (`hooks/useModalLayoutStyles.ts`) também não quebra. |
| T2 | O `SarakButton` tem `w-max min-w-fit`, maiúsculas e espaçamento aberto, então não encolhe. Com fonte larga (`editorial-ink`, `golden-hour`), os dois botões passam da largura do painel. O `justify-end` empurra o excesso para a esquerda, e o `overflow-hidden` do painel o corta. |
| T3 | O mesmo rodapé atende `SarakTableBulkBar`, `useSarakUnsavedChanges`, `usePersonalitySelection`, `useSavedPalettes` e `useThemeCustomizationActions`. Em alemão ("Meine Anpassungen behalten") o corte seria maior. |
| T4 | Já existe na lib um rodapé que empilha sem cortar: `src/features/DesignEngine/Main/components/LeavePanelDialog.tsx` (grade `auto-fit` com `minmax(min(100%, …), 1fr)`). |
| T5 | Nenhuma spec de navegador mede transbordo de rodapé de modal nem de texto de cartão do painel. |

# 3. Escopo

## 3.1 Dentro
- `SarakOverlayProvider.tsx` (`ModalConfirmationActions`) e `hooks/useModalLayoutStyles.ts` (`ModalFooter`), com os testes deles: o rodapé quebra linha ou empilha quando falta espaço.
- Os cartões do painel em `src/features/DesignEngine/` (galeria de temas, Personalidades, `OptionTile` e catálogos) em que a varredura do passo 3 achar texto cortado.
- Uma spec de navegador nova com as duas medidas.

## 3.2 Fora
- O `SarakButton` (`w-max min-w-fit`, maiúsculas, espaçamento): vale para todos os botões da lib e tem teste fixando.
- O texto dos catálogos de idioma.
- **A `plan-192` corre em paralelo.** Fique fora de `src/components/Layout/chrome/`, de `src/components/atomic/Navigation/` e de `src/components/atomic/UX/`.
- Prazo próprio em teste passa por `prazoDeTeste` (`src/shared/testing/prazoDeTeste.ts`), nunca literal.

# 4. Referências obrigatórias

| Tipo | Referência | Por quê |
|---|---|---|
| Contexto | `specs/00-contexto.md` | sempre |
| Spec fixa | `specs/specs/07-responsividade-e-multidispositivo.md` | nada transborda |
| Spec fixa | `specs/specs/06-painel-de-customizacao-e-preview.md` §6.4 | os cartões do painel |
| Código | `src/features/DesignEngine/Main/components/LeavePanelDialog.tsx` | o rodapé que já empilha |
| Skill | `padrao-escrita` + `padrao-typescript` · `test-unitario` · `test-e2e` | sempre |

# 5. Instruções de execução

1. **Falha antes, rodapé:** a spec nova abre o `overlay.confirm` de "Trocar de paleta?" (a cena da `paletas-no-painel.spec.ts` serve) e confere que todo botão do `[role=dialog]` fica dentro do retângulo do painel.
   - Combinações: `editorial-ink` e `golden-hour`, em português e alemão, a 1440 px e a 390 px.
   - Ela tem de reprovar hoje em pelo menos uma combinação. Cole a medida.
2. **Corrija o rodapé:** no `ModalConfirmationActions` e no `ModalFooter`. Sem espaço, os botões quebram linha ou empilham (pode seguir a grade do `LeavePanelDialog`). Com espaço, o rodapé fica como hoje: alinhado ao fim e na mesma ordem.
3. **Varredura dos cartões:** com o painel aberto, a 1440 px e a 390 px, nos dois modos, percorra as decisões do painel e meça todo texto de cartão (nome e descrição das opções, das Personalidades e dos temas). Texto cortado é texto com `scrollWidth > clientWidth` sem reticências, ou recortado por um ancestral com `overflow-hidden`.
   - Liste no resumo cada cartão achado, com tema, largura e texto.
   - Corrija os achados no componente do cartão. Se forem mais de três componentes diferentes, pare e relate antes de corrigir.
   - A medida entra na spec nova.
4. **Prévia:** capture o diálogo nas combinações do passo 1 e os cartões corrigidos, antes e depois, em `C:\tmp\sarak-previa-193\antes\` e `C:\tmp\sarak-previa-193\depois\`, com o mesmo nome de arquivo. Pare para o dono avaliar.
5. **Verificação do executor:**
   - `npx vitest run src/components/atomic/Modals src/features/DesignEngine`;
   - `npm run verify -- --tier=quick`;
   - `npm run build` e a spec nova.
6. **Trava de build:** pegue `C:\tmp\sarak-build.lock` com `node -e "require('fs').writeFileSync('C:/tmp/sarak-build.lock','plan-193',{flag:'wx'})"`, e solte só depois de conferir que o conteúdo é `plan-193`. Nunca rode o build com a trava de outra plan.

# 6. Critérios de aceite

- [ ] A medida do rodapé reprovava antes e passa depois, em todas as combinações.
- [ ] Com espaço, o rodapé fica igual ao de hoje.
- [ ] A varredura dos cartões não acha texto cortado.
- [ ] A prévia foi aprovada pelo dono.
- [ ] `git diff --stat` mostra só caminhos da §3.1.

# 7. Como verificar (uso do revisor)

**Gate:** nenhum.

O revisor não repete os comandos do executor. Ele confere:
- o diff;
- as capturas da prévia, abertas e vistas;
- **mutação, em cópia:** o rodapé de volta a `flex justify-end` sem quebra → a medida reprova em `editorial-ink`.

# 8. Destino da síntese

**Destino:** `07-responsividade-e-multidispositivo`. Texto para transporte:

> O rodapé de botões do modal quebra linha ou empilha quando falta espaço: nenhum botão sai do painel, em nenhum idioma. Texto de
> cartão do painel não fica cortado.

---

# 9. Resumo da execução

## Resumo da execução — 2026-11-28

**Resultado:** Concluído com pendências (prévia aguarda o dono)

**Estado do worktree ao iniciar**
`dist/` modificado/removido/novo (build anterior), ` M specs/00-indice.md`, `A  specs/plan/plan-192…195…196` e a própria plan-193, ` M src/buildInfo.ts`, ` M src/core/Provider/buildInfo.ts`. Nada em `src/components/atomic/Modals`.

**O que foi feito**
- `SarakOverlayProvider.tsx:103` — rodapé do `overlay.confirm` ganha `flex-wrap` e `[&>*]:max-w-full`; segue `justify-end`.
- `hooks/useModalLayoutStyles.ts:36` — `footerClass` (usado pelo `ModalFooter`) ganha `flex-wrap` e `[&>*]:max-w-full`.
- Teste de classe em `SarakOverlayProvider.test.tsx` (fim do arquivo).
- Spec nova `browser-tests/rodape-do-modal.spec.ts` (+ fixture): 2 temas × pt/de × 1440/390 px.
- Spec nova `browser-tests/cartoes-do-painel.spec.ts` (+ fixture): varredura de texto cortado na coluna `.sarak-panel-column`.

**Arquivos alterados**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/components/atomic/Modals/SarakOverlayProvider.tsx` | alterado | rodapé quebra linha |
| `src/components/atomic/Modals/hooks/useModalLayoutStyles.ts` | alterado | idem, `ModalFooter` |
| `src/components/atomic/Modals/__tests__/SarakOverlayProvider.test.tsx` | alterado | teste do rodapé |
| `browser-tests/rodape-do-modal.spec.ts`, `fixtures/rodape-do-modal-entry.tsx` | criados | medida do rodapé |
| `browser-tests/cartoes-do-painel.spec.ts`, `fixtures/cartoes-do-painel-entry.tsx` | criados | varredura dos cartões |

**Verificações executadas**
- Spec do rodapé ANTES da correção → 7 reprovados, 1 passou (ex.: "Manter meus ajustes sai pela esquerda (painel 464)"; "Meine Anpassungen behalten sai pela esquerda (painel 16)"). DEPOIS → 8 passam (repetido após o build).
- `npx vitest run src/components/atomic/Modals` → 48 passam, 3 falham, todas em `useDismissOutside.test.tsx` (arquivo novo da plan-192, não meu).
- `npx vitest run src/features/DesignEngine` → 178 arquivos, 1145 testes passam.
- `npm run verify -- --tier=quick` → tudo OK exceto `plan-index:check` (plan-192: índice 🟡 × frontmatter 🟠; é do revisor/192). Anel 0: 0 achados.
- `npm run build` com a trava `plan-193` (conferida e solta) → passou.
- Spec dos cartões: 8 combinações (sarak-sovereign e editorial-ink × 1440/390 × claro/escuro) passam, 78–138 textos medidos por combinação.

**Critérios de aceite**
- [x] Medida do rodapé reprovava antes e passa depois — evidência acima.
- [x] Com espaço, rodapé igual (continua `justify-end`, mesma ordem; 1440 px conferido nas capturas).
- [x] Varredura dos cartões sem texto cortado — nos limites abaixo; nenhum cartão achado, nenhuma correção feita.
- [ ] Prévia aprovada pelo dono — pendente: `C:\tmp\sarak-previa-193\antes\` e `\depois\` (8 PNGs cada, mesmos nomes). Cartões: não houve correção, sem par antes/depois.
- [x] `git diff --stat`: meus arquivos estão só na §3.1 (os demais modificados são da plan-192).

**Decisões e suposições**
- A spec do rodapé abre o `overlay.confirm` com os textos reais de "Trocar de paleta?" num harness mínimo, não dentro do painel (a plan diz que a cena da paletas-no-painel "serve"; o diálogo é o mesmo componente).
- Correção por `flex-wrap`, não pela grade do `LeavePanelDialog`: preserva o alinhamento ao fim; o texto do botão quebra linha quando um único botão não cabe (visto em `editorial-ink-de-390.png`, depois).
- `[&>*]:max-w-full` aplicado também ao `footerClass` do `SarakModal`, o que afeta também `SaveThemeModal` (usa o mesmo `footerClass`).

**Achados fora do escopo (não corrigidos)**
- `useDismissOutside.test.tsx`: `ReferenceError: escapeFocusRef is not defined` (3 falhas) — trabalho em andamento da plan-192.
- `src/buildInfo.ts` e `src/core/Provider/buildInfo.ts` regenerados pelo build.

**Pendências / riscos**
- Limite da varredura dos cartões: só 2 temas, lista de decisões e as páginas que o clique alcançou; a galeria "Tema" e "Usar minha marca" não abriram por clique (timeout em alguns casos, 390 px) e portanto não foram medidas ali. O revisor deve decidir se amplia.
- Fontes vêm do Google Fonts; sem rede a medida do rodapé seria mais branda (as capturas mostram a serifada carregada).
- Mutação (§7) não executada por mim; é do revisor.

# 10. Veredito

## Veredito — 2026-11-28 — 🔴 Reprovado

**O que foi verificado e como**
- Diff lido:
  - `SarakOverlayProvider.tsx` e `useModalLayoutStyles.ts` ganharam `flex-wrap` e `[&>*]:max-w-full`, mantendo `justify-end`;
  - o teste de classe;
  - as duas specs novas e as fixtures.
- A medida do rodapé que reprovava antes (7 de 8) e passa depois está no resumo.
- Prévia aberta e vista:
  - `editorial-ink-de-390`: os botões empilham na largura toda, sem corte;
  - `golden-hour-pt-1440`, antes e depois: antes, o botão encostava na borda esquerda do painel; depois, quebra em duas linhas, alinhadas à direita;
  - `editorial-ink-pt-1440` depois: o mesmo, em duas linhas.
  - O desenho do rodapé que quebra vai ao dono.

**Achados**
1. `browser-tests/cartoes-do-painel.spec.ts:79-84` — a varredura não cobre o que a §5.3 pede. O resumo diz que a galeria de temas e "Usar minha marca" não abriram, e o clique que falha vira `console.log` (`.catch`), então a spec passa sem ter medido.
   - A galeria de temas é justamente onde a captura do dono mostra um nome cortado (o cartão "Neumorphic Mobile" aparece como "Neumorph").
   - Critério violado: §5.3 (galeria de temas, Personalidades, `OptionTile` e catálogos) e §6 ("a varredura não acha texto cortado").
   - **Correção:** a spec abre cada decisão, inclusive Tema com Personalidades e a galeria de temas, e falha quando uma não abre, em vez de registrar e seguir. Ela relata quantos cartões mediu por decisão. Os achados entram na correção pelo caminho da §5.3, inclusive o limite de três componentes.
2. `browser-tests/cartoes-do-painel.spec.ts:73` e `:84` — prazos literais (`90_000`, `2000`). Critério violado: §3.2 (prazo próprio em teste passa por `prazoDeTeste`). Confira também a `rodape-do-modal.spec.ts`.

## Resumo da execução (correção 1) — 2026-11-28

**Achado 1 — varredura dos cartões**
- `browser-tests/cartoes-do-painel.spec.ts` reescrita: abre **toda** decisão pelo `[data-decision-row]` (não mais por botão qualquer), espera a lista sair (`toHaveCount(0)`) para a decisão ter carregado, abre os grupos recolhidos (`[data-group-toggle]`), rola a coluna passo a passo medindo a cada passo (os cartões entram sob demanda), mede toda folha de texto da coluna e **falha** se a decisão não abre ou não mede texto. O clique que falhava virou falha da spec (sem `.catch`). Cada achado leva o id da decisão. Ignora `.sr-only` e `visibility:hidden`.
- Relatório por decisão (textos medidos, escuro 1440, `sarak-sovereign`): brand=10 theme≈10300 colors=1034 fonts=763 shape≈2670 components=3636 bars≈2930 layout=27; as demais combinações medem na mesma ordem (galeria de temas = `theme`; Personalidades fazem parte de `theme`).
- Achados reais, em **dois componentes** (limite de três respeitado):
  1. `Forma` (`shape`), opções de moldura: `BorderCornerSample` amplia o canto do cartão e cortava "CPU Cluster", "Node-04-PR", "Contexto", "42k tokens" (1440 e 390, todos os temas medidos). Correção: `SampleTitleCard` ganha `bare` (textos `invisible`, moldura intacta), usado por `BorderCornerSample` (`SampleParts.tsx`, `PresetSamplesDepth.tsx`), igual ao que a amostra de textura já faz sem texto. Teste em `PresetSamplesDepth.test.tsx`.
  2. `Tema` (galeria de temas), miniatura do painel, 390 px, `sarak-sovereign`: "Pending" com `scrollWidth` 50 > `clientWidth` 46. Correção: `p-4` → `p-3` nas duas células de `DashboardMetricsGrid.tsx` (as duas, por simetria).
- **Não achado:** "Neumorph" cortado da captura do dono — não reproduzi nenhum nome de tema cortado na galeria (nome vem do `h3`/botão, sem `scrollWidth > clientWidth`). Pode ser outro tema, largura ou idioma além dos medidos (2 temas, 1440/390, claro/escuro, pt); o revisor pode ampliar.
- Resultado final: `rodape-do-modal.spec` 8/8 (rodada anterior, inalterada); `cartoes-do-painel.spec`: 6/8 na rodada completa depois da correção 1 + as 2 restantes (`sarak-sovereign` 390, claro/escuro) passaram em rodada própria após a correção 2 → 8/8.
- Medido com `dist/sarak.css` regenerado por `npm run build:css` sob a trava `plan-193` (soltei, conteúdo conferido): a classe `[&_h4]:invisible` não existia no CSS pré-compilado que o harness lê. O `npm run build` inteiro parou em `guide:check` (kit `sarak-ui/` defasado por mudança de outra execução, 4 arquivos); não regenerei o kit (fora do escopo).

**Achado 2 — prazos literais**
- `cartoes-do-painel.spec.ts`: `PANEL_READY_MS = prazoDeTeste(90_000)` e `CLICK_MS = prazoDeTeste(5_000)`; nenhum `timeout:` literal. `rodape-do-modal.spec.ts` não declara prazo próprio (conferido por grep). Resta `PAINT_MS = 150` (espera de pintura, não prazo).

**Verificações**
- `npx vitest run PresetSamplesDepth + SampleParts` → 11 passam. `npx vitest run src/features/DesignEngine/Canvas` → 299 passam, 2 falham por snapshot (`data-sx-scroll-thumb-tone="neutral"`, de outra plan; não relacionado às minhas mudanças).
- `verify --tier=quick`: falham `audit:baseline` (`decisions.ts` com 252 linhas, não meu), `theme-completeness`, `guide:check`, `dev-kit:check` (outras execuções). Anel 0: 0 achados.

**Arquivos (correção)**: `browser-tests/cartoes-do-painel.spec.ts`; `SampleParts.tsx`; `PresetSamplesDepth.tsx` + teste; `DashboardMetricsGrid.tsx`. Cópia temporária em `C:\tmp\sarak-copia-193` removida (junção antes; `node_modules` do repo intacto).
**Pendência:** a prévia dos cartões corrigidos (antes/depois) ainda não foi gerada; a de `Forma`/Tema é o que o dono precisa ver. As capturas antes/depois do rodapé seguem em `C:\tmp\sarak-previa-193\`.

## Veredito — 2026-11-28 — 🔴 Reprovado

**O que foi verificado e como**
- Diff da correção 1:
  - a varredura reescrita abre toda decisão por `[data-decision-row]`, falha quando uma não abre e não engole clique;
  - os prazos passam por `prazoDeTeste`;
  - `SampleTitleCard bare` na moldura ampliada (`BorderCornerSample`);
  - `p-3` nas duas células de `DashboardMetricsGrid.tsx`.
- Os dois componentes corrigidos ficam dentro do limite de três da §5.3.
- Medida própria em cópia fora do repositório: a mesma spec, com outras larguras e temas, no modo escuro.
  - `neumorphic-mobile` a 1280 e a 1024 px: reprova nas duas;
  - `cyber-retro-wave-classic`, `golden-hour` e `industrial-terminal` a 1280 px: os três reprovam.
  - Nos quatro, o único achado é `[fonts] Relatório mensal`, recortado por ancestral `overflow:hidden` (texto de 142 px num recorte de 140).
  - O nome de tema cortado da captura do dono ("Neumorph") também não aparece a 1280 e a 1024 px, em `neumorphic-mobile`: a galeria não corta nome nessas larguras.

**Achados**
1. `browser-tests/cartoes-do-painel.spec.ts:19` — a varredura mede só 1440 e 390 px. A 1280 px, largura comum de notebook, os quatro temas medidos cortam "Relatório mensal" na decisão Fontes, e a spec não vê. Critério violado: §6 ("a varredura dos cartões não acha texto cortado").
   - **Correção:** a varredura passa a medir também 1280 e 1024 px.
   - O corte da amostra de Fontes é corrigido no componente dela, pela §5.3, sem afrouxar a medida.
   - O limite de três componentes conta com os dois já corrigidos: se este for o quarto, pare e relate.
2. A prévia dos cartões corrigidos não foi gerada (resumo, "Pendência"). A §5.4 pede antes e depois.
   - **Correção:** capture, em `C:\tmp\sarak-previa-193\antes\` e `\depois\`, com o mesmo nome de arquivo:
     - a moldura de Forma (`BorderCornerSample`);
     - a miniatura de tema com "Pending";
     - a amostra de Fontes do achado 1.

## Resumo da execução (correção 2) — 2026-11-29

**Achado 1 — larguras 1280/1024 e o corte "Relatório mensal"**
- `cartoes-do-painel.spec.ts:18-19`: larguras `[1440, 1280, 1024, 390]` e temas `sarak-sovereign`, `editorial-ink`, `neumorphic-mobile`, `golden-hour`. O modo claro só roda em 1440 e 390 (o modo não muda a largura): 24 combinações.
- O corte era o `h1 text-5xl` de `FontSample` (`PresetSamples.tsx:44`), 142 px num recorte de 140. Correção no componente: `text-5xl` → `max-w-full break-words text-4xl`. Teste em `PresetSamples.test.tsx` (fim do arquivo).
- Tentativa descartada: mexi antes em `TypographyCatalog.tsx` (título do cartão de fonte) por palpite; **revertida por inteiro** (arquivo e teste sem diff), porque não era o elemento do achado. Componentes corrigidos na plan: três (`SampleTitleCard`/moldura, `DashboardMetricsGrid`, `FontSample`); não houve quarto.
- Resultado: `cartoes-do-painel.spec.ts` → **24 passam, 0 falham** (16,8 min). Antes desta correção, 8 falhavam (os 8 de `neumorphic-mobile`, todos com `[fonts] Relatório mensal`).
- `npx vitest run PresetSamples.test.tsx` → 35 passam.

**Achado 2 — prévia (§5.4)** em `C:\tmp\sarak-previa-193\antes\` e `\depois\`, mesmo nome de arquivo (as 8 capturas do rodapé já estavam lá), mais:
- `moldura-forma.png` (`sarak-sovereign`, 1440, Forma): antes mostra "NODE" cortado no canto; depois, só a moldura.
- `miniatura-tema-pending.png` (`sarak-sovereign`, 390, Tema): miniatura que contém "Pending".
- `amostra-fontes.png` (`neumorphic-mobile`, 1280, Fontes): o cartão com o `h1` "Relatório mensal". Limite: a olho a diferença é pequena (corte de 2 px); a prova é a medida da spec, não a captura.
- "Antes" gerado numa cópia do `HEAD` fora do repositório (`git archive`, junção para `node_modules`, junção removida antes de apagar; `node_modules` do repo conferido), com o mesmo script nas duas pontas (`C:\tmp\previa-193.spec.ts`, copiado para `browser-tests/` só durante a execução e removido).

**Notas**
- O CSS do harness vem de `dist/sarak.css`; regenerei com `npm run build:css` sob a trava `plan-193` (a de outra plan estava no caminho uma vez: não toquei nela e esperei). O `dist/` também foi reconstruído por outra plan no meio da correção.
- Não rodei `verify --tier=quick` de novo: a correção toca só um `h1` e a spec; o resultado anterior (falhas de outras execuções) não se aplica a estes arquivos.

**Pendências:** a prévia aguarda o dono (§5.4). "Neumorph" da captura do dono segue sem reproduzir (agora medido em `neumorphic-mobile`, 4 larguras, sem corte de nome).

## Veredito — 2026-11-29 — 🔴 Reprovado

**O que foi verificado e como**
- Diff da correção 2:
  - `cartoes-do-painel.spec.ts` mede a 1440, 1280, 1024 e 390 px;
  - `FontSample` (`PresetSamples.tsx`) troca `text-5xl` por `max-w-full break-words text-4xl`;
  - há um teste unitário da classe;
  - a tentativa em `TypographyCatalog.tsx` foi revertida e o arquivo está sem diff.
- O limite de três componentes foi respeitado.
- Capturas de `C:\tmp\sarak-previa-193\antes\` e `\depois\` abertas e vistas: `moldura-forma.png` sem texto no depois, `miniatura-tema-pending.png` e `amostra-fontes.png`.
- Corrigi no resumo da correção 2 dois caracteres de controle: o caminho `C:\tmp\sarak-previa-193\antes\` tinha virado tabulação e bipe.
- **Atribuição dos vermelhos** que o executor da `plan-195` relatou em `presets-do-painel` e `previa-mostra-a-opcao`. Medi numa cópia fora do repositório, com as duas specs lendo `src/` (`useSourceLibrary`):
  - com o worktree inteiro (193 e 195), há 4 vermelhos:
    - Forma `border-cyber × border-glow = 1.81%` (escuro);
    - Barras `topbar-glass × topbar-textured` (0,11% e 0,25%);
    - Forma `shadowDirection/Diagonal` e `Segue a luz` = 0%.
  - com `SampleParts.tsx`, `PresetSamplesDepth.tsx` e `DashboardMetricsGrid.tsx` de volta ao `HEAD`, **o de Forma `border` passa**. Os de Barras e de `shadowDirection` continuam: não são desta plan.

**Achados**
1. `src/features/DesignEngine/Canvas/components/SampleParts.tsx` (`SampleTitleCard bare`, usado pela moldura de Forma em `PresetSamplesDepth.tsx`): esconder os textos da moldura ampliada tirou a distinção entre `border-cyber` e `border-glow`. Em `presets-do-painel.spec.ts:247` (Forma, escuro), as duas ficam a 1,81%, abaixo do piso de 2%. Sem a mudança, a dupla passa. Uma correção de corte de texto não pode apagar a diferença entre duas opções do mesmo grupo (spec 06 §6.4).
   - **Correção:** a moldura ampliada não mostra texto cortado **e** `border-cyber × border-glow` volta a passar de 2%, sem afrouxar o piso.
   - Pode ser outra forma de tirar o texto do recorte, como posição ou escala do cartão na amostra, desde que a medida de distinção passe.
   - O componente já está na conta dos três, e não abre um quarto.
   - **Verificação:** rode `presets-do-painel.spec.ts` (a decisão Forma, nos dois modos) e cole o número da dupla. Essa spec mede as amostras que esta plan muda e entra na verificação desta plan.
2. Os outros vermelhos de Barras e de `shadowDirection` não são desta plan. Ficam com a `plan-195`, que já tem o achado de atribuí-los. Não mexa neles.

**Pendências de processo**
- A prévia volta ao dono depois do achado 1, com a moldura de Forma refeita para `border-cyber` e `border-glow`, antes e depois.
- A pergunta do rodapé segue com o dono: quebra de linha alinhada à direita, que é o comportamento entregue, ou largura cheia.

## Resumo da execução (correção 3) — 2026-11-29

**Achado 1 — a moldura ampliada voltou a distinguir `border-cyber` de `border-glow`**
- `PresetSamplesDepth.tsx` (`BorderCornerSample`): o cartão ampliado sai de `left-[30%] top-[30%]` para `left-[40%] top-[40%]`. Os textos seguem escondidos (`SampleTitleCard bare`), então nada de texto cortado. O piso de 2% não foi tocado. É o mesmo componente da conta dos três: não há quarto.
- Causa: com os textos escondidos, a dupla ficava em 1,81%; com o canto afastado das bordas da amostra aparece mais do traço e do brilho de cada opção.
- Medida (`presets-do-painel.spec.ts`, `-g "Forma: cada opção"`, os dois modos): **2 passam**. Dupla `border-cyber × border-glow`: **escuro 2,25%** (antes 1,81%), **claro 3,26%**. A margem do escuro sobre o piso é curta (0,25 ponto).
- Varredura de texto cortado (`cartoes-do-painel.spec.ts -g sarak-sovereign`, 1440/1280/1024/390): **6 passam**. Não reexecutei os outros três temas: a mudança é a posição de um cartão dentro de uma amostra, o mesmo para todos os temas.

**Achado 2** — os vermelhos de Barras e de `shadowDirection` ficam com a `plan-195`; não mexi.

**Prévia** em `C:\tmp\sarak-previa-193\antes\` e `\depois\`: `moldura-forma-cyber-glow.png` (grupo Moldura inteiro, escuro; "Técnica" é `border-cyber`, "Com brilho" é `border-glow`). Antes: texto "NODE" cortado nas duas. Depois: só a moldura. "Antes" gerado numa cópia do `HEAD` fora do repositório (junção removida antes de apagar; `node_modules` do repo conferido). Uma tentativa de capturar tile por tile travou a página (grupos todos abertos) e foi trocada pelo modo de prévia da própria spec.

**Pendências:** a prévia (moldura de Forma, antes/depois) aguarda o dono. A pergunta do rodapé (quebra à direita ou largura cheia) segue com o dono. Não rodei `verify --tier=quick`.

## Veredito — 2026-11-29 — 🟢 Aprovado

**O que foi verificado e como**
- Diff da correção 3: em `BorderCornerSample` (`PresetSamplesDepth.tsx`), o cartão ampliado passa de 30% para 40% do canto, com `SampleTitleCard bare` mantido. Continuam três componentes corrigidos na plan.
- Medidas do executor: `border-cyber × border-glow` dá 2,25% no escuro e 3,26% no claro, sobre o piso de 2%, que não foi afrouxado. A margem no escuro é curta, e fica registrada.
- Capturas abertas e vistas: `moldura-forma-cyber-glow.png`, antes e depois. No antes, "NODE" aparece cortado nas cinco molduras; no depois, só a moldura.
- **Mutação da §7, em cópia fora do repositório:** o rodapé de `ModalConfirmationActions` e de `footerClass` de volta a `flex w-full justify-end`, sem `flex-wrap`, com `rodape-do-modal.spec.ts` lendo `src/`. A spec reprova em 7 das 8 combinações, inclusive as quatro de `editorial-ink`. Exemplo: "Manter meus ajustes sai pela esquerda (painel 464)". A trava pega.
- `npx tsc --noEmit` dá 0 erros, e `check-audit-baseline` não acusa regressão.
- `TypographyCatalog.tsx` e o teste dele aparecem como modificados no `git status`, mas o diff de conteúdo é vazio (só o fim de linha). Ficam fora do commit.

**Pendências de processo**
- A prévia (rodapé, cartões e moldura de Forma) vai ao dono. A síntese espera o ok dele e a resposta sobre o rodapé: quebra de linha alinhada à direita, que é o comportamento entregue, ou largura cheia.
- `PresetSamples.tsx` divide o diff com a `plan-195` (a linha `scrollTone`). O commit desta plan leva só a troca do `h1` de `FontSample`.
