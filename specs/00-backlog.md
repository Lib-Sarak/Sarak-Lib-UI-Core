---
tipo: "processo"
titulo: "Backlog — Achados Registrados, Não Agendados"
dominio: "Governança de Specs (SDD)"
status: "🟢 Vigente"
tags: ["processo", "backlog", "achados", "sdd"]
relacionados: ["[[00-indice]]", "[[00-prompt-revisor]]", "[[00-prompt-executor]]"]
---

# 0. O que é este arquivo

O lugar onde um achado **descansa**. Nem executado, nem esquecido.

Antes deste arquivo existir, um problema encontrado no meio do caminho tinha só dois destinos: virar
trabalho **agora** (uma plan nova, um ciclo inteiro) ou se perder. Como a doutrina proíbe perder, tudo
virava trabalho — e cada execução gerava as próximas, sem caso-base. Este arquivo é o caso-base.

**Um item aqui não é uma plan.** Não tem `NN`, não tem status, não entra em fila, ninguém o executa. É uma
linha dizendo *"isto existe e alguém olhou"*. Só vira trabalho quando **o usuário** manda — e aí passa pela
triagem normal ([[00-prompt-revisor]] §4) como qualquer outra demanda.

**Quem escreve:** o **revisor**, sempre. O executor **relata** achados no resumo dele (é o formato da
[[00-prompt-executor]] §5); quem transcreve para cá é o revisor, no veredito.
**Quem promove:** só o **usuário**. Nenhum agente decide sozinho que chegou a hora de um item.
**Quem remove:** quem promoveu (o item sai daqui quando vira plan ou prompt direto) — ou o revisor, ao
registrar um achado novo (§4), quando encontra um antigo que deixou de valer. O usuário pode podar a
qualquer momento.

---

# 1. A regra que este arquivo sustenta

> **Achado descoberto durante a execução da plan-N não vira trabalho antes da plan-N fechar.**

Sem exceção. Ele desce para cá, e o ciclo em andamento termina primeiro. Isso é o que impede o aninhamento:
uma execução nunca abre outra execução por dentro.

Três coisas alimentam este arquivo:

| Origem | Quem traz | Quando |
|---|---|---|
| Achado fora do escopo | executor, no resumo | o revisor transcreve no veredito |
| Divergência entre spec fixa e código | revisor, no ritual de entrada | ao encontrar |
| Ressalva relevante que não reprova a execução | revisor, no veredito | ao aprovar |

**Nada aqui é urgente por estar aqui.** Se um achado é grave a ponto de não poder esperar, ele não é backlog
— é uma demanda que o revisor leva ao usuário na hora, em texto livre, e que vira plan ou prompt direto pela
via normal.

---

# 2. A tabela

> **Como escrever:** uma linha por achado, e **uma linha só**. Se você precisa de um parágrafo, o item não é
> achado — é uma demanda; leve ao usuário.
>
> - **#** — sequencial simples. Reaproveitável: sai um, o número volta a ficar livre. Isto **não** é `plan-NN`.
> - **Achado** — o que há de errado, em uma frase, com `arquivo:linha` quando existir.
> - **Origem** — `plan-NN`, `via direta` ou `ritual`. Rastreia de onde veio, sem prender o item a nada.
> - **Registrado em** — data absoluta (`AAAA-MM-DD`).
> - **Peso** — `alto` · `médio` · `baixo`. É uma dica ao usuário, não uma fila: nada aqui é agendado.

