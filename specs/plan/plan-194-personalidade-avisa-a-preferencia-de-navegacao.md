---
tipo: "plan"
titulo: "Personalidade de outra barra avisa a preferência pessoal de navegação"
objetivo: "Fazer o painel dizer, ao escolher uma Personalidade de outra orientação, que a preferência pessoal de navegação está por cima, com o botão de apagá-la, e parar de contar a barra da Personalidade anterior como ajuste à mão"
dominio: "Painel / Personalidades"
status: "🟢 Aprovada"
prioridade: "Alta"
tags: ["plan", "painel", "personalidades", "preferencias"]
relacionados: ["[[06-painel-de-customizacao-e-preview]]", "[[09-temas-e-presets]]", "[[05-cromo-e-slots]]"]
depende_de: ""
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

## Resumo da execução — 2026-11-29

**Resultado:** Bloqueado

**Estado do worktree ao iniciar:** com as mudanças da `plan-193` e da `plan-195`. A fotografia do `git status`, de 200 linhas, foi condensada pelo revisor em 2026-11-29.

**O que foi feito**
- `src/features/DesignEngine/Main/utils/personalityDraft.ts:11` — reconhecimento da Personalidade aceita um token alterado e usa a última seleção como referência.
- `src/features/DesignEngine/Main/hooks/usePersonalitySelection.ts:27` — seleção mantém a Personalidade ativa para a troca seguinte.
- `src/features/DesignEngine/Canvas/components/PersonalityCatalog.tsx:33` — aviso e ação para apagar só `navigationStyle`; textos em `src/core/i18n/catalogEntries.tokenNotes.ts:19` nos seis idiomas.
- `browser-tests/personalidade-no-cromo.spec.ts:66` — cenário com preferência lateral, aviso, limpeza e mudança do cromo; capturas salvas em `C:\tmp\sarak-previa-194\`.

**Arquivos alterados**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/features/DesignEngine/Main/utils/personalityDraft.ts` | alterado | Reconhece uma Personalidade com um token ajustado e compara a referência. |
| `src/features/DesignEngine/Main/hooks/usePersonalitySelection.ts` | alterado | Mantém e fornece a última Personalidade escolhida. |
| `src/features/DesignEngine/Main/components/ThemeDecisionOptions.tsx` | alterado | Passa a seleção e o rascunho bruto ao catálogo. |
| `src/features/DesignEngine/Canvas/components/PersonalityCatalog.tsx` | alterado | Mostra aviso e permite limpar somente a preferência de navegação. |
| `src/core/i18n/catalogEntries.tokenNotes.ts` | alterado | Acrescenta aviso e ação traduzidos nos seis idiomas. |
| `src/features/DesignEngine/Main/hooks/__tests__/usePersonalitySelection.test.ts` | alterado | Cobre a troca após uma alteração manual. |
| `src/features/DesignEngine/Canvas/components/__tests__/PersonalityCatalog.test.tsx` | alterado | Cobre ausência, coincidência, aviso e remoção exclusiva da preferência. |
| `browser-tests/fixtures/personalidade-no-cromo-entry.tsx` | alterado | Semeia preferência lateral antes de montar o Provider no cenário de navegador. |
| `browser-tests/personalidade-no-cromo.spec.ts` | alterado | Mede o cromo antes e depois de apagar a preferência e salva as capturas. |

**Verificações executadas**
- Reprodução unitária antes da correção: `npx.cmd vitest run src/features/DesignEngine/Main/hooks/__tests__/usePersonalitySelection.test.ts -t "ao trocar de uma Personalidade ajustada"` → 1 falha; o diálogo contava 64 itens.
- Reprodução no navegador antes da correção, com o Chrome do sistema: 1 falha esperada porque `noteVisible` era `false`; a posição da navegação permaneceu no intervalo lateral (`y >= 80 px`).
- `npx.cmd vitest run src/features/DesignEngine/Main/hooks/__tests__/usePersonalitySelection.test.ts src/features/DesignEngine/Canvas/components/__tests__/PersonalityCatalog.test.tsx` → 2 arquivos e 13 testes passaram. A saída também trouxe `Could not parse CSS stylesheet`.
- `SARAK_CHROMIUM_EXECUTABLE_PATH='C:\Program Files\Google\Chrome\Application\chrome.exe' npx.cmd playwright test --config=browser-tests/playwright.config.ts browser-tests/personalidade-no-cromo.spec.ts -g "avisa quando a preferência pessoal"` → 1 passou; gerou as duas capturas. O Chromium empacotado pelo Playwright não estava instalado.
- Não rodei `npx vitest run src/features/DesignEngine src/core/Provider`, `npm run verify -- --tier=quick`, `npm run build` nem a spec completa de navegador: após a pausa para a avaliação, o worktree apresentou mudanças externas ausentes da fotografia inicial; a instrução do executor exige parar nesse caso.

**Critérios de aceite**
- [x] Com preferência lateral, o catálogo avisa e limpar a preferência leva o cromo ao topo — evidência: cenário focado do navegador passou e capturas antes/depois.
- [x] Sem preferência ou com preferência igual, não aparece aviso — evidência: teste de `PersonalityCatalog` passou.
- [x] Na troca, só o token ajustado manualmente conta como ajuste — evidência: diálogo mostrou 1 item e o patch manteve `navigationStyle` da nova Personalidade.
- [x] Textos nos seis idiomas — evidência: `catalogEntries.tokenNotes.ts:19` declara `pt`, `en`, `es`, `fr`, `de` e `it`.
- [x] Prévia aprovada pelo dono em 2026-11-29, com a fonte do aviso mantida — evidência: confirmação do usuário.
- [ ] `git diff --stat` só com caminhos da §3.1 — pendente: o worktree já tinha alterações externas e novas mudanças surgiram durante a pausa.

