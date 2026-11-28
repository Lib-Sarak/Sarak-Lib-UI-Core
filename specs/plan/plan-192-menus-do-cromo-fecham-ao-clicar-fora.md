---
tipo: "plan"
titulo: "Menus do cromo fecham ao clicar fora"
objetivo: "Fazer o ⚙ de preferências, o seletor de idioma e as notificações fecharem com clique fora e com Esc, como os outros menus da lib"
dominio: "Cromo"
status: "🟡 Em execução"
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

# 10. Veredito
