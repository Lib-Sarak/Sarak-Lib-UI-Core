---
tipo: "plan"
titulo: "Barra de rolagem na decisão Barras, com o trilho e a cor do tema"
objetivo: "Levar a barra de rolagem para a decisão Barras, fazer o trilho seguir o tema nos dois modos e oferecer a cor do polegar em três tons (neutra, da marca, discreta), com a neutra como padrão"
dominio: "Painel / Design Engine"
status: "🔴 A executar"
prioridade: "Média"
tags: ["plan", "painel", "rolagem", "tokens", "presets"]
relacionados: ["[[06-painel-de-customizacao-e-preview]]", "[[09-temas-e-presets]]", "[[00-regras-e-invariantes]]"]
depende_de: "plan-193"
retida_por: ""
destino_sintese: "06-painel-de-customizacao-e-preview"
---

# 1. Objetivo

- A barra de rolagem aparece na decisão **Barras** do painel, não em Componentes.
- O trilho segue o tema: aparece no claro e no escuro.
- A cor do polegar é uma escolha de tom (Neutra, Da marca, Discreta), como o tom das barras. O padrão é Neutra, e nenhuma tela muda sem escolha.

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

# 3. Escopo

## 3.1 Dentro
- **Barras:** o grupo `scroll` passa de `components` para `bars` (registro, `design-decisions.json` e `groupScreens`), com a prévia que mostra a rolagem.
- **Trilho:** deriva da cor de texto ou da superfície do tema (`color-mix`), nos dois modos, em `_theme.css` e no `ComponentsMock.tsx`.
- **Token de tom:** um token novo de escolha (por exemplo, `scrollThumbTone`: `neutral` · `primary` · `text`), resolvido em CSS para a variável de cor do tema. Ele não é uma cor solta, como `sidebarTone`.
  - Padrão `neutral`, que dá o mesmo resultado de hoje.
  - Paridade nas três fontes do dicionário (skill `ui-novo-componente`), catálogo e contrato de variável.
  - Se a trava de completude de tema pedir, os 25 temas o declaram, todos com `neutral`.
- **Presets:** o grupo novo "Cor da rolagem" em Barras, com os três tons, os textos nos seis idiomas e a amostra.
- `scrollbar-color` na regra global, para o Firefox, ligado aos mesmos tokens.
- O comentário de `feedbackPresets.ts` passa a dizer de onde vem a cor.
- Os testes e as specs de navegador que fixam o grupo em Componentes (por exemplo, `browser-tests/previa-mostra-a-opcao.spec.ts`, chave `components/scroll/Fina`).

## 3.2 Fora
- As classes de rolagem com valor próprio do R5 (lateral, horizontal, painel e prévia). Se a medida do passo 1 mostrar que alguma delas desenha a rolagem que o usuário vê no conteúdo, relate antes de mexer.
- A geometria e as opacidades dos quatro presets de hoje.
- **A `plan-194` pode correr em paralelo.** Fique fora de `PersonalityCatalog.tsx`, de `Main/utils/personalityDraft.ts` e de `Main/hooks/usePersonalitySelection.ts`.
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
7. **Trava de build:** pegue `C:\tmp\sarak-build.lock` com `node -e "require('fs').writeFileSync('C:/tmp/sarak-build.lock','plan-195',{flag:'wx'})"`, e solte só depois de conferir que o conteúdo é `plan-195`. Nunca rode o build com a trava de outra plan.

# 6. Critérios de aceite

- [ ] O grupo de rolagem e o grupo "Cor da rolagem" estão em Barras, e Componentes não tem mais rolagem.
- [ ] O trilho aparece no claro e no escuro.
- [ ] Os três tons mudam o polegar; o padrão não muda nada.
- [ ] Paridade do token novo nas três fontes, e o contrato de variável verde.
- [ ] A prévia foi aprovada pelo dono.
- [ ] `git diff --stat` mostra só caminhos da §3.1.

# 7. Como verificar (uso do revisor)

**Gate:** nenhum.

O revisor não repete os comandos do executor. Ele confere:
- o diff;
- as capturas da prévia, abertas e vistas;
- **mutação, em cópia:** o trilho de volta ao branco fixo → a prova de contraste no claro reprova; o tom `primary` resolvendo para o neutro → a prova dos três tons reprova.

# 8. Destino da síntese

**Destino:** `06-painel-de-customizacao-e-preview` (decisão Barras e §6.4). Texto para transporte:

> A barra de rolagem fica na decisão Barras: o grupo de forma (Fina, Padrão, Grossa e Em pílula) e o grupo "Cor da rolagem", que
> escolhe o tom do polegar (Neutra, padrão; Da marca; Discreta), sem cor solta. O trilho segue o texto do tema e aparece nos dois
> modos.

---

# 9. Resumo da execução

# 10. Veredito