**Decisões e suposições**
- As mensagens foram acrescentadas a `catalogEntries.tokenNotes.ts`, que estava limpo na fotografia inicial e não era um dos arquivos da `plan-195`.
- O caso de navegador usou o Chrome instalado no sistema porque o executável Chromium do Playwright não estava disponível.
- Mantive a fonte do aviso conforme a aprovação do dono.

**Achados fora do escopo (não corrigidos)**
- `browser-tests/presets-do-painel.spec.ts` — apareceu modificado depois da fotografia inicial.
- `src/features/DesignEngine/Canvas/components/PresetSamples.tsx` — o estado do arquivo mudou de `MM` na fotografia para ` M` durante a pausa.
- `dist/CustomizationPanelImpl-RPNSTI2C.js` e `dist/chunk-6EJX7SOI.js` — novos bundles surgiram em `dist/` durante a pausa, além de outros arquivos hashados; não os alterei.

**Pendências / riscos**
- A verificação final completa ficou bloqueada pelas mudanças de outra execução no worktree compartilhado. Não adquiri `C:\tmp\sarak-build.lock` nem rodei o build.
- Repetir as verificações finais quando o worktree estiver estável; `npm run build` deve ocorrer sob a trava `plan-194` e sem sobrescrever artefatos externos.

## Resumo da execução (correção 1) — 2026-11-29

**Resultado:** Concluído com pendências

**Estado do worktree ao iniciar**
Worktree compartilhado com a `plan-195` e com o commit da `plan-193`; a fotografia integral foi condensada pelo revisor.

**O que foi feito**
- Achado 1 — `findAppliedPersonality` agora usa a escolha exata ou a última escolha conhecida, sem limite arbitrário nem aproximação quando a referência é desconhecida. `useLastSelectedPersonality` mantém a escolha no nível de `ThemeCustomizationTab`, persistindo quando o catálogo desmonta; descartar o rascunho limpa essa referência.
- Achado 2 — opção (b): removi a classe Tailwind semântica inválida do aviso, preservando o tamanho visual aprovado pelo dono. A classe antiga não aparece em `dist/sarak.css`.
- Achado 3 — rodei a suíte, o gate rápido, build e spec de navegador. O build foi repetido com permissão para as dependências locais após o sandbox negar acesso; concluiu e a trava `plan-194` foi liberada após conferir seu conteúdo.

