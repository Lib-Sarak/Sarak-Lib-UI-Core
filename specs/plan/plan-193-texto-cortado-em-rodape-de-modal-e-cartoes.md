---
tipo: "plan"
titulo: "Texto cortado no rodapé do modal e nos cartões do painel"
objetivo: "Fazer o rodapé de botões do modal quebrar linha em vez de sair pela borda, e achar e corrigir o texto cortado nos cartões do painel"
dominio: "Componentes / Painel"
status: "🟡 Em execução"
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

# 10. Veredito
