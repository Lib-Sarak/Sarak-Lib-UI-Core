---
tipo: "plan"
titulo: "Menus do cromo fecham ao clicar fora"
objetivo: "Fazer o ⚙ de preferências, o seletor de idioma e as notificações fecharem com clique fora e com Esc, como os outros menus da lib"
dominio: "Cromo"
status: "🟢 Aprovada"
prioridade: "Alta"
tags: ["plan", "cromo", "acessibilidade", "overlay"]
relacionados: ["[[05-cromo-e-slots]]", "[[10-seguranca-e-acessibilidade]]"]
depende_de: ""
retida_por: ""
destino_sintese: "05-cromo-e-slots"
---

# 1. Objetivo

- Um menu aberto do cromo fecha com um clique fora dele e com Esc. Clicar de novo no gatilho também fecha.
- Clicar dentro do menu, inclusive numa linha que abre outra escolha, não o fecha.

# 2. Contexto

Relato do dono (2026-11-28): o ⚙ de preferências só fecha clicando de novo no mesmo botão.

| Menu | Clique fora | Esc | Onde |
|---|---|---|---|
| ⚙ de preferências (lateral e topo) | não | sim | `src/components/atomic/Navigation/ShellPreferencesMenu.tsx`: estado local, portal `fixed`, Esc pelo `useFocusTrap`, nenhum ouvinte de `pointerdown` |
| Seletor de idioma | não | sim | `src/components/atomic/Navigation/SarakShellLanguageSelector.tsx`, alternância no gatilho |
| Notificações | não | não | `src/components/Layout/chrome/ChromeNotificationsWidget.tsx`, fecha só por alternância ou ao escolher um item |
| "Mais" e grupos da navegação | sim | sim | `internal/ShellNavFlyout.tsx` |
| `SarakPopover` | sim | sim | `src/components/atomic/UX/SarakPopover.tsx`: `pointerdown`, ignora gatilho e painel, respeita a pilha de camadas (`layer.isTop`) |

Não existe hook compartilhado de clique fora: cada componente tem a própria cópia.

# 3. Escopo

## 3.1 Dentro
- Um hook compartilhado de dispensa, a partir da lógica do `SarakPopover`:
  - `pointerdown` fora do gatilho e do painel (inclusive painel em portal);
  - respeita a pilha de camadas: uma confirmação aberta por cima não fecha o menu de baixo;
  - Esc, onde o componente ainda não tem.
- O hook ligado em `ShellPreferencesMenu.tsx`, `SarakShellLanguageSelector.tsx` e `ChromeNotificationsWidget.tsx`, com os testes deles.
- Uma spec de navegador nova que abre cada um dos três menus no cromo de fábrica e clica fora.

## 3.2 Fora
- As outras cópias de clique fora (`ShellNavFlyout`, `SarakContextMenu`, `SarakTabsMenu`, `SarakTooltip`, a busca e os menus do painel): já funcionam, ficam como estão.
- O desenho e as linhas dos menus.
- Prazo próprio em teste passa por `prazoDeTeste` (`src/shared/testing/prazoDeTeste.ts`), nunca literal.

# 4. Referências obrigatórias

| Tipo | Referência | Por quê |
|---|---|---|
| Contexto | `specs/00-contexto.md` | sempre |
| Spec fixa | `specs/specs/05-cromo-e-slots.md` (o ⚙, o seletor de idioma, a tabela de testes) | o contrato dos três menus |
| Spec fixa | `specs/specs/10-seguranca-e-acessibilidade.md` §2.4 a) | foco preso, Esc e pilha de camadas |
| Código | `src/components/atomic/UX/SarakPopover.tsx` | a referência de clique fora |
| Skill | `padrao-escrita` + `padrao-typescript` · `test-unitario` · `test-e2e` | sempre |

# 5. Instruções de execução

1. **Falha antes:** escreva primeiro os casos de clique fora dos três menus (unitário e navegador) e mostre que reprovam no código atual. Cole a saída.
2. **Hook compartilhado:** extraia a lógica do `SarakPopover` para um hook e ligue-o nos três menus. Se a troca no `SarakPopover` for trivial e coberta pelo teste dele, ele pode usar o mesmo hook; se não for, ele fica como está.
3. **Casos que o teste cobra, nos três menus:**
   - clique fora fecha;
   - clique no gatilho com o menu aberto fecha, e não fecha e reabre;
   - clique dentro do painel não fecha;
   - Esc fecha e o foco volta ao gatilho;
   - com uma confirmação (`overlay.confirm`) aberta por cima, o clique nela não fecha o menu de baixo.