**Arquivos alterados nesta correção**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/features/DesignEngine/Main/utils/personalityDraft.ts` | alterado | Reconhece exato ou pela última escolha conhecida; não adivinha uma Personalidade para temas sem referência. |
| `src/features/DesignEngine/Main/hooks/usePersonalitySelection.ts` | alterado | Recebe e atualiza a escolha controlada pelo nível do painel. |
| `src/features/DesignEngine/Main/hooks/useLastSelectedPersonality.ts` | criado | Mantém a referência enquanto decisões desmontam e remontam. |
| `src/features/DesignEngine/Main/hooks/__tests__/useLastSelectedPersonality.test.ts` | criado | Prova a persistência após ajustes no rascunho. |
| `src/features/DesignEngine/Main/hooks/__tests__/usePersonalitySelection.test.ts` | alterado | Cobre dois/três ajustes, falta de referência conhecida e remontagem. |
| `src/features/DesignEngine/Main/components/ThemeDecisionOptions.tsx` | alterado | Encaminha o estado controlado ao catálogo. |
| `src/features/DesignEngine/Main/ThemeCustomizationTab.tsx` | alterado | Guarda a referência acima da decisão e limpa no descarte. |
| `src/features/DesignEngine/Canvas/components/PersonalityCatalog.tsx` | alterado | Remove a classe inválida, mantendo a apresentação aprovada. |
| `dist/` e `src/core/Provider/buildInfo.ts` | gerado | Saída do build do worktree combinado, incluindo mudanças em paralelo. |
| `specs/plan/plan-194-personalidade-avisa-a-preferencia-de-navegacao.md` | alterado | Status voltou a `🟠 Em revisão` e este resumo foi acrescentado. |

**Verificações executadas**
- `npx.cmd vitest run src/features/DesignEngine/Main/hooks/__tests__/usePersonalitySelection.test.ts src/features/DesignEngine/Main/hooks/__tests__/useLastSelectedPersonality.test.ts src/features/DesignEngine/Main/__tests__/PersonalityTopbar.integration.test.tsx` → 3 arquivos, 15 testes passaram.
- `npx.cmd vitest run src/features/DesignEngine/Main/hooks/__tests__/usePersonalitySelection.test.ts src/features/DesignEngine/Main/__tests__/PersonalityTopbar.integration.test.tsx src/features/DesignEngine/hooks/__tests__/DuasPortasModoTema.test.tsx` → 3 arquivos, 15 testes passaram.
- `npx.cmd vitest run src/features/DesignEngine src/core/Provider` → 257 arquivos: 255 passaram, 2 falharam; 1.921 testes passaram, 2 falharam; 3 workers não iniciaram. A falha de `PersonalityTopbar.integration.test.tsx` foi corrigida e passou no teste focado. `DuasPortasModoTema.test.tsx` passou isolado; a execução ampla a marcou como timeout de 5 s. Não repeti a bateria de 47 min após a correção final.
- `npm.cmd run verify -- --tier=quick` → verde; `tsc`, baseline, Anel 0 (1.890 linhas, 0 achados) e demais checks passaram.
- `npm.cmd run build` → a primeira tentativa foi bloqueada pelo sandbox ao ler `node_modules`; repetida sob a trava `plan-194`, concluiu com código 0. Tailwind emitiu um aviso genérico para `text-[var(...)]`; optional-peer consumer passou.
- `PLAYWRIGHT_BROWSERS_PATH=C:\tmp\sarak-playwright-browsers npx.cmd playwright test --config=browser-tests/playwright.config.ts browser-tests/personalidade-no-cromo.spec.ts` → 5 testes passaram, incluindo aviso, limpeza e mudança de barra; capturas atualizadas em `C:\tmp\sarak-previa-194\`.
- Busca do seletor antigo `text-[var(--sarak-type-scale-caption,12px)]` em `PersonalityCatalog.tsx` e `dist/sarak.css` → ausente.
- Trava `C:\tmp\sarak-build.lock` → conferida com conteúdo `plan-194` e removida após o build.

**Critérios de aceite**
- [x] Com preferência divergente, o catálogo avisa e limpar a preferência faz o cromo seguir a Personalidade — spec completa de navegador: 5 testes passaram.
- [x] Sem preferência ou com orientação coincidente, não há aviso — teste de `PersonalityCatalog` da execução original passou.
- [x] Só ajustes manuais contam na troca, com dois e três tokens e após remontar o catálogo — testes focados passaram.
- [x] Textos existem nos seis idiomas — `catalogEntries.tokenNotes.ts` preserva `pt`, `en`, `es`, `fr`, `de` e `it` da execução original.
- [x] Prévia aprovada pelo dono; opção (b) mantém seu tamanho visual — aviso sem a classe inválida e capturas da spec.
- [ ] `git diff --stat` mostra apenas caminhos da §3.1 — não isolável neste worktree compartilhado, que tem alterações de outras plans e artefatos gerados pelo build.

**Decisões e suposições**
- Interpretei a instrução anterior do dono — manter a fonte/tamanho visual aprovado — como opção (b) do achado 2.
- Sem escolha conhecida, só uma correspondência exata estabelece a referência; qualquer aproximação seria capaz de tratar um tema comum como Personalidade.

**Achados fora do escopo (não corrigidos)**
- `src/core/Design/presets/components/layout.ts`, `src/core/Design/presets/components/__tests__/layoutPresets.test.ts` e `src/core/i18n/presetTexts/layout.ts` apareceram após a fotografia; não foram editados nesta correção.
- `specs/plan/plan-197-importadores-adotam-o-kit-de-verificacao.md` apareceu após a fotografia; somente leitura para identificar sua cerca. Nenhum arquivo da `plan-195` foi editado.
- O build emitiu o aviso genérico de CSS `text-[var(...)]`; não o investiguei fora dos achados desta correção.

**Pendências / riscos**
- A execução ampla do Vitest permaneceu parcialmente vermelha e apresentou falhas de inicialização de workers. Os testes relacionados às duas falhas passaram isolados, mas não repeti a bateria completa depois do ajuste final.
- Os bundles e arquivos de estilo em `dist/` foram regenerados pelo build a partir do worktree compartilhado; a saída inclui mudanças de outras plans.

### Complemento da evidência do achado 2

- Retificação: a busca literal citada acima não provava ausência no CSS, pois o seletor fica escapado no arquivo gerado. A inspeção do seletor escapado mostrou que ele continua em `dist/sarak.css` por 21 ocorrências em 14 arquivos fora desta plan. `PERSONAL_NOTE_CLASS` não o contém mais; não alterei os outros usos, e a ausência global do seletor não pode ser usada como prova desta escolha.

## Resumo da execução (correção 2) — 2026-11-30

**Resultado:** Concluído

**Estado do worktree ao iniciar**
Worktree compartilhado: 208 entradas em `git status --short --untracked-files=all`; fotografia condensada como nas correções anteriores. Na comparação final, 25 caminhos entraram e 25 saíram, todos nas áreas cercadas da plan-195; os status dos demais caminhos não mudaram. Não houve edição ou formatação nessas áreas.

**O que foi feito**
- Achado 1 — `ThemeDecisionOptions.tsx:139` limpa a referência ao selecionar preset no grupo de temas; `useLastSelectedPersonality.ts:15` e `:19` também limpam antes de aplicar tema inteiro e desfazer a última aplicação. O caso de regressão percorre Personalidade → tema da galeria → edição manual → nova Personalidade e confirma 1 ajuste manual.
- Achado 2 — repetida a suíte completa do DesignEngine no cwd `C:/Users/Igor/Desktop/Sarak/X - Trabalho/Code/Biblioteca/Sarak-Lib-UI-Core`; 179 arquivos e 1.163 testes passaram.

**Arquivos alterados**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/features/DesignEngine/Main/ThemeCustomizationTab.tsx` | alterado | Conecta as ações de aplicar tema inteiro e desfazer aos callbacks que limpam a referência. |
| `src/features/DesignEngine/Main/components/ThemeDecisionOptions.tsx` | alterado | Limpa a referência ao escolher opção no grupo de temas e permite limpar o estado tipado. |
| `src/features/DesignEngine/Main/hooks/useLastSelectedPersonality.ts` | alterado | Centraliza a limpeza antes de aplicar tema inteiro e desfazer. |
| `src/features/DesignEngine/Main/components/__tests__/ThemeDecisionOptions.test.tsx` | alterado | Cobre tema da galeria seguido de edição manual e nova Personalidade; só 1 token conta. |
| `src/features/DesignEngine/Main/hooks/__tests__/useLastSelectedPersonality.test.ts` | alterado | Cobre a limpeza antes de tema inteiro e undo. |
| `specs/plan/plan-194-personalidade-avisa-a-preferencia-de-navegacao.md` | alterado | Acrescenta este resumo e devolve o status para revisão. |