| # | Achado | Origem | Registrado em | Peso |
|---|---|---|---|---|
| 1 | `browser-tests/previa-mostra-a-opcao.spec.ts` (Forma): as opções `shadowDirection` Diagonal e Segue a luz dão 0% de diferença na prévia (contagem 2/5), já no `HEAD` limpo. | plan-195 | 2026-11-29 | médio |
| 2 | `browser-tests/presets-do-painel.spec.ts` (Forma, escuro): a dupla `border-cyber × border-glow` dá 1,85% de diferença, abaixo do piso de 2%, já no `HEAD` limpo (2 execuções em cópia) e sem oscilar (4 no worktree). | plan-195 | 2026-11-29 | médio |
| 3 | `src/features/DesignEngine/` (64 usos, 10 em `Main/MasterControlPanel.tsx`): classes `text-[var(--sarak-type-scale-…)]` sem o prefixo `length:` saem do Tailwind como `color:`; o tamanho de fonte pedido não se aplica. | plan-194 | 2026-11-29 | médio |
| 4 | `browser-tests/presets-do-painel.spec.ts` (contraste do item ativo): a medida lê só `background-color` do item. Quando a pílula é camada (`background-image`, como no item ativo sobre a barra de vidro), ela não entra na conta, e o gate não vê uma regressão de contraste da pílula. | plan-195 | 2026-11-30 | médio |
| 5 | `src/features/DesignEngine/utils/token-search.ts` (`searchPanelTokens`): a frase vaga abre o ajuste geral em `pt` e `en`, mas não em `es` e `it`: "velocidad de las animaciones" e "velocità delle animazioni" abrem `chatAnimationSpeed`, e "sitio oscuro" e "sito scuro" não abrem `mode`. | plan-199 | 2026-12-03 | médio |
| 6 | `gates/scripts/audit/verify_diversity.ts:105`: o critério de matiz lê a `primaryColor` declarada no tema, e não a primária que a paleta põe na tela (botão, título, gráfico); um tema que sobrescreve `primaryColor` passa com qualquer paleta (a Ardósia com a paleta do `blueprint-protocol` passa). | plan-196 | 2026-12-01 | médio |
| 7 | `src/features/DesignEngine/config/token-search-concepts.json`: depois da busca por assunto, "hint" (`en`) traz só `textColorMuted`, e não a dica (`tooltip*`), e "profundidade" (`pt`) não traz sombra entre os 5 primeiros; as duas palavras saíram dos conceitos `dica` e `sombra`. | plan-198 | 2026-12-01 | baixo |
| 8 | Quatro testes criam pasta temporária com `mkdtempSync` e não a apagam: `check-section-pointers.test.mjs:14` e `:21`, `check-coverage-floor.test.mjs:12`, `check-gate-limits.test.mjs:12` e `:44`, e `browser-tests/build-harness.mjs:182`. Em 2026-12-02 havia 926 pastas dessas no %TEMP% (630 só de `sarak-section-pointers-`), criadas desde 2026-11-10. | ritual | 2026-12-02 | baixo |
| 9 | `src/features/DesignEngine/utils/token-search.ts`: "deixar tudo mais redondo" abre `btnBorderRadius` no painel e na planilha, e não `borderRadius`; "tudo" não conta como pedido do ajuste geral. | plan-199 | 2026-12-03 | baixo |

---

# 3. Promover um item

Só o usuário dispara. Ao promover, o **revisor**:

1. Tria o item pela [[00-prompt-revisor]] §4 — plan se deixa verdade documentada, prompt direto se não.
2. Conduz a via escolhida como qualquer outra demanda.
3. **Remove a linha daqui**, na mesma ação. Item promovido não fica de lembrança: a partir daí quem responde
   por ele é o [[00-indice]] (se virou plan) ou a própria conversa (se virou prompt direto).

Promover **não** é obrigatório e não tem prazo. Um item pode ficar aqui indefinidamente sem que isso seja
dívida — é exatamente para isso que ele existe.

---

# 4. Regras de manutenção

- **Este arquivo não cresce sem limite, e o dreno tem gatilho.** Ele registra o que **ainda** é verdade.
  **Ao registrar um achado, o revisor relê os que já estão aqui** — é a única vez em que alguém abre o
  arquivo inteiro, e por isso é onde ele se drena. Achado corrigido de passagem por outra tarefa, código que
  deixou de existir, problema que a spec fixa passou a permitir: a linha **sai** na mesma ação, e o revisor
  diz isso na resposta. Regra de limpeza sem gatilho não roda — foi assim que o índice virou cemitério.
- **Não duplique.** Antes de registrar, procure — o mesmo achado visto em duas execuções é uma linha só.
- **Sem status, sem dono, sem prazo.** Se você sentiu falta de um desses campos, o item não é backlog: é
  plan. Promova ou deixe.
- **Nunca referencie um item daqui dentro do código.** Vale a mesma regra da plan: comentário não cita
  `backlog #3` (norma completa em `padrao-escrita`, `references/comentarios.md`).
- **Item que já está numa plan não fica aqui.** Um dos dois é a verdade — e é o [[00-indice]].