4. **Navegador:** a spec nova abre o ⚙ (na lateral e no topo), o idioma e as notificações num tema de cada orientação, clica num ponto vazio do conteúdo e confere que o menu saiu.
5. **Verificação do executor:**
   - `npx vitest run src/components/atomic/Navigation src/components/atomic/UX src/components/Layout`;
   - `npm run verify -- --tier=quick`;
   - `npm run build` e a spec nova.
6. **Trava de build:** pegue `C:\tmp\sarak-build.lock` com `node -e "require('fs').writeFileSync('C:/tmp/sarak-build.lock','plan-192',{flag:'wx'})"`, e solte só depois de conferir que o conteúdo é `plan-192`. Nunca rode o build com a trava de outra plan.

# 6. Critérios de aceite

- [ ] Os casos novos reprovavam antes e passam depois, nos três menus.
- [ ] Esc fecha as notificações, e o foco volta ao gatilho.
- [ ] A confirmação por cima não fecha o menu de baixo.
- [ ] `git diff --stat` mostra só caminhos da §3.1.

# 7. Como verificar (uso do revisor)

**Gate:** nenhum.

O revisor não repete os comandos do executor. Ele confere:
- o diff;
- **mutação, em cópia:** sem o hook no ⚙, a spec de navegador reprova no clique fora.

# 8. Destino da síntese

**Destino:** `05-cromo-e-slots`. Texto para transporte:

> Os menus do cromo (⚙, idioma e notificações) fecham com clique fora, com Esc e com um novo clique no gatilho. O clique dentro do
> menu, ou numa confirmação aberta por cima, não os fecha.

---

# 9. Resumo da execução

## Resumo da execução — 2026-11-28

**Resultado:** Concluído com pendências (a spec de navegador não foi rodada contra o código antigo; ver Pendências)

**Estado do worktree ao iniciar**
```
 M dist/... (artefatos de build, vários)
 M specs/00-indice.md
A  specs/plan/plan-192..196-*.md
 M src/buildInfo.ts
 M src/core/Provider/buildInfo.ts
?? dist/... (chunks novos)
```

**O que foi feito**
- `src/components/atomic/Modals/hooks/useDismissOutside.ts` (novo): `pointerdown` fora de gatilho e painel (refs, inclusive portal) e Esc opcional com devolução do foco. A camada aberta depois do menu o cobre: compara `getOverlayDepth()` de agora com o de quando o menu abriu, então o clique ou o Esc numa confirmação por cima não o fecham. O menu não entra na pilha, para não travar a rolagem da página.
- `useOverlayLayer.ts`: exporta `getOverlayDepth()`.
- `ShellPreferencesMenu.tsx`: liga o hook com `[anchorRef, containerRef]`; sem Esc pelo hook, porque o `useFocusTrap` já o trata.
- `SarakShellLanguageSelector.tsx`: troca o `useEffect` próprio de Esc pelo hook (clique fora e Esc, foco no primeiro botão do seletor).
- `ChromeNotificationsWidget.tsx`: raiz com ref e o hook (clique fora e Esc, foco no gatilho).
- Testes: `useDismissOutside.test.tsx` (novo) e blocos de dispensa nos três testes dos menus (clique fora, gatilho, dentro, Esc, confirmação por cima).
- `browser-tests/menus-do-cromo-fecham-ao-clicar-fora.spec.ts` (novo): 3 menus × 2 temas × lateral/topo clicando fora, mais Esc com foco no ⚙ e nas notificações.