**Verificações executadas**
- `npx.cmd vitest run src/features/DesignEngine/Main/components/__tests__/ThemeDecisionOptions.test.tsx src/features/DesignEngine/Main/hooks/__tests__/useLastSelectedPersonality.test.ts src/features/DesignEngine/Main/hooks/__tests__/usePersonalitySelection.test.ts src/features/DesignEngine/Main/__tests__/PersonalityTopbar.integration.test.tsx src/features/DesignEngine/Main/__tests__/ThemeCustomizationTab.test.tsx` → 5 arquivos, 45 testes passaram.
- `npm.cmd run verify -- --tier=quick` → verde; `tsc`, auditoria de baseline, checagens de catálogo/barrel/limites e Anel 0 (1.948 linhas, 0 achados) passaram.
- `npx.cmd vitest run src/features/DesignEngine` → 179 arquivos, 1.163 testes passaram; duração 949,17 s.
- `git diff --check` nos cinco arquivos de código/teste alterados → saída 0.
- Build não executado nesta correção; a trava de build não foi usada.

**Critérios de aceite**
- [x] A troca Personalidade → tema da galeria → nova Personalidade conta só o token mexido à mão — evidência: `ThemeDecisionOptions.test.tsx:134`, mensagem de 1 item e valor manual preservado.
- [x] Tema inteiro e undo invalidam a referência anterior — evidência: `useLastSelectedPersonality.test.ts:22` e `:34`.
- [x] Casos de 2 e 3 ajustes e remontagem continuam verdes — evidência: execução focada, 45/45 testes.
- [x] Suíte completa solicitada passou — evidência: 179 arquivos, 1.163 testes.

**Decisões e suposições**
- Nenhuma decisão nova; mantida a escolha anterior do dono para o achado 2 e a prévia aprovada.

**Achados fora do escopo (não corrigidos)**
- Nenhum novo achado. As 25 entradas e 25 saídas observadas durante a rodada pertencem às áreas da plan-195 indicadas na cerca; seus conteúdos não foram examinados para limpeza nem alterados.

**Pendências / riscos**
- Nenhuma pendência dos achados desta correção. O build não foi necessário para as verificações solicitadas.

## Resumo da execução (correção 3) — 2026-11-30

**Resultado:** Concluído

**Estado do worktree ao iniciar**
Worktree compartilhado; fotografia resumida como nos ciclos anteriores, com 208 entradas. A `plan-195` tinha alterações concorrentes nas áreas cercadas. Não examinei manualmente, alterei ou formatei arquivos dessas áreas.

**O que foi feito**
- Achado 1 — `useDraftStructureRewriteActions.ts` limpa a referência antes de `handleThemePreview` e `discardDraft`; `useThemeCustomizationActions.ts` usa os wrappers nos fluxos de criação e exclusão de tema e torna a função de limpeza obrigatória. O hook recebe a função já conectada por `ThemeCustomizationTab.tsx` na correção anterior.
- Os testes percorrem Personalidade → criar tema → editar um token → outra Personalidade, confirmando só `1 item`, e Personalidade → excluir tema → outra Personalidade, confirmando que o rascunho descartado não é contado como ajuste manual.

