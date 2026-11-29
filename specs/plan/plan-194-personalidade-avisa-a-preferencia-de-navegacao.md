---
tipo: "plan"
titulo: "Personalidade de outra barra avisa a preferência pessoal de navegação"
objetivo: "Fazer o painel dizer, ao escolher uma Personalidade de outra orientação, que a preferência pessoal de navegação está por cima, com o botão de apagá-la, e parar de contar a barra da Personalidade anterior como ajuste à mão"
dominio: "Painel / Personalidades"
status: "🟡 Em execução"
prioridade: "Alta"
tags: ["plan", "painel", "personalidades", "preferencias"]
relacionados: ["[[06-painel-de-customizacao-e-preview]]", "[[09-temas-e-presets]]", "[[05-cromo-e-slots]]"]
depende_de: "plan-193"
retida_por: ""
destino_sintese: "06-painel-de-customizacao-e-preview"
---

# 1. Objetivo

- Quem escolhe uma Personalidade de orientação diferente da sua preferência pessoal de navegação vê, no próprio catálogo de Personalidades, que a preferência está por cima do tema, e pode apagá-la ali.
- A barra de uma Personalidade escolhida antes não conta como ajuste à mão na troca para outra Personalidade.

# 2. Contexto

Relato do dono (2026-11-28): "Ao escolher uma personalidade com barra diferente ela não é aplicada."

| Id | Achado |
|---|---|
| P1 | O clique em Lateral ou Topo no ⚙ grava `navigationStyle` nas preferências pessoais (`ShellNavigationStyleControl.tsx`), inclusive no valor que já valia. O Provider põe a preferência por cima do design (`src/core/Provider/utils/overlayPreferences.ts`, `SarakUIProvider.tsx`, `effectiveDesign`), também sobre o rascunho. A barra da Personalidade nunca chega ao cromo real, nem depois de "Aplicar". |
| P2 | A prévia do painel não aplica preferência pessoal (`useDesignDraft.ts`, `previewDraft`) e mostra a barra nova. Por isso parece que "não aplicou". |
| P3 | O aviso "Sua preferência pessoal (<valor>) está por cima do tema" existe só nas linhas de token (`DecisionTokenRow.tsx`, `utils/tokenNotes.ts`, `personalOverrideOf`). O `PersonalityCatalog` não o mostra. |
| P4 | `findAppliedPersonality` (`Main/utils/personalityDraft.ts`) só reconhece a Personalidade anterior se o rascunho a tiver inteira. Basta mexer num token dela para todos os outros, inclusive `navigationStyle`, virarem "ajuste à mão" na troca. Quem responde "Manter meus ajustes" fica com a barra antiga. |

A precedência da preferência pessoal sobre o tema é a da [[09-temas-e-presets]] §4.7 e não muda.

**Decisão do dono (2026-11-28):** opção A — avisar no catálogo de Personalidades, com o botão de apagar só a preferência de navegação.

# 3. Escopo

## 3.1 Dentro
- `src/features/DesignEngine/Canvas/components/PersonalityCatalog.tsx` e o que ele precisar em `src/features/DesignEngine/Main/` (por exemplo, `usePersonalitySelection.ts`) para mostrar o aviso, com `personalOverrideOf` e a ação de apagar a preferência que a linha de token já usa.
- `src/features/DesignEngine/Main/utils/personalityDraft.ts`: a referência reconhece a última Personalidade escolhida mesmo depois de um ajuste, e só o que foi mexido à mão conta como ajuste.
- Os testes desses arquivos e um caso de navegador.
- Textos novos no catálogo de idiomas, nos seis idiomas.

## 3.2 Fora
- A precedência em `overlayPreferences.ts` e no `SarakUIProvider.tsx`.
- O ⚙ e o `ShellNavigationStyleControl`.
- O aviso das linhas de token, que já existe.
- **A `plan-195` está em correção em paralelo**, no mesmo worktree. Fique fora dos arquivos dela: `src/styles/`, `src/core/Design/`, `src/features/DesignEngine/config/design-decisions.json`, `src/features/DesignEngine/utils/` (`decisions.ts`, `barScope.ts`), `PreviewCanvasLayout.tsx`, `ComponentsMock.tsx`, `PresetSamples*.tsx`, `DecisionQuestionList.tsx` e os seis arquivos de idioma que ela mudou (`catalogEntries.decisionOptions.ts`, `catalogEntries.decisionTokenDescriptions.chrome.ts`, `catalogEntries.decisionTokens.ts`, `catalogEntries.layout.ts`, `presetTexts/componentsB.ts` e `presetTexts/groups.ts`). Os textos novos vão para outro arquivo de idioma; se nenhum servir, relate antes.
- Prazo próprio em teste passa por `prazoDeTeste` (`src/shared/testing/prazoDeTeste.ts`), nunca literal.