**Arquivos alterados**
| Arquivo | Natureza | O que mudou |
|---|---|---|
| `src/components/atomic/Modals/hooks/useDismissOutside.ts` | criado | hook de dispensa |
| `src/components/atomic/Modals/hooks/useOverlayLayer.ts` | alterado | `getOverlayDepth()` |
| `src/components/atomic/Modals/hooks/__tests__/useDismissOutside.test.tsx` | criado | 3 testes do hook |
| `src/components/atomic/Navigation/ShellPreferencesMenu.tsx` | alterado | usa o hook |
| `src/components/atomic/Navigation/SarakShellLanguageSelector.tsx` | alterado | usa o hook no lugar do Esc próprio |
| `src/components/Layout/chrome/ChromeNotificationsWidget.tsx` | alterado | usa o hook |
| `.../__tests__/ShellPreferencesMenu.test.tsx`, `SarakShellLanguageSelector.test.tsx`, `ChromeNotificationsWidget.test.tsx` | alterados | casos de dispensa |
| `browser-tests/menus-do-cromo-fecham-ao-clicar-fora.spec.ts` | criado | 14 casos de navegador |

**Verificações executadas**
- Antes da implementação, os 3 testes unitários: 6 reprovaram (clique fora nos três menus, Esc nas notificações, gatilho e Esc no idioma). Os de idioma reprovavam também por esperar a animação de saída; ajustados com `waitFor`.
- `npx vitest run src/components/atomic/Navigation src/components/atomic/UX src/components/Layout src/components/atomic/Modals` → 98 arquivos, 878 testes passando. (Pedi também `src/components/atomic/Navigation src/components/atomic/UX src/components/Layout` da §5; a pasta Modals foi acrescida por conter o hook.)
- `npm run verify -- --tier=quick` → verde (inclui Anel 0: 639 linhas, 0 achado).
- `npm run build` com a trava `plan-192` (solta depois de conferir o conteúdo) → exit 0.
- `npx playwright test --config=browser-tests/playwright.config.ts menus-do-cromo-fecham` → 14 passaram.

**Critérios de aceite**
- [x] Casos novos reprovavam antes e passam depois, nos três menus — evidência: 6 reprovações antes (unitário), 878 verdes depois. O caso de navegador não foi rodado antes.
- [x] Esc fecha as notificações e o foco volta ao gatilho — `ChromeNotificationsWidget.test.tsx` e spec de navegador.
- [x] Confirmação por cima não fecha o menu de baixo — um teste em cada menu e no hook.
- [ ] `git diff --stat` só com caminhos da §3.1 — o worktree tem alterações de outra tarefa (ver Achados); os meus caminhos são só os da tabela acima.

**Decisões e suposições**
- O hook mora em `Modals/hooks/`, ao lado de `useFocusTrap` e `useOverlayLayer`.
- O `SarakPopover` fica como está: a troca não é trivial (ele usa `layer.isTop` do próprio registro na pilha), e a §5.2 permite.
- A "confirmação por cima" nos testes é um componente que chama `useOverlayLayer(true)`, a mesma pilha de modal e `overlay.confirm`, e não o `overlay.confirm` em si.
- O ⚙ não usa o Esc do hook: o `useFocusTrap` já fecha e devolve o foco.
- Spec de navegador reusa o harness `fixtures/barra-lateral-anatomia-entry.tsx`; o idioma não tem caso de Esc ali (já coberto no unitário).

**Achados fora do escopo (não corrigidos)**
- Durante a execução apareceram, sem terem estado na fotografia e sem serem meus: `SarakOverlayProvider.tsx`, `SarakOverlayProvider.test.tsx`, `useModalLayoutStyles.ts`, `browser-tests/cartoes-do-painel.spec.ts`, `rodape-do-modal.spec.ts` e as duas fixtures (provavelmente da plan-193 em paralelo). Não toquei.

**Pendências / riscos**
- A spec de navegador não foi rodada contra o código anterior (o controle em cópia do `HEAD` não foi feito); o revisor tem a mutação em cópia na §7 da plan.
- No seletor de idioma, o Esc agora vale com o foco em qualquer lugar da página enquanto a lista está aberta, como já era; o foco volta ao primeiro botão do seletor.

# 10. Veredito

## Veredito — 2026-11-28 — 🔴 Reprovado

**O que foi verificado e como**
- Diff lido inteiro:
  - `useDismissOutside.ts` (novo), com `pointerdown` fora dos refs, Esc opcional e camada por cima pela profundidade da pilha;
  - `getOverlayDepth()` em `useOverlayLayer.ts`;
  - o hook ligado no ⚙, no idioma e nas notificações;
  - os testes e a spec de navegador nova.