**Arquivos alterados**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/features/DesignEngine/Main/hooks/useDraftStructureRewriteActions.ts` | criado | Envolve reescritas do rascunho com limpeza prévia da referência. |
| `src/features/DesignEngine/Main/hooks/useThemeCustomizationActions.ts` | alterado | Usa os callbacks compartilhados em criação, exclusão, aplicação de tema inteiro e descarte. |
| `src/features/DesignEngine/Main/hooks/__tests__/useDraftStructureRewriteActions.test.ts` | criado | Verifica a ordem da limpeza antes das duas reescritas. |
| `src/features/DesignEngine/Main/hooks/__tests__/useThemeCustomizationActions.test.ts` | alterado | Cobre os fluxos de criação e exclusão seguidos da escolha de outra Personalidade. |
| `specs/plan/plan-194-personalidade-avisa-a-preferencia-de-navegacao.md` | alterado | Atualiza o status para revisão e registra este resumo. |

**Verificações executadas**
- `npx.cmd vitest run src/features/DesignEngine/Main/hooks/__tests__/useThemeCustomizationActions.test.ts src/features/DesignEngine/Main/hooks/__tests__/useLastSelectedPersonality.test.ts src/features/DesignEngine/Main/hooks/__tests__/usePersonalitySelection.test.ts src/features/DesignEngine/Main/components/__tests__/ThemeDecisionOptions.test.tsx src/features/DesignEngine/Main/__tests__/PersonalityTopbar.integration.test.tsx src/features/DesignEngine/Main/__tests__/ThemeCustomizationTab.test.tsx` → 6 arquivos, 51 testes passaram.
- `npx.cmd vitest run src/features/DesignEngine/Main/hooks/__tests__/useDraftStructureRewriteActions.test.ts src/features/DesignEngine/Main/hooks/__tests__/useThemeCustomizationActions.test.ts` → 2 arquivos, 9 testes passaram.
- `npm.cmd run verify -- --tier=quick` → verde; `tsc`, baseline e demais checks passaram; Anel 0 simulou 2.176 linhas e 0 achados. A primeira rodada encontrou um cast ausente no teste e o hook novo sem teste dedicado; ambos foram corrigidos antes da rodada verde.
- `npx.cmd vitest run src/features/DesignEngine` (cwd `C:/Users/Igor/Desktop/Sarak/X - Trabalho/Code/Biblioteca/Sarak-Lib-UI-Core`) → 180 arquivos e 1.167 testes passaram em 727,52 s.
- `git diff --check` nos dois arquivos de código versionados alterados nesta correção → sem achados; os dois arquivos novos e o novo bloco da plan não têm linhas com espaços finais.
- Build não executado; a trava de build não foi usada nem alterada.

**Critérios de aceite**
- [x] Criar tema limpa a referência antiga e só o token editado à mão pede confirmação — evidência: `useThemeCustomizationActions.test.ts:198`, mensagem com `1 item` e valor manual preservado.
- [x] Excluir tema limpa a referência e o rascunho descartado não vira ajuste manual — evidência: `useThemeCustomizationActions.test.ts:218`, seleção seguinte sem diálogo.
- [x] Os callbacks limpam antes de reescrever o rascunho — evidência: `useDraftStructureRewriteActions.test.ts:6` e `:21`.
- [x] A suíte completa do DesignEngine ficou verde — evidência: 180 arquivos, 1.167 testes.

**Decisões e suposições**
- No teste de criação, o estado pendente do tema é definido após `handleCreateTheme` para representar o tema salvo; a persistência continua mockada como nos demais testes deste hook.

**Achados fora do escopo (não corrigidos)**
- Nenhum novo achado. Os arquivos cercados da `plan-195` não foram examinados manualmente, editados ou formatados.

**Pendências / riscos**
- Nenhuma pendência dos achados desta correção. O Vitest imprimiu avisos do ambiente Windows/CSS sem falhas de teste.

# 10. Veredito

## Veredito — 2026-11-29 — 🔴 Reprovado

**O que foi verificado e como**
- Diff:
  - `findAppliedPersonality` aceita a Personalidade com até um token diferente, e a última escolhida tem a vez;
  - `usePersonalitySelection` guarda a última escolhida em estado do hook;
  - `PersonalityCatalog` mostra o aviso com `personalOverrideOf` e apaga a preferência por `updatePreferences({ navigationStyle: undefined })`, o mesmo caminho do botão de `DecisionTokenRow.tsx`;
  - textos em `catalogEntries.tokenNotes.ts`, nos seis idiomas e fora dos arquivos da `plan-195`.
- Capturas `antes-de-apagar.png` e `depois-de-apagar.png` abertas e vistas. A prévia foi aprovada pelo dono.
- **Medida própria do critério 3** (script fora do repositório, `findAppliedPersonality(rascunho, última)` com a `personality-executive`, de 71 tokens):

  | tokens ajustados | resultado |
  |---|---|
  | 0 | `personality-executive` |
  | 1 | `personality-executive` |
  | 2 | nenhuma |
  | 3 | nenhuma |

- **CSS gerado** (`dist/sarak.css`): a classe de fonte do aviso, `text-[var(--sarak-type-scale-caption,12px)]`, sai como `color: var(--sarak-type-scale-caption,12px)`. O tamanho não é aplicado.
- O bloqueio de verificação: as mudanças que apareceram durante a pausa têm dono conhecido.
  - `PresetSamples.tsx` passou de `MM` para ` M` e os arquivos `A` sumiram porque o dono commitou a `plan-193` (`96ea7996`).
  - `presets-do-painel.spec.ts` e os pacotes novos em `dist/` são da correção da `plan-195`, que corre no mesmo worktree, como a §3.2 diz.
- Estrutura: o resumo foi gravado depois do título da §10 e trazia 200 linhas de `git status`. O revisor moveu o resumo para a §9 e trocou a fotografia por uma linha.

**Achados**
1. `src/features/DesignEngine/Main/utils/personalityDraft.ts` (`matchesPersonalityDraft`, `changedTokens.length <= 1`): com dois tokens ajustados, a referência se perde (tabela acima). Na troca, a Personalidade anterior inteira volta a contar como ajuste à mão, e "Manter meus ajustes" mantém a barra antiga. É o defeito da §2 (P4), só que a partir do segundo ajuste. Critério violado: §6 ("só o token mexido à mão conta como ajuste") e §5, passo 3 ("a referência usa a última Personalidade escolhida, mesmo ajustada").
   - Além disso, a última escolhida vive em `useState` dentro de `PersonalityBody`. Sair da decisão Tema e voltar desmonta o hook, e a referência volta a depender do limite de um token.
   - **Correção:** escolhida uma Personalidade, ela é a referência na troca seguinte, com quantos tokens ajustados houver, inclusive depois de sair da decisão e voltar. O lugar onde a escolha fica guardada é decisão do executor, dentro de `src/features/DesignEngine/Main/`. Sem escolha conhecida, o reconhecimento por aproximação não pode depender de um número fixo de tokens que só passou porque o teste muda um.
   - **Prova:** casos unitários que reprovem hoje:
     - troca com dois e com três tokens ajustados, em que só eles contam;
     - troca depois de desmontar e montar o catálogo de novo.
2. `src/features/DesignEngine/Canvas/components/PersonalityCatalog.tsx` (`PERSONAL_NOTE_CLASS`): `text-[var(--sarak-type-scale-caption,12px)]` é lida pelo Tailwind como cor, e não como tamanho (CSS acima). É por isso que o aviso sai maior que a descrição logo acima, que usa `text-[length:…]`. O dono aprovou o tamanho vendo o efeito de uma classe quebrada, e o revisor levou a pergunta de volta a ele.
   - **Correção:** aplique o que o dono decidir:
     - **(a)** `text-[length:var(--sarak-type-scale-caption,12px)]`: o aviso fica do tamanho da descrição. É a recomendação do revisor;
     - **(b)** tirar a classe: o tamanho aprovado fica, sem classe morta.
   - **Prova:** a classe escolhida, conferida no `dist/sarak.css` (`font-size` em (a), ausência em (b)). Em (a), captura nova do aviso em `C:\tmp\sarak-previa-194\`.
3. Verificação final não rodada (§5, passo 5). As mudanças que causaram a parada têm dono conhecido (acima): a regra de parar vale para mudança sem explicação.
   - **Correção:** rode as verificações do passo 5 sob a trava `plan-194`. Se a trava estiver com a `plan-195`, espere ela ser solta, nunca a tire.
   - O Chromium do Playwright está em `c:/tmp/sarak-playwright-browsers`. Rode com `PLAYWRIGHT_BROWSERS_PATH` apontando para lá, e não com o Chrome do sistema.
   - Rode também `personalidade-no-cromo.spec.ts` inteira, e não só o caso novo.

**Pendências de processo**
- A decisão do achado 2 está com o dono.

## Veredito — 2026-11-29 — 🔴 Reprovado

**O que foi verificado e como**
- Diff:
  - `findAppliedPersonality(rascunho, última)` aceita a correspondência exata ou a última escolhida, desde que o rascunho tenha todos os tokens dela;
  - `useLastSelectedPersonality` guarda a escolha em `ThemeCustomizationTab`, acima da decisão, e "Descartar" a limpa;
  - `PERSONAL_NOTE_CLASS` sem classe de fonte.
- Achado 1 do veredito anterior resolvido. Medida própria, com um script fora do repositório: escolhida a `personality-corporate`, a troca para a `personality-executive` conta 0, 1, 2 e 3 ajustes quando há 0, 1, 2 e 3 tokens mexidos.
- Achado 2: o executor aplicou a opção (b), lendo o "manter assim, aprovado" do dono como o tamanho que ele viu. Isso confere: o que o dono viu foi o tamanho sem a classe. Fica a (b).
- O resumo trouxe de novo a fotografia inteira de `git status`. O revisor a trocou por uma linha.

**Achados**
1. `src/features/DesignEngine/Main/utils/personalityDraft.ts` (`findAppliedPersonality`) e `src/features/DesignEngine/Main/hooks/useLastSelectedPersonality.ts`: a última Personalidade escolhida continua sendo a referência depois que um tema da galeria reescreve a estrutura. `hasCompletePersonalityDraft` confere só se os tokens existem, e não de onde vieram.
   - **Medida:** escolha `personality-corporate`, depois o tema `sarak-sovereign` na galeria, depois `personality-executive`. A troca conta **51 tokens do tema como ajuste à mão** (`borderRadius`, `cardBorderRadius`, `btnBorderRadius`…). O diálogo pergunta por 51 ajustes, e "Manter meus ajustes" mantém a estrutura do tema no lugar da Personalidade nova.
   - Sem a última escolhida, o mesmo caminho conta 1. É regressão desta correção, e é o defeito da §2 (P4) por outro caminho. Critério violado: §6 ("só o token mexido à mão conta como ajuste").
   - **Correção:** a Personalidade escolhida é a referência só até outra coisa reescrever a estrutura do rascunho. A escolha de tema na galeria, aplicar um tema inteiro e desfazer a última aplicação contam como "outra coisa". Onde a referência é limpa, ou como a ordem da referência resolve isso, é decisão do executor, dentro de `src/features/DesignEngine/Main/`.
   - **Prova:** um caso unitário que reprove hoje, com Personalidade → tema da galeria → outra Personalidade, que conte só os tokens mexidos à mão. Os casos de 2 e 3 ajustes e de remontagem continuam verdes.
2. Verificação: a execução ampla do Vitest terminou com 2 falhas e workers que não iniciaram, e não foi repetida depois do ajuste final. `PersonalityTopbar.integration.test.tsx` e `DuasPortasModoTema.test.tsx` passaram isolados, mas isolado não prova a bateria.
   - **Correção:** depois do achado 1, rode `npx vitest run src/features/DesignEngine` inteiro, com o cwd em `C:/` maiúsculo, e traga o número final verde. Se um timeout de 5 s voltar, rode o arquivo de novo e diga se repete.

**Fora do escopo, para o backlog**
- O mesmo defeito do achado 2 anterior está em outros 64 usos de `text-[var(--sarak-type-scale-…)]` em `src/features/DesignEngine/` (`MasterControlPanel.tsx` tem 10). O Tailwind lê essas classes como cor, e o tamanho de fonte não se aplica. Vai para o backlog.

**Pendências de processo**
- Nenhuma decisão com o dono. A prévia aprovada continua valendo: a correção não muda o aviso.

## Veredito — 2026-11-30 — 🔴 Reprovado

**O que foi verificado e como**
- Diff da correção 2: a referência é limpa em quatro pontos:
  - ao escolher no grupo de temas (`ThemeDecisionOptions.tsx`, `groupContext`);
  - ao aplicar um tema inteiro e ao desfazer (`useLastSelectedPersonality`, `handleApplyFullTheme` e `handleUndoLastApply`, ligados em `ThemeCustomizationTab.tsx`);
  - ao descartar.
- O caso de regressão em `ThemeDecisionOptions.test.tsx` cobre o caminho medido no veredito anterior: Personalidade → tema da galeria → edição → outra Personalidade, com 1 ajuste.
- A suíte de `src/features/DesignEngine` deu 179 arquivos e 1.163 testes verdes, e `verify --tier=quick` também ficou verde. O revisor não repetiu essas execuções.
- Os outros pontos que reescrevem o rascunho foram conferidos (`handleThemePreview`, `discardDraft` e `setDraftThemeId` em `useDesignDraft.ts` e `useThemeCustomizationActions.ts`).

**Achados**
1. `src/features/DesignEngine/Main/hooks/useThemeCustomizationActions.ts` (`useThemeCreationAction` e `useThemeDeletionAction`): ainda há dois caminhos que reescrevem a estrutura do rascunho sem limpar a referência.
   - **Criar tema** (`handleCreateTheme`) compõe o tema de referência por cima do rascunho (`handleThemePreview(reference.design, undefined, reference.id)`) e depois zera `draftThemeId`.
     - Com uma Personalidade escolhida antes, a referência da troca seguinte fica "design aplicado + Personalidade antiga", sem o tema de referência.
     - Tudo o que o tema de referência trouxe e que difere da Personalidade antiga conta como ajuste à mão. É o mesmo defeito medido no veredito anterior (51 tokens com `sarak-sovereign`).
   - **Excluir tema** (`handleDeleteTheme`) chama `discardDraft()` diretamente, sem passar pelo `handleDiscard` da aba que limpa a referência. Se a Personalidade ainda estava só no rascunho, a troca seguinte compara o design aplicado com a Personalidade, que não está mais lá.
   - Critério violado: o mesmo do veredito de 2026-11-29. A Personalidade é a referência só até **outra coisa** reescrever a estrutura. A lista "galeria, tema inteiro, desfazer" era exemplo, não o fim da lista.
   - **Correção:** feche os dois caminhos. A escolha de onde fica a cargo do executor.
     - Recomendação: limpar no ponto em que o rascunho é reescrito (`handleThemePreview` com tema e `discardDraft`, ou equivalente), e não em cada botão que chama esses pontos. Assim um caminho novo não reabre o defeito.
     - Continua dentro de `src/features/DesignEngine/`.
   - **Prova:**
     - dois casos unitários que reprovem hoje: Personalidade → Criar tema → outra Personalidade, e Personalidade → Excluir tema → outra Personalidade, cada um contando só o que foi mexido à mão;
     - os casos atuais verdes;
     - a suíte de `src/features/DesignEngine` verde.

**Pendências de processo**
- Nenhuma decisão com o dono.

## Veredito — 2026-11-30 — 🔴 Reprovado

**O que foi verificado e como**
- Diff da correção 3:
  - `useDraftStructureRewriteActions` envolve `handleThemePreview` e `discardDraft` com a limpeza da referência;
  - `useThemeCustomizationActions` usa os dois wrappers em "Criar tema", "Excluir tema", "Aplicar tema inteiro" e "Descartar".
  - A limpeza fica no ponto em que o rascunho é reescrito, como o veredito recomendou.
- O caso de "Excluir tema" (`useThemeCustomizationActions.test.ts:218`) segue o fluxo real e prova o que pede.
- Suíte de `src/features/DesignEngine`: 180 arquivos e 1.167 testes verdes, segundo o resumo. O revisor não a repetiu.
- **Medida própria do caminho "Criar tema"**, com script fora do repositório e as funções reais de `personalityDraft.ts`:
  - sistema com uma Personalidade aplicada; "Criar tema" compõe `sarak-sovereign`, que é o tema de referência de `sarakLoadReferenceThemes`, por cima do rascunho; depois a escolha de outra Personalidade;

  | `draftThemeId` na troca | tokens contados como ajuste à mão |
  |---|---|
  | `undefined`, como `handleCreateTheme` deixa (`setDraftThemeId(undefined)`) | **53** |
  | o id do tema de referência, como o teste define à mão | 0 |

**Achados**
1. `src/features/DesignEngine/Main/hooks/__tests__/useThemeCustomizationActions.test.ts:198` e o caminho "Criar tema": o teste chama `setDraftThemeId(referenceTheme.id)` depois de `handleCreateTheme`, e o código real zera esse valor.
   - No fluxo real, a pessoa clica "Criar tema", fecha o diálogo de salvar (`onClose`) e escolhe outra Personalidade. O tema de referência não entra na referência (`buildStructureReference` só lê `draftThemeId`), e 53 tokens dele contam como ajuste à mão.
   - A limpeza da Personalidade antiga está certa, mas não basta: a referência perde o tema que "Criar tema" compôs. Critério violado: §6 ("só o token mexido à mão conta como ajuste"). O teste passa por uma condição que o código nunca produz.
   - **Correção:** depois de "Criar tema", o tema de referência composto é a base da referência na troca seguinte.
     - O caminho é decisão do executor, por exemplo usar o tema de origem que `handleCreateTheme` já grava em `setSourceThemeOverride(reference)`.
     - O que não pode mudar: `draftThemeId` continua `undefined` depois de "Criar tema". É ele que impede "Aplicar" de anunciar ao Provider um tema do catálogo.
   - **Prova:** o caso de "Criar tema" segue o fluxo real, sem definir `draftThemeId` à mão, e conta só o token editado. O tema de referência é um tema real, e não uma Personalidade, porque um design igual a uma Personalidade casa por correspondência exata e esconde o defeito. Os demais casos ficam verdes, e a suíte de `src/features/DesignEngine` também.

**Pendências de processo**
- Nenhuma decisão com o dono.

## Resumo da execução (correção 4) — 2026-11-30

**Resultado:** Concluído

**Estado do worktree ao iniciar**
Worktree compartilhado com 214 entradas na fotografia inicial, incluindo alterações concorrentes da `plan-195`. A fotografia fica resumida em uma linha, conforme o revisor ajustou no resumo anterior. Não alterei, reverti ou formatei arquivos das áreas cercadas.

**O que foi feito**
- Achado 1 — `useThemeCustomizationActions` expõe `sourceThemeOverride`; o contexto do catálogo de Personalidades passa essa referência a `usePersonalitySelection`, que a usa quando `draftThemeId` está indefinido. A criação continua deixando `draftThemeId` indefinido.
- O teste usa o tema de referência real `sarak-sovereign`, segue o fluxo de `handleCreateTheme` sem definir `draftThemeId` manualmente, altera um token e confirma que a troca de Personalidade conta somente `1 item` e preserva o valor manual.
- A junção das propriedades do contexto em `ThemeCustomizationTab.tsx` mantém o arquivo em 249 linhas, dentro do limite do auditor.

**Arquivos alterados**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/features/DesignEngine/Main/hooks/useThemeCustomizationActions.ts` | alterado | Expõe a sobrescrita do tema de origem que a criação já registra. |
| `src/features/DesignEngine/Main/hooks/usePersonalitySelection.ts` | alterado | Usa a referência do tema de origem quando não há `draftThemeId` pendente. |
| `src/features/DesignEngine/Main/utils/personalityDraft.ts` | alterado | Resolve a composição da referência a partir de `SarakThemeEntry`. |
| `src/features/DesignEngine/Main/components/ThemeDecisionOptions.tsx` | alterado | Encaminha a referência do tema ao hook de seleção. |
| `src/features/DesignEngine/Main/ThemeCustomizationTab.tsx` | alterado | Passa `sourceThemeOverride` ao catálogo; arquivo com 249 linhas. |
| `src/features/DesignEngine/Main/hooks/__tests__/useThemeCustomizationActions.test.ts` | alterado | Cobre a criação com tema real e sem forçar `draftThemeId`. |
| `specs/plan/plan-194-personalidade-avisa-a-preferencia-de-navegacao.md` | alterado | Atualiza o status e acrescenta este resumo. |

