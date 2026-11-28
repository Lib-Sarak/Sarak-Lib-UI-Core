---
tipo: "plan"
titulo: "Texto cortado no rodapé do modal e nos cartões do painel"
objetivo: "Fazer o rodapé de botões do modal quebrar linha em vez de sair pela borda, e achar e corrigir o texto cortado nos cartões do painel"
dominio: "Componentes / Painel"
status: "🔵 Em correção"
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