- O hook em `Modals/hooks/`, ao lado de `useFocusTrap` e `useOverlayLayer`, é aceito: a §3.1 não fixava o caminho.
- Mutações em cópia fora do repositório:
  - sem o hook no ⚙ → a spec de navegador reprova nos 4 casos dele (os dois temas, lateral e topo);
  - camada por cima desligada (`isCovered` sempre falso) → reprovam o caso de confirmação do hook, o do ⚙ e o das notificações; **o do idioma passa** (achado 1).

**Achados**
1. `src/components/atomic/Navigation/__tests__/SarakShellLanguageSelector.test.tsx:252` e `:265` — os casos "o clique dentro da lista não a fecha" e "com uma confirmação aberta por cima, o clique nela não fecha a lista de baixo" conferem logo depois do `pointerDown`, sem esperar.
   - A lista do idioma tem animação de saída: o próprio resumo conta que os casos de fechar precisaram de `waitFor`. Fechando ou não, "English" continua no DOM nesse instante, e o teste passa nos dois casos.
   - Medido: com a camada por cima desligada no hook, o caso de confirmação do idioma passou e os do ⚙, das notificações e do hook reprovaram.
   - Critério violado: §5.3 ("nos três menus") e §6 ("a confirmação por cima não fecha o menu de baixo").
   - **Correção:** os dois casos confirmam que a lista continua aberta depois do tempo em que a animação de saída teria terminado (por exemplo, esperando a saída como os casos de fechar e conferindo que ela não aconteceu).
   - **Prova:** a mutação "camada por cima desligada" reprova o caso de confirmação do idioma, e a mutação "sem o ref do seletor em `insideRefs`" reprova o caso de clique dentro.

## Resumo da execução (correção 1) — 2026-11-28

**Achado 1 — corrigido.** Em `SarakShellLanguageSelector.test.tsx`, os casos "o clique dentro da lista não a fecha" e "com uma confirmação aberta por cima, o clique nela não fecha a lista de baixo" agora conferem `aria-expanded="true"` no gatilho depois do `pointerDown`, além da lista no DOM. O atributo segue o estado na hora, sem depender da animação de saída (a lista ainda estaria no DOM durante ela, o que fazia o teste passar nos dois casos).

**Prova** (cópia do `HEAD` fora do repositório, com os arquivos alterados copiados por cima e `node_modules` por junção; junção removida antes de apagar a cópia):
- Mutação "camada por cima desligada" (`isCovered` sempre falso) → `SarakShellLanguageSelector.test.tsx`: 1 reprovou, "com uma confirmação aberta por cima, o clique nela não fecha a lista de baixo".
- Mutação "sem o ref do seletor em `insideRefs`" → 2 reprovaram: "o clique dentro da lista não a fecha" e "o clique no gatilho com a lista aberta fecha, e não fecha e reabre".
- Sem mutação, no worktree: `npx vitest run src/components/atomic/Navigation/__tests__/SarakShellLanguageSelector.test.tsx` → 21 passaram.
- `node_modules` do repositório existe depois da limpeza (`Test-Path` True); `git status --short` antes e depois da cópia: idêntico.

**Arquivo alterado:** só `src/components/atomic/Navigation/__tests__/SarakShellLanguageSelector.test.tsx`.

## Veredito — 2026-11-28 — 🟢 Aprovado

**O que foi verificado e como**
- Diff da correção 1: só `SarakShellLanguageSelector.test.tsx`. Os casos de clique dentro e de confirmação por cima conferem `aria-expanded="true"` no gatilho, que segue o estado na hora, sem depender da animação de saída.
- Mutação em cópia fora do repositório: com a camada por cima desligada no hook (`isCovered` sempre falso), o caso "com uma confirmação aberta por cima, o clique nela não fecha a lista de baixo" reprova (1 de 21).
- As mutações da rodada anterior seguem valendo:
  - sem o hook no ⚙, a spec de navegador reprova nos 4 casos dele;
  - com a camada por cima desligada, reprovam o ⚙, as notificações e o hook.
- `npx tsc --noEmit`: 0 erros. `check-audit-baseline`: igual ao baseline. `check-trail-citation`: verde.