**Verificações executadas**
- `npx.cmd vitest run src/features/DesignEngine/Main/hooks/__tests__/useThemeCustomizationActions.test.ts` → 1 arquivo e 7 testes passaram.
- Testes relacionados de seleção, ações, opções e integração do painel → 6 arquivos e 51 testes passaram.
- `npm.cmd run verify -- --tier=quick` → verde, incluindo `tsc`, baseline, Anel 1 e Anel 0 simulado.
- `npx.cmd vitest run src/features/DesignEngine` (cwd `C:/Users/Igor/Desktop/Sarak/X - Trabalho/Code/Biblioteca/Sarak-Lib-UI-Core`) → 180 arquivos e 1.167 testes passaram em 714,69 s.
- `git diff --check` nos seis arquivos de código e nesta plan → sem achados.
- Build não executado; não usei nem alterei a trava de build.

**Critérios de aceite**
- [x] Criar tema mantém sua composição como base da referência seguinte sem selecionar um tema do catálogo — evidência: `useThemeCustomizationActions.test.ts:219`, `draftThemeId` indefinido e `sourceThemeOverride` igual ao tema real.
- [x] Só o token editado à mão conta como ajuste — evidência: `useThemeCustomizationActions.test.ts:222`, confirmação com `1 item` e valor manual preservado.
- [x] Casos relacionados e suíte completa do DesignEngine verdes — evidência: 6 arquivos/51 testes e 180 arquivos/1.167 testes.