# 4. Referências obrigatórias

| Tipo | Referência | Por quê |
|---|---|---|
| Contexto | `specs/00-contexto.md` | sempre |
| Spec fixa | `specs/specs/06-painel-de-customizacao-e-preview.md` §2.1.3 e a escolha de Personalidade (decisão Tema) | o aviso e a regra de ajuste à mão |
| Spec fixa | `specs/specs/09-temas-e-presets.md` §4.7 | a preferência pessoal por cima do tema |
| Código | `src/features/DesignEngine/Main/components/DecisionTokenRow.tsx`, `src/features/DesignEngine/utils/tokenNotes.ts` | o aviso e o botão que já existem |
| Skill | `padrao-escrita` + `padrao-typescript` · `test-unitario` · `test-e2e` | sempre |

# 5. Instruções de execução

1. **Falha antes:**
   - Navegador: no fixture de `personalidade-no-cromo`, grave `{"navigationStyle":"sidebar"}` nas preferências antes de montar e escolha uma Personalidade de topo. Confira que o cromo segue lateral e que o catálogo não diz nada. Cole a medida.
   - Unitário: escolha uma Personalidade de topo, mexa num token dela, escolha uma de lateral e responda "Manter meus ajustes". Mostre que hoje a barra fica de topo.
2. **Aviso:** com uma preferência de navegação que vale (`personalOverrideOf`) diferente da orientação da Personalidade escolhida, o catálogo diz que a preferência pessoal está por cima e oferece apagar só ela. Apagar faz o cromo seguir a Personalidade. Sem preferência, ou com a preferência igual, não aparece nada.
3. **Ajuste à mão:** a referência usa a última Personalidade escolhida, mesmo ajustada. Conta como ajuste só o token que difere dela.
4. **Prévia:** capture o catálogo com o aviso e o cromo antes e depois de apagar a preferência, em `C:\tmp\sarak-previa-194\`. Pare para o dono avaliar.
5. **Verificação do executor:**
   - `npx vitest run src/features/DesignEngine src/core/Provider`;
   - `npm run verify -- --tier=quick`;
   - `npm run build` e a `personalidade-no-cromo.spec.ts`.
6. **Trava de build:** pegue `C:\tmp\sarak-build.lock` com `node -e "require('fs').writeFileSync('C:/tmp/sarak-build.lock','plan-194',{flag:'wx'})"`, e solte só depois de conferir que o conteúdo é `plan-194`. Nunca rode o build com a trava de outra plan.

# 6. Critérios de aceite

- [ ] Com a preferência gravada, o catálogo avisa, e apagar a preferência faz o cromo seguir a Personalidade.
- [ ] Sem preferência, ou com ela igual à Personalidade, não há aviso.
- [ ] Na troca entre Personalidades, só o token mexido à mão conta como ajuste.
- [ ] Os textos novos existem nos seis idiomas.
- [ ] A prévia foi aprovada pelo dono.
- [ ] `git diff --stat` mostra só caminhos da §3.1.

# 7. Como verificar (uso do revisor)

**Gate:** nenhum.

O revisor não repete os comandos do executor. Ele confere:
- o diff;
- as capturas da prévia, abertas e vistas;
- **mutação, em cópia:** sem o aviso, o caso de navegador com preferência gravada reprova; com a referência antiga em `personalityDraft.ts`, o caso unitário de troca reprova.

# 8. Destino da síntese

**Destino:** `06-painel-de-customizacao-e-preview`. Texto para transporte:

> Escolher uma Personalidade de orientação diferente da preferência pessoal de navegação que vale mostra, no catálogo, que a
> preferência está por cima do tema, com o botão de apagá-la. Na troca entre Personalidades, a referência é a última escolhida,
> mesmo ajustada: só o token mexido à mão conta como ajuste.

---

# 9. Resumo da execução

# 10. Veredito