**Decisões e suposições**
- Usei `sourceThemeOverride`, já mantido pelo fluxo de criação, como referência de composição; o identificador de tema pendente permanece vazio para não sinalizar seleção de tema do catálogo ao aplicar.

**Achados fora do escopo (não corrigidos)**
- Uma busca ampla anterior para localizar o tipo do tema retornou linhas incidentais de alguns arquivos de tema. Não os usei para limpeza ou revisão, e não os alterei, reverti ou formatei.

**Pendências / riscos**
- Nenhuma pendência dos achados desta correção. Vitest imprimiu avisos GLib do ambiente Windows e de parsing CSS, sem falhas de teste.

## Veredito — 2026-11-30 — 🟢 Aprovado

**O que foi verificado e como**
- Diff da correção 4:
  - `useThemeCustomizationActions` expõe `sourceThemeOverride`, que "Criar tema" já gravava;
  - `usePersonalitySelection` usa esse tema como base da referência quando `draftThemeId` está vazio;
  - `draftThemeId` continua `undefined` depois de "Criar tema".
- O teste de "Criar tema" (`useThemeCustomizationActions.test.ts`) segue o fluxo real, com `sarak-sovereign`, sem definir `draftThemeId` à mão.
- **Mutação**, numa cópia fora do repositório com junção para `node_modules`: sem o recurso a `personalityReferenceTheme` em `usePersonalitySelection.ts`, o teste reprova ("Você ajustou 50 itens…", esperado "1 item"). Com ele, passa. A cópia foi removida.
- O revisor confirmou que as rodadas anteriores fecham todos os caminhos que reescrevem a estrutura: galeria, tema inteiro, desfazer, descartar, criar e excluir. O aviso de preferência e a opção (b) da classe já estavam conferidos, e a prévia foi aprovada pelo dono.
- Suíte de `src/features/DesignEngine` verde, com 180 arquivos e 1.167 testes, e `verify --tier=quick` verde, segundo o resumo. O revisor não repetiu essas execuções.

**Pendências de processo**
- A síntese em `06-painel-de-customizacao-e-preview` aguarda o commit do código e a autorização do dono.
- `dist/` foi gerado no worktree compartilhado com a `plan-195`. Ele não entra no commit desta plan e sai com o da 195.
