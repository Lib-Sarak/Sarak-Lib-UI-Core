---
tipo: "processo"
titulo: "Índice de Execução — Mapa das Plans"
dominio: "Governança de Specs (SDD)"
status: "🟢 Vigente"
tags: ["processo", "indice", "sdd"]
relacionados: ["[[00-contexto]]", "[[00-backlog]]", "[[00-prompt-revisor]]", "[[00-prompt-executor]]"]
proximo_numero_plan: "200"
---

# 0. O que é este arquivo

O **mapa de execução** do repositório: a ordem em que as specs de `plan/` devem ser executadas, suas
dependências e o estado de cada uma. Responde a três perguntas, sempre:

1. **O que executo agora?** (a primeira `🔴 A executar` sem dependência pendente)
2. **O que já foi feito e está esperando síntese?** (as `🟢 Aprovada`)
3. **Para onde cada plan vai depois?** (coluna *Destino*)

> ⚠️ **Este arquivo é um molde com instruções embutidas.** Os blocos `> **Como escrever:**` **permanecem** no
> arquivo como contrato de manutenção; as tabelas começam vazias e são mantidas pelo **agente revisor**.

**Quem escreve/atualiza:** exclusivamente o **agente revisor** ([[00-prompt-revisor]]).
**Quando atualizar:** ao criar uma plan (nova linha), ao aprovar/reprovar uma execução (mudança de status) e
ao **sintetizar** uma plan aprovada, quando a linha sai daqui junto com o arquivo ([[00-prompt-revisor]] §7.4).
**Toda mudança de status vive aqui e na própria plan — as duas, sempre, na mesma ação.**

---

# 1. Fila de execução

> **Como escrever:** uma linha por plan **ativa** (não sintetizada), **em ordem de execução** — a ordem da
> tabela **é** o plano; não use a numeração para ordenar. Colunas obrigatórias, nesta ordem:
>
> - **#** — posição na fila (1, 2, 3…). Reordenável.
> - **Plan** — link relativo: `[plan-NN-slug](plan/plan-NN-slug.md)`.
> - **Objetivo** — uma linha, no infinitivo. O que muda no sistema.
> - **Depende de** — `plan-NN` que precisa estar `🟢 Aprovada` antes, ou `—`.
> - **Status** — um dos valores da §2. **Igual** ao frontmatter da plan.
> - **Destino** — para onde o conteúdo é sintetizado depois (§3).

<!-- SARAK-INDICE:FILA:INICIO -->
| # | Plan | Objetivo | Depende de | Status | Destino |
|---|---|---|---|---|---|
| 1 | [plan-199-frase-vaga-volta-a-abrir-o-token-geral](plan/plan-199-frase-vaga-volta-a-abrir-o-token-geral.md) | Corrigir a regressão da busca por assunto: as frases vagas de `token-search.geral.test.ts` voltam a abrir o ajuste geral do grupo (borderWidth, motionDurationNormal, borderRadius, mode), sem perder o que a busca por assunto entrega | — | 🔴 Pendente | 06-painel-de-customizacao-e-preview |
<!-- SARAK-INDICE:FILA:FIM -->

> 🚦 **Campanha da `8.0.0-rc.4` (2026-10-27).** Contrato aceito: `anexos/rc4-contrato.md` (removido em `9a3f42c2`; está no histórico do Git). Ordem: a `plan-128` vai **sozinha** (cria o hook de idioma e os arquivos de catálogo das outras); depois `plan-129` ‖ `plan-130` ‖ `plan-131` ‖ `plan-132` ‖ `plan-119` lote 8 ‖ `plan-133`, em paralelo (pastas disjuntas; arquivos compartilhados só por acréscimo); depois da 133, `plan-134` ‖ `plan-135`. A 134 e a 135 geram prévias em `C:\tmp\sarak-rc4-previa\` que o dono aprova durante a revisão. Verificação pelo protocolo do contrato §9: uma vez por plan e a bateria completa uma vez, no fechamento, depois do lote 2 do ERP. A versão (`npm version`) é do dono.

> 🚦 **Fila de 2026-11-10 — fechamento da `plan-119`.** Os importadores estão na `v8.0.0` e entregaram os relatos finais. Ordem:
> `plan-119` lote 9 ‖ `plan-157` lote 0, em paralelo (disjuntos: `SarakSwitch.tsx` e `useDesignDraft.ts` × `specs/adr/` e o anexo
> da 157); depois os lotes 1 e 2 da 157; depois o lote final da 119. **Uma tag só, ao final** (decisão do dono, 2026-11-10), levando
> também o que entrou depois da `v8.0.0` (a `plan-156`). A versão (`npm version`) é do dono.
>
> **Painel e cromo (2026-11-10, da auditoria no ERP).** `plan-158` → `plan-159` → `plan-160` → `plan-161`, em sequência: as quatro
> mexem no caminho do rascunho e nos catálogos do painel. A `plan-158` começa **depois do lote 9 da 119 aprovado** (o lote 9 mexe em
> `useDesignDraft.ts`). As quatro entram na mesma tag do fechamento da 119 (decisão do dono, 2026-11-10). Fica fora delas, por via
> direta: o valor do `SarakStats` que invade o respiro do cartão.
>
> **Barra lateral (2026-11-13, pedido do dono).** A `plan-165` devolve a anatomia da barra lateral da lib antiga como padrão de todo
> tema, com cada token ainda editável. Ela roda **depois do lote 1 da 158 e antes da 159**, porque mexe nos mesmos arquivos do cromo;
> a 159 ganhou uma nota com o que muda nela. Entra na 9.0.0.
>
> **Temas e paletas (2026-11-16).** A `plan-164` (paleta do tema, paleta por cima e paletas salvas) tem o ADR-026 e o ADR-027 aceitos e o lote 1 liberado; roda em paralelo com a 159 e a 161, que mexem no cromo e no catálogo do painel. **A próxima versão é `9.0.0`**.

> **Fechamento da 9.0.0 (2026-11-21, decisão do dono).** As correções que sobraram entram antes da tag, em duas plans paralelas e sem arquivo em comum: a `plan-167` (bateria de navegador verde num build novo, backlog #92, mais o contraste do hover de botão, #90, e do `SarakTitleCard`, #91) e a `plan-168` (gráficos que ocupam o quadro, #93, e os ajustes principais do painel nos seis idiomas). Em 2026-11-21 entraram também a `plan-169` (gates que deixam passar e testes que estouram o tempo sob carga, backlog #10, #21, #22, #77, #84 e #89; sem build nem navegador) e a `plan-170` (contraste do cromo nas barras de tom contrastante, #70, #86 e #88), e os #85 e #87 entraram na 167. Com as quatro: síntese, a nota de fechamento da campanha e o `npm version major`, que é do dono. As baterias de navegador da 167, da 168 e da 170 rodam uma de cada vez.

> 🚦 **Fila de 2026-11-26 — fim da rc.2.** A `plan-184`, a `plan-181` e a `plan-182` correm em paralelo, sem arquivo em comum. O
> `npm run build` e o que lê o `dist/` (navegador, `boot:measure`) rodam um de cada vez, pela trava `C:\tmp\sarak-build.lock` descrita
> em cada plan. A `plan-183` vem depois das três, porque mexe no Provider e no `chromeToneContrast.ts`. Depois: a suíte completa e o
> `cromo-css-real:check` uma vez, e o `npm version` da rc.2, que é do dono.

> 🚦 **Fila de 2026-11-27 — fim da rc.2.** As `plan-190` e `plan-191` foram sintetizadas em 2026-11-28: a 190 na spec 06 §6.4 (amostra da textura do card sem texto, aurora clara visível e foto sem animação e com as fontes) e a 191 sem texto de spec (a [[05-cromo-e-slots]] já pedia a busca em ícone). Falta: a suíte completa e o `cromo-css-real:check` uma vez, e o `npm version` da rc.2, que é do dono.
> 🚦 **Fila de 2026-11-28.** A `plan-192` (menus do cromo fecham ao clicar fora) foi sintetizada em 2026-11-28 na spec 05. A `plan-193` (texto cortado no rodapé do modal e nos cartões do painel) foi sintetizada em 2026-11-29 na spec 07. As plans usam a trava `C:\tmp\sarak-build.lock`. A 193 termina com prévia ao dono. A `plan-194` (Personalidade de outra barra avisa a preferência pessoal) foi sintetizada em 2026-11-30 na spec 06. A `plan-195` (barra de rolagem em Barras, com o trilho e a cor do tema) foi sintetizada em 2026-11-30 nas specs 06 e 09. As `plan-196`, `plan-197` e `plan-198` foram sintetizadas em 2026-12-01 (notas abaixo). O fechamento da rc.2 (suíte completa, `cromo-css-real:check` e `npm version`) segue pendente.

> ⚪ **A `plan-196` foi SINTETIZADA e REMOVIDA em 2026-12-01.** Código no commit `322e1b8e`. Prévia final aprovada pelo dono (barra lateral escura da Ardósia na superfície do tema, `corporate-ledger` em `warm-terra-cotta`). Destino demonstrado: **[[09-temas-e-presets]] §5.2** (as quatro lacunas medidas cobertas: claro amarelo, claro neutro, escuro de fundo médio e escuro de cor contida) e **§5** (o texto fixado da barra lateral passa em todo tom de barra; o caminho é fixar também `sidebarColor`). Ficou de fora: a contagem de temas (a §5 não fixa total em prosa), as capturas, as medições de pixel e as mutações (no histórico do Git). O critério de matiz da diversidade que lê a `primaryColor` declarada está no backlog (#6). `00-contexto` revisto, nada a mudar.

> ⚪ **A `plan-197` foi SINTETIZADA e REMOVIDA em 2026-12-01.** Código no commit `bc75b34f`. Destino demonstrado: **[[12-kit-do-consumidor]] §2.5** (o `recommended` com seis regras e o critério de entrada; regras de reuso sem acusar teste, dublê e cópia do kit; a opção `pieces` com `export default` e nome de arquivo; a troca de um gate local pelo kit, regra a regra; o starter nasce com o kit) e **[[13-instalacao-e-atualizacao]] §3.1 e §5.1** (o `eslint.config.mjs` do starter, o script `lint` e a linha `[sarak:check:kit]` do `check` e do `update`, com o que ela não vê). Ficou de fora: a medição nos importadores e a configuração de cada um, que seguem no anexo [`anexos/plan-197-adocao-do-kit.md`](plan/anexos/plan-197-adocao-do-kit.md) para a plan de adoção do hub, a ser escrita no repositório dele quando trocar o pin para a tag que trouxer o kit. `00-contexto` revisto, nada a mudar.

> ⚪ **A `plan-198` foi SINTETIZADA e REMOVIDA em 2026-12-01.** Código no commit `ac9adff8`. Destino demonstrado: **[[06-painel-de-customizacao-e-preview]] §2.2** (busca por assunto: catálogo `config/search-subjects.json` nos seis idiomas, membros exatos com os grupos primeiro, interseção de dois assuntos, termo a mais filtrando dentro do assunto, plural regular, completude e exclusividade travadas, clique que sai da busca; o **Limite** cita também o catálogo de assuntos). Ficou de fora: as medições e as mutações (no histórico do Git). Os dois sinônimos que saíram dos conceitos estão no backlog (#7). `00-contexto` revisto, nada a mudar.

> ⚪ **A `plan-186` foi SINTETIZADA e REMOVIDA em 2026-11-27.** Código no commit "fix: quatro defeitos de componente (plan-186)". Prévia da barra do topo aprovada pelo dono. Destino demonstrado: **[[00-regras-e-invariantes]] R35**: o `style` do chamador vence o do átomo, e no `SarakButton` ele é aplicado depois do token. **[[06-painel-de-customizacao-e-preview]] `§3`:** o controle de token responsivo deixou de citar o `ResponsiveSliderControl` apagado; divergência corrigida na hora. Os textos do `SarakSearchCard` no catálogo do boot e a lista horizontal sem respiro lateral cumprem o que a [[10-seguranca-e-acessibilidade]] `§3.6` e a [[05-cromo-e-slots]] `§2.1` já diziam. Ficou de fora: as capturas e as medidas (no histórico do Git). O slot vazio da busca a 820 px foi para o backlog (#3). `00-contexto` revisto, nada a mudar.

> ⚪ **A `plan-187` foi SINTETIZADA e REMOVIDA em 2026-11-27.** Código no commit `752a5401`. Destino demonstrado: **[[12-kit-do-consumidor]] `§2.3`**, a tabela impressa em várias folhas (cabeçalho por folha, nenhuma linha cortada, todo grupo aberto, a tela volta como estava). Ficou de fora: a nota de migração, que já está em `docs/migracoes.md`, e as mutações (no histórico do Git). A garantia de linha inteira na `SarakDataTable` é estrutural, e a mutação só reprova na planilha. `00-contexto` revisto, nada a mudar.

> ⚪ **As `plan-185`, `plan-188` e `plan-189` foram SINTETIZADAS e REMOVIDAS em 2026-11-27.** Código da 185 no commit `410b4cc6`; da 188 no `6d3cec23`; da 189 no `61d21add`. Destino demonstrado:
> - **185 → [[11-testes-e-cobertura]] `§3.5`:** prazo próprio de teste passa por `prazoDeTeste`, que no caminho da release devolve o maior entre o declarado e o da release (30 s); prazo literal fora dela é reprovado pela trava `find-own-timeouts.mjs`.
> - **188 → [[06-painel-de-customizacao-e-preview]] `§6.4`:** nos grupos de janela, rolagem, troca de página, movimento, sombra, direção da sombra, moldura e degradê, a amostra é um desenho estático do que a opção faz, e todas as opções ficam à vista. A lista "usam o card real" perdeu Sombra, Direção da sombra e Borda, e a de réplicas passou a nomear `ModalWindowSample`: divergências corrigidas na hora.
> - **189 → [[06-painel-de-customizacao-e-preview]] `§6.4`:** a amostra do estado vazio é o `SarakEmptyState` real com um guia das medidas que a opção muda. O destino declarado era `—`; mudou no veredito, porque o guia contradizia a frase "é o componente real".
> - Ficou de fora: as medidas e as prévias (no histórico do Git). `cardTextures` e a fase da animação ficaram no backlog (#1 e #2).
> - `plan-186`: o aviso de plans paralelas em `§3.2` foi atualizado. `00-contexto` revisto, nada a mudar.

> ⚪ **A `plan-183` foi SINTETIZADA e REMOVIDA em 2026-11-27.** Código no commit `c05f7ca2`. Destino `—`: higiene interna. Os onze itens (H16, H19, H41, H49, H50, H52, H58, H60, H79, H95 e H96) cumprem o que as specs já diziam. As referências de nome nas specs 06, 09 e 10 foram trocadas pelo executor e entraram no commit `fb47ceb4`. O `ResponsiveSliderControl` sem uso foi para o backlog (#6). `00-contexto` revisto, nada a mudar.

> ⚪ **As `plan-181`, `plan-182` e `plan-184` foram SINTETIZADAS e REMOVIDAS em 2026-11-26.** Código da 184 no commit `974ff1f2`; da 181 no `2435c486`; da 182 no `2b71596e`. Destino demonstrado:
> - **181 → [[09-temas-e-presets]] `§4.6`:** o tema do importador com `readOnly: true` é tratado no painel como os do catálogo (Duplicar, sem Salvar, substituir nem Apagar). **[[05-cromo-e-slots]] `§2.1`:** a prop `onError(error, info)` do `SarakAppChrome`, que recebe o erro dos `children` e do `secondaryContent`; o `SarakSection` tem a mesma prop. **[[12-kit-do-consumidor]]:** a orientação de pôr um boundary dentro do conteúdo para registrar o erro ficou falsa e foi trocada pela prop, como divergência corrigida na hora. Ficou de fora: as notas em `docs/migracoes.md`, que já dizem a classificação.
> - **182 → [[01-gates-e-baseline]] `§2.2` e `§2.2.1`:** o `boot:measure` ganha linha própria nas duas tabelas, com os tetos relativo e absoluto e a regra da folga menor que o menor catálogo. **[[09-temas-e-presets]] `§4.3.2`:** aponta o teto absoluto. **[[10-seguranca-e-acessibilidade]] `§3.6`:** os catálogos das peças opcionais carregam sob demanda, com texto vazio até chegarem, nunca a chave crua. Isto é divergência corrigida na hora, porque o destino declarado era só a spec 01. Ficou de fora: as cinco medidas (no resumo da plan, no histórico do Git).
> - **184** (destino `—`): a troca de modo calcula a paleta com o tom de barra escolhido, como a [[09-temas-e-presets]] `§4.3.4` já diz.
> - `plan-183`: o aviso de plans paralelas em `§3.2` foi atualizado.
> - `00-contexto` revisto, nada a mudar.

> ⚪ **As `plan-177` e `plan-180` foram SINTETIZADAS e REMOVIDAS em 2026-11-26.** Código das duas no commit `fa6cb5e1`. Destino demonstrado:
> - **177 → [[10-seguranca-e-acessibilidade]] §2.4:**
>   - **a:** o alvo do foco no `useFocusTrap` (ciclo só pelo que se vê; foco inicial também em camada que nasce com `visibility: hidden`);
>     a gaveta móvel como diálogo, com foco preso e fundo inerte (`useInertBackground`); o Esc e o `aria-haspopup`/`aria-expanded` do
>     seletor de idioma; o foco que volta ao conteúdo na troca de modo do cromo.
>   - **b:** o `aria-current` do grupo e do "Mais" na barra do topo; o nome do "?" e dos deslizantes; as amostras dos cartões de
>     opção `inert`.
>   - **c:** a regra global de foco para todo focável, nos dois tons, e o anel por `peer` dos controles com input `sr-only`.
>   - **`§5.1` e `§7`:** a medição de navegador `teclado-no-cromo-e-no-painel` (anel de 3:1 e nome em toda parada de `Tab`).
>   - Ficou de fora: a barra do topo a 820 px e o "Mais" sem largura (D14, N11), o texto de ajuda da prévia (D6) e o rótulo dos
>     cartões (B82). São defeitos corrigidos, e as notas estão em `docs/migracoes.md`.
> - **180** (destino `—`): os textos da lib saem do catálogo nos seis idiomas, a busca da barra acha sub-abas e a busca do painel abre o
>   token geral, como a `§3.6` da [[10-seguranca-e-acessibilidade]] e a [[06-painel-de-customizacao-e-preview]] já prometiam. A
>   convenção do singular (`<nome>One`, escolhida por `useLibraryText`) não estava escrita e entrou na `§3.6`, como divergência
>   corrigida na hora.
> - `plan-182`: a dependência da 180 saiu.
> - `00-contexto` revisto, nada a mudar.

> ⚪ **As `plan-176` e `plan-178` foram SINTETIZADAS e REMOVIDAS em 2026-11-26.** Código da 176 no commit `cd9d5c85`; da 178 nos commits `c9325cba` e `9c9bd4dd`. Destino demonstrado:
> - **176 → [[10-seguranca-e-acessibilidade]] §2.4 d:** a lista "O que a lib calcula e o navegador mede" ganha o item do cromo no tom padrão. Ele cobre os 25 temas, os dois modos e as duas barras, com a opacidade aplicada, na montagem do importador, a correção no dado do tema e a guarda `contraste-do-cromo-tom-padrao`. O item dos tons contrastantes passa a descrever o botão de idioma sem tinta e com contorno de 3:1. **[[09-temas-e-presets]] §4.3.4:** a conta de `chromeToneContrast.ts` ainda considera a tinta que o botão não desenha mais. A divergência foi corrigida na hora na prosa, e o código foi para a `plan-183` (H96). Ficou de fora: as tabelas de cor e as medições (histórico do Git e `docs/migracoes.md`).
> - **178** (destino `—`): o design gravado só com escolhas, a textura nos dois modos, a Compacta com tom Superfície, a contagem do diálogo de paleta, os nomes dos dois controles de fundo e o conteúdo do cromo que não desmonta na troca de barra. Tudo isso cumpre o ADR-026 e a migração da 9.0.0, e as notas estão em `docs/migracoes.md`. A perda de foco na troca de barra foi para a `plan-177` (FC).
> - `00-contexto` revisto, nada a mudar.

> ⚪ **As `plan-172` a `plan-175` e a `plan-179` foram SINTETIZADAS e REMOVIDAS em 2026-11-25.** Código da 174 e da 175 no commit `d417cd22`; da 179 no commit `c9325cba`. Destino demonstrado:
> - **172 e 173** (destino `—`): validação da 9.0.0-rc.1 no hub e num consumidor completo. Os defeitos viraram as plans 176 a 178; o relatório e a varredura ficam no histórico do Git e no relatório temporário da 173. Ficou de fora: as medições e os vereditos.
> - **174 → [[08-identidade-do-host-e-zero-marca]] §2 e §6, [[05-cromo-e-slots]] §2.1:** o rótulo de marca do cromo resolvido campo a campo por `useEffectiveBrand`; a nova semeadura da marca quando o `tenantId` muda; o ponteiro para a seção "White label" de `docs/identidade-do-host.md`; a prop `brand` opcional campo a campo.
> - **175 → [[09-temas-e-presets]] §4.4.2, com ponteiro na [[08-identidade-do-host-e-zero-marca]] §6:** o `config` é o valor do host, salvo com `options.persistence.configIsSavedDesign`, que o torna o design gravado do usuário.
> - **179 → [[03-versionamento-e-release]] §6 (ganchos do `npm version`) e [[01-gates-e-baseline]] §2.4:** o `preversion` é portão de correção, com `coverage:release` a 30 s por caso e relatório dos lentos que não bloqueia. O uso diário segue com 5 s. A regra da §2.4, que dizia que o tempo não subia para a suíte, foi corrigida na mesma ação. O resíduo (prazos próprios que os 30 s não alcançam) é o backlog #1.
> - `00-contexto` revisto, nada a mudar.

> ⚪ **A `plan-171` foi SINTETIZADA e REMOVIDA em 2026-11-23.** Código no commit `2e42ba47`: os três testes que derrubaram o primeiro `npm version 9.0.0-rc.1` repartidos em casos (`resolve.test.ts`, `themeSetCoverage.test.ts`, `ExceptionRelation.test.tsx`). Destino demonstrado:
> - **[[01-gates-e-baseline]] §2.4:** a carga da máquina pesa mais que o custo do teste, e o `npm version` roda com a máquina ociosa.
> - **Ficou de fora:** a medição da suíte e o veredito (histórico do Git). O risco estrutural, com os 93 arquivos na faixa dos que caíram, é o backlog #1.

> ⚪ **A `plan-169` foi SINTETIZADA e REMOVIDA em 2026-11-23.** Código nos commits `b6734c53`, `1277ffde`, `8dc9fa44` e `143a2a4d`. Destino demonstrado:
> - **[[01-gates-e-baseline]]:** a §2.1 diz o que o `auditor_hardcoded` lê (`.ts` e `.tsx`) e as três isenções de escopo. A linha do Kit na §2.2 diz que a tabela de arquétipos sai do catálogo de temas. A §2.4 traz a regra de que o teste que estoura o tempo se conserta no próprio teste. As linhas do `zero-brand` e do `chrome-token-parity` e a coluna *Cobra* sem rastro de plan já estavam no commit `1277ffde`.
> - **[[05-cromo-e-slots]] §2.4.1:** o escopo do `chrome-token-parity` em qualquer schema, que já estava no commit `1277ffde`.
> - **[[09-temas-e-presets]] §5 e [[12-kit-do-consumidor]]:** a tabela de arquétipos do guia é gerada (divergência corrigida na hora).
> - **Ficou de fora:** vereditos e medições (histórico do Git). As amostras com nomes genéricos, o Assistente e o Catálogo no idioma do painel e a remoção de `DEFAULT_INDUSTRIAL_SEED` são correção de defeito. As reservas do manifesto lidas do schema já são regra da R42 (`variable-contract`) e estão em `docs/migracoes.md`. O `coverage:check` duas vezes sai no fechamento, com a máquina livre. `00-contexto` revisto, nada a mudar.

> ⚪ **As `plan-167`, `plan-168` e `plan-170` foram SINTETIZADAS e REMOVIDAS em 2026-11-23.** Código da 167 no commit `8dc9fa44`; da 168 nos commits `3b8aab35`, `7febd22b` e `486ff521`; da 170 nos commits `685d83f5` e `8dc9fa44`. Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | 167 — bateria verde, hover de botão e `SarakTitleCard` | [[10-seguranca-e-acessibilidade]] §2.4 d (o que a lib calcula e o navegador mede: hover sem fundo global, `ghost` a 85%, título e subtítulo pelos tokens) · [[05-cromo-e-slots]] §2.2.2 (a escolha marcada legível no menu e na barra) |
> | 168 — gráficos e ajustes principais traduzidos | [[06-painel-de-customizacao-e-preview]] §2.1 (nome, descrição e opções nos seis idiomas, com a ordem de recuo) e §6.3 (60% da altura do quadro, `grid`, eixo e raios) · [[10-seguranca-e-acessibilidade]] §3.6 (glossário sobre todo `catalogEntries.*`) |
> | 170 — contraste do cromo nas barras contrastantes | [[09-temas-e-presets]] §4.3.4 (a peça contra a parada menos favorável e o par da paleta sobre o véu de 20%) e a tabela de testes · [[10-seguranca-e-acessibilidade]] §2.4 d (4,5:1 e 3:1 sem exceção) |
>
> **Ficou de fora:** vereditos, medições e capturas (histórico do Git); a remoção de `colorDepth` e `colorVariation` (D1), que nenhuma spec fixa citava e está em `docs/migracoes.md`; a regra de não pôr no CSS da lib classe que só a fixture usa, que não virou regra de spec; a corrida do `fontes-no-painel.spec.ts` e o `ICON_MINIMUM` sem leitor, que foram para a `plan-169`. `00-contexto` revisado: nada a mudar.

> ⚪ **As `plan-161` e `plan-166` foram SINTETIZADAS e REMOVIDAS em 2026-11-21.** Código da 161 nos commits `9f08de71`, `64b55a48`, `2ca24fff`, `d158b55e` e `7ce5e00c`; da 166 nos commits `901c5d9e` e `c1305b17`.
> - **161:** a [[06-painel-de-customizacao-e-preview]] recebeu, na §2.1, a meta de 2,5 alturas por decisão e os grupos fechados com o em uso aberto e, na §6.4, a grade única, a Personalidade em quadrado e as duas texturas como grupos vizinhos da Forma, com o alvo no nome. A [[09-temas-e-presets]] recebeu, na §5, o card de cada tema gerado (`card-presets`, sem cor, ao lado dos escritos à mão) e, na §6.4, o gerador que lê os temas. A [[10-seguranca-e-acessibilidade]] recebeu, na §3.6, o glossário do painel e o teste que o guarda.
> - **166:** a [[06-painel-de-customizacao-e-preview]] recebeu, na §6.4, as amostras com o componente real (miniatura do tema = tela "Painel" inteira no quadro de desktop, card real sobre o rascunho, texturas, gráfico, tabela, progresso e estado vazio reais, diálogo e aviso como réplicas), os limiares de pixel (2%, 5% e 2% contra o card sem textura) e os tetos de custo (2× por grupo, 2,5× no Tema); na §6.3, a tela "Gráficos" com os oito tipos. A [[09-temas-e-presets]] recebeu, na §5, a textura do card na moldura de 20 px, com a opacidade gravada pelo preset e as destacadas medidas, e os gráficos por estilo, com o `chartType` só no ajuste fino.
> - **Ficou de fora:** as rodadas e medidas das prévias (narrativa de execução); a base neutra do lote 3 da 161, que a 166 desfez (decisão D1); e os achados que foram ao backlog: #91 (contraste das etiquetas do `SarakTitleCard`), #92 (oito casos de navegador que falham num build novo) e #93 (motor de gráficos achatado).

> ⚪ **As `plan-159` e `plan-164` foram SINTETIZADAS e REMOVIDAS em 2026-11-18.** Código da 159 nos commits `9f08de71`, `64b55a48`, `2ca24fff` e `61dbbe27`; da 164 nos commits `9f08de71`, `2ca24fff` e `0811ece5`.
> - **159:** a [[05-cromo-e-slots]] recebeu, na §2.1, o "Mais" da topbar no lugar da lista que rolava e, na §2.2.2, o ⚙ que não repete o fixado (nas duas orientações), o grupo compacto na barra, as linhas com seleção no menu e o ⚙ com o texto da superfície. A [[09-temas-e-presets]] recebeu, na §4.3.4, a regra nova do tom escolhido contra a cor que o tema e o host declaram (as duas barras contam como escolhidas com os tons iguais) e, na §4.7, o P e o G em px a partir de `bodySize`. A [[06-painel-de-customizacao-e-preview]] recebeu, na §2.1, as sete decisões e os "Ajustes principais" recolhidos acima de oito controles; na §2.1.1, a Composição da Barra na decisão Barras; e as §2.1.2 (decisão Barras, tom único, espiada de tom, interruptor da troca lateral/topo) e §2.1.3 (aviso de preferência pessoal, controle desabilitado com motivo, intervalo da largura, "Navegação recolhida").
> - **164:** o `adr/027` ganhou a nota de implementação (`keepPalette`, ligar sem paleta escolhida, chaves preservadas na troca de tema). A [[09-temas-e-presets]] recebeu "Manter minha paleta" na §4.3.4 e, na §4.6, a paleta salva sem porta própria (`savedPalettes`, formato, teto, validação) e as chaves preservadas da composição. A [[06-painel-de-customizacao-e-preview]] §2.4 recebeu o interruptor, a galeria em grupos, "Minhas paletas", salvar com nome e a paleta salva no atalho de marca.
> - **Ficou de fora:** as medições e números das prévias (narrativa de execução); o hover global de botão (backlog #90) e os contrastes do backlog #88; o conserto do chip de filtro da galeria (é correção de defeito, não vai para spec fixa); e o contrato do 00-contexto (revisto, nada a mudar).

> ⚪ **As `plan-158`, `plan-160`, `plan-163` e `plan-165` foram SINTETIZADAS e REMOVIDAS em 2026-11-16**, no mesmo commit do fechamento conjunto. A 158 tem código nos commits `5598d43d` e `107f81f8`.
> - **158:** o destino `adr/026` já estava aceito. A [[09-temas-e-presets]] recebeu a §4.3.3 (a composição é a referência do que se grava; os condutores) e a §4.4.1–4.4.2 (formato 2 só de escolhas, `onSave`/`onLoad` com `format`, L1 ao carregar, registro `::choices`). A [[06-painel-de-customizacao-e-preview]] recebeu a §4 (sair com rascunho sujo pergunta antes em toda rota do cromo, no `beforeunload` e no controle do host) e a §4.1 (teto de 250 ms por escolha e as travas de contagem).
> - **160:** foi para a [[06-painel-de-customizacao-e-preview]]:
>   - [[06-painel-de-customizacao-e-preview]] §2.4: a paleta espia;
>   - [[06-painel-de-customizacao-e-preview]] §6.2 e §6.2.2: o desktop a 1920 px reduzido, portal na moldura, prévia sem marca;
>   - [[06-painel-de-customizacao-e-preview]] §6.3: as telas por grupo, a seção Elevação e o `tableCellPadding` nas duas tabelas;
>   - [[06-painel-de-customizacao-e-preview]] §6.4: a espiada leva à tela do grupo, e toda opção destacada muda a prévia, com as quatro exceções;
>   - [[06-painel-de-customizacao-e-preview]] §6.6 e §11: os casos de navegador.
> - **163:** foi para a [[09-temas-e-presets]]:
>   - [[09-temas-e-presets]] §4.3.4: a régua de deslocamento, com tetos e exceções nomeadas; o `beat` do ativo sobre o inativo; os pares na parada clara do degradê; a tinta de superfície no escuro; o interruptor ligado e desligado a 3:1;
>   - [[09-temas-e-presets]] §5: a curadoria sem exceção e as chaves de nome das paletas;
>   - [[09-temas-e-presets]] §6.5 e §10: o que o gate de contraste deixa aos testes de unidade, e os testes.
> - **165:** foi para a [[05-cromo-e-slots]]:
>   - [[05-cromo-e-slots]] §2.1 e §2.1.4: a anatomia da barra lateral, as sub-abas e `brandDisplay`;
>   - [[05-cromo-e-slots]] §2.2.1 e §2.2.2: os widgets sem conexão ausentes em produção e o padrão de fábrica da composição;
>   - [[05-cromo-e-slots]] §2.4, §8 e §9: os tokens novos da barra, os critérios e os testes.
>
>   E para a [[09-temas-e-presets]]: §4.3.4 (as faixas da marca na primária exata nos dois modos, o texto por contraste, o papel da barra nos tons contrastantes), §5 (`sidebar-compact` em Superfície) e §5.3 (a faixa é exceção à simetria).
> - **`00-contexto` revisado:** a Stack passa a dizer "sem regressão visual contra imagem de referência". Os specs de navegador comparam pixels contra uma base da própria rodada, e não contra imagem gravada.
> - **Ficou de fora:**
>   - vereditos, medições, prévias, bases e cores por paleta (histórico do Git e `docs/migracoes.md`);
>   - os bugs corrigidos.
>
>   Os ADR-026 e ADR-014 são imutáveis e não foram tocados. Dois pontos do ADR-026 ficaram datados, e a verdade vale pela [[09-temas-e-presets]] §4.3.4: o tom escolhido vence o do host no cálculo, e o custo no boot, que o ADR dava como não medido, foi medido na execução.
> - **Riscos em aberto:** backlog #80, #83, #84, #85, #86 e #87.

> ⚪ **A `plan-162` foi SINTETIZADA e REMOVIDA em 2026-11-12** (commit da execução `5214a31f`).
> - [[09-temas-e-presets]] §4.3: quem cai no tema padrão em cada porta, `SARAK_REMOVED_THEME_IDS` e `resolvedThemeId` com id desconhecido.
> - [[09-temas-e-presets]] §5: os sete temas resgatados da lib antiga (sufixo `-classic` quando há homônimo) e a regra do tema que sai do catálogo.
> - O mapa de tokens e os sete JSONs dos originais saíram com a plan; os originais seguem em `git show 7c4dbaed:src/core/Design/presets/themes/`.

> ⚪ **A `plan-119` foi SINTETIZADA e REMOVIDA em 2026-11-12.**
> - [[09-temas-e-presets]] §4.6: os gestos do painel (Salvar, Salvar como novo, Duplicar, Novo tema), a operação `'create'`/`'replace'` da porta `onSave`, a imutabilidade do tema embarcado, o id único e o que acontece quando `onSave` ou `onDelete` rejeitam.
> - [[12-kit-do-consumidor]] §2.4.1 e a nota do subpath `testing`: `designTokens.removed` e o gerador que exige o destino de cada token removido; `installSarakTestEnvironment`.
> - [[13-instalacao-e-atualizacao]] §2.1, §2.4 e §9.4.1: o pin de tag exata e como o `update` o move; o nonce de CSP.
> - **Ficou de fora, por falta de confirmação no código:** o mapa "o que a lib já faz" e as seções do guia (valor por dispositivo, árvore de decisão), que vivem no `GUIA-FRONTEND.md` gerado; o contrato do `SarakOptionalPeerFallback` e os pisos de dependência (§2.3 da 13), os avisos do Vite sem peers e as fontes em dev, só relatados nos resumos; e os vereditos. Nada a acrescentar na [[15-divida-conhecida]].
> - **Anexo:** `plan-119-perspectiva-final-login.md`, citado pela `plan-158`, removido em `9a3f42c2` (no histórico do Git).

> ⚪ **A `plan-157` foi SINTETIZADA e REMOVIDA em 2026-11-12.**
> - [[12-kit-do-consumidor]] §2.5: o kit de verificação (núcleo único, duas portas, chave `verification` do catálogo, tags de JSDoc, as treze regras, o `recommended` de cinco e o que o kit não vê).
> - [[03-superficie-publica]] §7.2: o subpath `./eslint` e a entrada `verify` fora do boot, o peer opcional `eslint` e a regra de não importar tipo da lib.
> - [[13-instalacao-e-atualizacao]] §2.3 e §4: o peer opcional `eslint` e o subcomando `verify`.
> - `adr/025` já nasceu no lote 0 (aceito em 2026-11-11) e não foi tocado além de uma frase de Consequências.
> - **Ficou de fora:** o anexo `plan-157-catalogo-de-regras.md` (a medição nos três importadores, no histórico do Git), os vereditos e as correções de regra caso a caso. Os moldes que ensinam o que o kit barra seguem na `plan-119` (I53).

> ⚪ **A `plan-156` foi SINTETIZADA e REMOVIDA em 2026-11-05.**
> - [[10-seguranca-e-acessibilidade]] §2.4 b: rótulos ligados, botão de senha nomeado pelo estado e `role="alert"` no `SarakAuthScreen`.
> - [[03-versionamento-e-release]] §5 e §5.2, e §6 na lista do gancho `version`: a lista de tokens em toda versão e o gate `token-release-notes:check`, com os limites dele.
> - [[12-kit-do-consumidor]] §2.4: os alvos de teste estáveis viram contrato do kit, junto com o filtro do aviso de CSS.
> - Acréscimos fora do destino declarado: [[01-gates-e-baseline]], na tabela de gates e na matriz, e `00-contexto` §3.1, onde estão os gates do `version`.
> - **Ficou de fora:** os vereditos, as medições e a correção do R6, que saiu da plan porque a galeria tinha saído na 8.0.0 (histórico do Git). A documentação do kit (R3 a R9) fica no próprio guia e em `docs/persistencia-de-tema.md`, que a 12 §12 não duplica.

> 🚦 **Fila da rc.5 (2026-11-02):** decisão do dono: todas as plans abertas entram na `8.0.0-rc.5`, salvo o lote final da `plan-119`, que espera os importadores. A `rc.5` e a `8.0.0` saíram. `npm run build` e a bateria de navegador rodam **um executor por vez**. Contrato em `anexos/rc5-contrato.md` (removido em `9a3f42c2`; está no histórico do Git).

> ⚪ **A `plan-145` foi SINTETIZADA e REMOVIDA em 2026-11-03.**
> - [[09-temas-e-presets]] §3: a Personalidade entre preset e tema.
> - [[09-temas-e-presets]] §4.3.4: os temas embarcados declaram o tom das barras, a marca fica no topo e `sarak-sovereign` segue nos padrões do schema.
> - [[09-temas-e-presets]] §5: as dez Personalidades e as travas.
> - [[09-temas-e-presets]] §6.5: `pairsFor` no auditor de contraste.
> - Destino em [[06-painel-de-customizacao-e-preview]] §2.3: o grupo na decisão Tema, a pergunta antes de descartar ajuste, o campo em "Usar minha marca" e o tom na troca de paleta.
> - **Ficou de fora:** vereditos, medições e prévias, que ficam no histórico do Git.
> - Riscos em aberto: backlog #70 e #71.
> - `00-contexto`: revisado, nada a mudar.

> ⚪ **A `plan-141` foi SINTETIZADA e REMOVIDA em 2026-11-03.** Destino: [[09-temas-e-presets]] §5 (o registro de grupos, a regra de que preset de estrutura não escreve cor, a lista `LEGACY_COLOR_PRESET_IDS`, a cobertura medida e os textos fora do boot) e [[06-painel-de-customizacao-e-preview]] §6.4 e §2.2 (o grupo curado, a distinção medida e a busca por preset). Acréscimo fora do destino declarado: [[05-cromo-e-slots]] §2.1, com o item ativo sob tom contrastante. Também saíram o item 2 da §8 da 09 e a nota de estado da §6.4 da 06, que davam o enriquecimento como pendente. **Ficou de fora:** vereditos, medições e prévias (histórico do Git). Riscos em aberto: backlog #68 e #69. `00-contexto` revisado: nada a mudar.

> ⚪ **As `plan-153`, `plan-154` e `plan-155` foram SINTETIZADAS e REMOVIDAS em 2026-11-02.** Destino: [[10-seguranca-e-acessibilidade]] §3.2, com o mapa como exceção de rede. A 153 e a 154 tinham destino `—`: a superfície fica no catálogo gerado e em `docs/migracoes.md`. **Ficou de fora:** vereditos, medições e prévias (histórico do Git). Riscos em aberto: backlog #65, #66 e #67. `00-contexto` revisado: nada a mudar.

> ⚪ **As `plan-151` e `plan-152` foram SINTETIZADAS e REMOVIDAS em 2026-11-02.** Destino: [[12-kit-do-consumidor]] §2.3, [[10-seguranca-e-acessibilidade]] §3.2 e [[16-integracao-continua]] §4.1 e §4.2. A `plan-152` tinha destino `—`: a superfície fica no catálogo gerado e em `docs/migracoes.md`. **Ficou de fora:** vereditos e medições (histórico do Git). Riscos em aberto: backlog #63 e #64. `00-contexto` revisado: nada a mudar.

> ⚪ **As `plan-140`, `plan-143`, `plan-146`, `plan-147`, `plan-148`, `plan-149` e `plan-150` foram SINTETIZADAS e REMOVIDAS em 2026-11-02.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | 140 — coluna única | [[06-painel-de-customizacao-e-preview]] §2.1, §2.3, §6.6 · [[08-identidade-do-host-e-zero-marca]] §6 |
> | 143 — cores das paletas | [[09-temas-e-presets]] §4.3.4 (três faixas) e §5 (harmonia) |
> | 146 — grade e camadas | [[07-responsividade-e-multidispositivo]] §4 · [[10-seguranca-e-acessibilidade]] §2.4 a |
> | 147 e 148 — gráficos, lista, formulário e abas | catálogo gerado e `docs/migracoes.md` |
> | 149 — barras | [[05-cromo-e-slots]] §2.1 e §2.1.3 · [[09-temas-e-presets]] §4.3.4 e §4.7 |
> | 150 — busca | [[06-painel-de-customizacao-e-preview]] §2.2 |
>
> **Ficou de fora:** vereditos, medições e prévias (histórico do Git). O id cru de pergunta nos resultados da área Layout foi para o passo 8 da `plan-141`. `00-contexto` revisado: nada a mudar.

> ⚪ **A `plan-139` foi SINTETIZADA e REMOVIDA em 2026-11-02.** Destino: [[06-painel-de-customizacao-e-preview]] §6.4 (opção com componente real, espiada). **Ficou de fora:** vereditos e prévias (histórico do Git). As `plan-140` e `plan-143`, aprovadas, sintetizam depois do commit, porque resumo e veredito delas ainda não estão no Git. `00-contexto` revisado: nada a mudar.

> ⚪ **A `plan-144` foi SINTETIZADA e REMOVIDA em 2026-11-01**, aceita pelo dono com a meta de 300 ms aberta (hoje ~500 ms; a `plan-140` tira a galeria de cima da prévia). Destino: [[06-painel-de-customizacao-e-preview]] §4.1. **Ficou de fora:** as
> medições (histórico do Git). O spec que não protege a fusão dos commits é o backlog #60. `00-contexto` revisado: nada a mudar.

> ⚪ **As `plan-136`, `plan-138` e `plan-142` foram SINTETIZADAS e REMOVIDAS em 2026-11-01.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | 136 — cor âncora | [[09-temas-e-presets]] §4.3.4 (âncora, fundo tingido, 60-30-10) e §5 (id publicado não sai) · [[02-design-engine]] §10.3 · [[024-paleta-calculada-separada-do-tema]], *Consequências* |
> | 138 — ganhos rápidos | [[06-painel-de-customizacao-e-preview]] §2.3, §2.4, §6.4 |
> | 142 — desempenho | [[06-painel-de-customizacao-e-preview]] §4.1 · [[11-testes-e-cobertura]] §7.3 |
>
> **Ficou de fora:** vereditos, medições e prévias (histórico do Git). A regra das três faixas e a tolerância de harmonia entram com a `plan-143`. A rotina de medição foi para a `plan-144`. `00-contexto` revisado: nada a mudar.

> ⚪ **As `plan-133`, `plan-134`, `plan-135` e `plan-137` foram SINTETIZADAS e REMOVIDAS em 2026-10-31.** A `8.0.0-rc.4` saiu em 2026-10-29.
> Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | 133 — motor de paletas | a mesma da síntese abaixo; a retenção expirou com a 134 e a 135 |
> | 134 — catálogo de paletas e temas | [[09-temas-e-presets]] §5 (o tema tira a cor da paleta, sobrescrita justificada, ids proibidos) e §5.3 (`colorPalette` cumpre a declaração de cor; vale o design composto) |
> | 135 — paletas no painel | [[06-painel-de-customizacao-e-preview]] §2.4; o kit já estava em `sarak-ui/GUIA-FRONTEND.md`, "Cor vem da paleta" |
> | 137 — bateria de navegador | [[09-temas-e-presets]] §4.3.4 (texto contra o fundo efetivo) · [[11-testes-e-cobertura]] §7.3 (valor de cor vem da página) |
>
> **Ficou de fora:** vereditos, medições e prévias (histórico do Git). A `plan-136`, que citava as plans 133 a 135 como referência, passou a
> apontar para o ADR, as specs, os temas e o spec de navegador. `00-contexto` revisado: nada a mudar.

> ⚪ **As `plan-128` a `plan-132` foram SINTETIZADAS e REMOVIDAS em 2026-10-28; a `plan-133` foi sintetizada no mesmo dia.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | 128 — idioma único | [[10-seguranca-e-acessibilidade]] §3.6: `options.i18n`, resolução única e `useSarakLanguage`, formatação pelo `locale` |
> | 129 — tabela · 130 — gráficos · 132 — formulário | destino `—`: a superfície nova está no catálogo gerado e na `## 8.0.0` de `docs/migracoes.md` |
> | 131 — layout e cromo | [[05-cromo-e-slots]] §5.1 (sem cadeia de altura no host; `<main>` em bloco; `fillHeight`/`sarak-fill-height`) · [[07-responsividade-e-multidispositivo]] §4 (`SarakGrid.columns`, `SarakGridItem`) |
> | 133 — motor de paletas | [[024-paleta-calculada-separada-do-tema]] (ADR novo) · [[09-temas-e-presets]] §4.3.4 · [[02-design-engine]] §10.3; `colorPalette` saiu da lista de tokens removidos da §4.4.4 |
>
> **Ficou de fora:** vereditos, medições e correções (histórico do Git); o texto de síntese da `plan-131` que previa o `<main>` flexível
> (o veredito mediu e reverteu). `00-contexto` revisado: nada a mudar. A `plan-134` ganhou a trava dos ids antigos de `colorPalette`
> (`default`, `matrix`, `neon`, `slate`, `sunset`), achada nesta síntese.

> 🏁 **Campanha da `8.0.0-rc.3` encerrada no código (2026-10-24).** As `plan-120` a `plan-127` foram aprovadas e sintetizadas; a
> emissão da `rc.3` (`gates:full` e `npm version`) é do dono. Fica aberta só a `plan-119`, de propósito: ela recebe as lições e os
> defeitos que aparecerem durante a adequação dos importadores (o ERP depois da `rc.3`) — não é trabalho pendente desta campanha.

> **Ordem de execução (decisão do revisor, 2026-10-10):** a `plan-104` fechou (sintetizada em 2026-10-10); a ordem segue no despacho de 2026-10-10 abaixo. As três tocam `docs/migracoes.md`, cada uma na
> sua subseção da próxima versão; fora isso, são disjuntas (`DataDisplay/` · `Provider/` + `Layout/chrome/` · `Inputs/` + i18n). Paralelo
> só com a disjunção declarada pelo revisor ao despachar.
>
> 🚦 **Fila de 2026-10-14 — a `plan-116` (tema sob demanda) fechou; a `plan-110` é a próxima.** **Versão (decisão do dono, 2026-10-14):** as plans da fila registram a mudança na subseção `## 8.0.0` de `docs/migracoes.md`; a versão MAJOR é aplicada uma vez, ao final de todas as modificações, no merge para a `main` — nenhuma plan mexe na versão nem cria tag. O `npm run build` e o `cromo-css-real:check` são do revisor; o executor escreve os casos de `browser-tests/`.

> ⚪ **A `plan-120` foi SINTETIZADA e REMOVIDA em 2026-10-24** (revisada por outra sessão; síntese assumida por esta, a pedido do dono). Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **120** | [[03-superficie-publica]] §6.7 (modal com borda e sombra do cartão, `disabled` do autocomplete, `workerSrc` obrigatório no `SarakPDFViewer`, props sem efeito retiradas) · [[13-instalacao-e-atualizacao]] §2.3 (`@tanstack/react-virtual` opcional; 8 peers obrigatórias — a spec ainda dizia 9, corrigido) · [[02-design-engine]] §10.1 (`globalBackgroundPosition`; fundo sem transição na entrada) e §10.14 (faixas de `zIndexSidebar`/`zIndexModal`, pisos de `topbarCollapsedHeight` e `focusRingWidth`) · [[09-temas-e-presets]] §5.3 (a arte de fundo declarada por todo tema) · [[06-painel-de-customizacao-e-preview]] §2 (uma taxonomia de pilares para as duas telas). |
>
> **Ficou de fora:** o lock regenerado no Linux, os casos intermitentes tornados determinísticos e as medições por lote (histórico do Git); `00-contexto` revisado: nada a mudar.

> ⚪ **As `plan-124` e `plan-126` foram SINTETIZADAS e REMOVIDAS em 2026-10-24.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **124** | [[05-cromo-e-slots]] §2.4 (os tokens de identidade das duas barras, as fábricas e a métrica do item que não muda) e §2.2.2 (o padrão de fábrica novo: fonte, navegação e navegação recolhida no ⚙) · [[09-temas-e-presets]] §4.7 (o mesmo padrão nas preferências) e §5.3 (todo tema declara a barra; contraste e diversidade dos eixos da barra) · [[02-design-engine]] §10.6 (o que a barra lê; as fábricas e o `auditor_ghostvars`; o brilho do marcador sem unidade). |
> | **126** | [[03-superficie-publica]] **§6.2.1 (nova)** — a camada de composição de página e as seis peças · [[12-kit-do-consumidor]] §1.1 (os moldes de lista e detalhe copiados das cenas do navegador e travados pelo `guide:check`). |
>
> **Ficou de fora:** a direção visual de cada tema e as medições por rodada (histórico do Git); os nomes de teste com rastro de plan viraram o item 58 do [[00-backlog]]. `00-contexto` revisado: nada a mudar.

> ⚪ **As `plan-121`, `plan-122`, `plan-123`, `plan-125` e `plan-127` foram SINTETIZADAS e REMOVIDAS em 2026-10-24.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **121** | [[05-cromo-e-slots]] §2.4 (`maxContentWidth: fluid` e `resolveMaxContentWidth`) e **§2.1.3 (nova)** — a busca e a paleta como links de verdade, o selo do atalho, a paleta acessível · [[07-responsividade-e-multidispositivo]] §6 (a região mede a si mesma) · [[09-temas-e-presets]] §5.3 (os temas declaram `fluid`) · [[03-superficie-publica]] §6.9 (foco e `aria-describedby` compostos; padding do campo nos dois eixos). |
> | **122** | [[06-painel-de-customizacao-e-preview]] §6 (a prévia mostra o modo que o usuário vê) e §6.2 (lado a lado por limiar de 524 px; empilhado com cada quadro na altura da área; proporção do aparelho pelos tokens), §2.3 (`Aplicar` e o contador) · [[09-temas-e-presets]] §4.7 · [[02-design-engine]] §10.3 (a lista nativa de escolha). |
> | **123** | [[02-design-engine]] §10.3 (papéis de cor de texto, piso de 11 px, degrau de título de cartão) e §10.8 (a ponte do modo claro repinta `text-white` com o corpo) · [[09-temas-e-presets]] §5.3 (os quatro papéis em todo tema e o `config` claro sem papéis). |
> | **125** | [[09-temas-e-presets]] §4.4.2 (o par no cache, o `onLoad` que atualiza o cache, `preferConfigOverCache`, `sarakCreateThemeBootCss`, a porta que pode falhar) · [[03-superficie-publica]] §6.5 · [[12-kit-do-consumidor]] §1.1 (o tema por organização). |
> | **127** | [[09-temas-e-presets]] §5.3 (teto de 15 KB por tema, o porquê e a regra do conteúdo pesado); a §4.3.2 aponta para lá. |
>
> **Ficou de fora:** as medições por rodada, os vereditos e as baterias (histórico do Git); a decisão de 8 → 12 → 15 KB (está em [[09-temas-e-presets]] §5.3 só o número final e o motivo). A `plan-120` está aprovada, mas foi revisada por outra sessão: a síntese dela fica com essa sessão. `00-contexto` revisado: nada a mudar. As `plan-124` e `plan-126` deixaram de depender da `plan-123` (a verdade dela está nas specs fixas acima).

> ⚪ **A `plan-118` foi SINTETIZADA e REMOVIDA em 2026-10-16** (com o anexo `plan-118-catalogo-de-fontes.md`). Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **118** | [[05-build-e-distribuicao]] **§2.2 (nova)** — `dist/fonts/`, o manifesto gerado com um `new URL` literal por arquivo, `fonts:embed` depois do `build:js`, `THIRD-PARTY-FONTS`, o gate `fonts:check` e por que a fonte não vai no CSS · [[10-seguranca-e-acessibilidade]] §3.4 (CSP `font-src 'self'`, Google só com `'google'`, LGPD, validação da fonte do host) · [[09-temas-e-presets]] §4.4.4 (a lista de fontes, o `value` exato, pesos que a família tem, `options.fonts.custom` e `requiresFonts`) · [[12-kit-do-consumidor]] §1.1 (o que o kit ensina sobre fontes) · [[023-fontes-embarcadas-carregadas-sob-demanda]] (o desenho aceito e as três alternativas preteridas). **Ficou de fora:** a medição por família do anexo (vive no histórico do Git e no `fonts:check`, que mede de novo) e o histórico dos lotes. `00-contexto` revisado: nada a mudar. |

> ⚪ **As `plan-110` e `plan-117` foram SINTETIZADAS e REMOVIDAS em 2026-10-19** (com os 19 anexos `plan-110-*.md`; a `plan-117` estava retida pela `plan-110` desde a síntese parcial de 2026-10-16). Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **110** | [[09-temas-e-presets]] **§5.3 (nova)** — o tema embarcado declara todo estético e nenhum funcional, a `contraparte` com o que carrega modo, `texture`/`cardTextureType` sem modo, a trava `theme-completeness:check` com a exceção vazia, o teto de 4,5 KB por tema, os arquétipos apontados no guia e o roteiro `docs/roteiro-de-validacao-dos-temas.md`; §5.2 (a diversidade só com eixos estéticos e a **cobertura do conjunto** como teste, `themeSetCoverage.test.ts`); §7 (o gerador da skill e o que o tema shippado exige); §4.4.4 (`contentAlignment` entre os que saíram) · [[02-design-engine]] **§10.15 (nova)** — estético × funcional e o padrão estético = `sarak-sovereign` (exceto `identityFontFamily`), declarado sem gate · [[04-contrato-de-tokens-e-paridade]] **§2.3 (nova)** — `kind`, `modeDependent`, `usage`, `interactsWith` e o `token-docs:check` com exceção vazia; §2.1 (o total em prosa virou o comando que conta) · [[12-kit-do-consumidor]] §1.1 — o que o kit ensina do cliente ao tema e o mapa "o que a lib já faz" · `00-contexto` §3 (sem contagem fixa de schemas). **Ficou de fora:** o mapa id → conceito → modo nativo (a `09` §5.2 proíbe transcrever a lista; vive no guia, §3.9), as fichas de direção, as medições por tema e as capturas (histórico do Git e galeria do dono). |
> | **117** | [[02-design-engine]] §10.1 (atmosfera de página atrás do conteúdo no modo App, textura animada sem `transform`, arte de fundo com `cover`), §10.3 (`colorDepth`/`colorVariation` chegam ao hover e ao pressionado globais de `button`), §10.5 (saída do modal e da paleta pela curva de `motionEaseIn` e a duração de `motionDurationFast`), §10.6 (`matrixGap`, `sidebarCollapsedWidth`, raio do acordeão, `rangeActiveColor`, `navItemRadius`, `actionGlowShadow*` com `matte`, `switchLabelPosition` só no switch, busca centrada, ícone no `cyberpunk`, a ordem em que a barra de topo cede), §10.10 (`--sarak-on-nav-active`), §10.12 (valor vazio apaga o que o tema anterior escreveu) · [[04-contrato-de-tokens-e-paridade]] §4.1 e [[09-temas-e-presets]] §4.4.4 (`contentAlignment` retirado). A síntese parcial de 2026-10-16 (lotes 1 a 3) já estava em §10.4, §4.1 e §4.4.4. **Ficou de fora:** a correção dos gráficos `radar`/`heatmap` (bug corrigido, sem regra nova) e os números de custo e de medição dos lotes (histórico do Git). `00-contexto` revisado: só a contagem de schemas. |

> ⚪ **A `plan-116` foi SINTETIZADA e REMOVIDA em 2026-10-14** (com o anexo `plan-116-desenho.md`). Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **116** | [[09-temas-e-presets]] §2 obs. 3 (registrar um tema embarcado: id + arquivo + `all.ts` + `loaders.ts` + `themes:catalog`), §4.3 (id inexistente cai no tema padrão no modo pedido), **§4.3.2 (novo)** — o boot só leva o tema padrão, o catálogo leve, a porta de espera, as travas `theme-boot:check`/`boot:measure` e o teto de 3 KB por tema — e **§4.3.3 (novo)** — `composeThemeDesign`: padrões → identidade → `config` do host → tema; §5/§7 e o `00-regras` (o conjunto de tema shippado é `SARAK_ALL_THEMES`); [[02-design-engine]] §3 (a tabela do Provider) e **§3.3 (novo)** — `useThemeReadiness`, `useThemeSeed`, `useDesignSync`; [[03-superficie-publica]] §7.1 (a fronteira lazy dos temas e a API do catálogo; `SARAK_GLOBAL_THEMES`/`sarakGetThemePreset` saíram); [[06-painel-de-customizacao-e-preview]] §2 (a galeria lista o catálogo leve e a prévia compõe sem herdar); o porquê e as alternativas: [[022-tema-sob-demanda]] (nasceu na execução). **Ficou de fora:** o desenho do lote 0 (medição e alternativas A/C — estão no ADR) e a versão MAJOR, aplicada no merge para a `main`. |
>
> ⚪ **A `plan-115` foi SINTETIZADA e REMOVIDA em 2026-10-14** (com o anexo `plan-115-residuo-da-reauditoria.md`). Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **115** | [[02-design-engine]] §9.1 (o aperto do botão cede; âncoras de cartão; `bg-theme-card` só cor), §10.2 (material e moldura em `_card-materials.css`), §10.6 (os leitores novos, `neumorphism`, o modo eco como classe do consumidor), §10.8 (o que fica `!important`; o injetor do modo claro), **§10.12 a §10.14 (novas)** — escrita sem disputa de canal e limpeza na troca e ao desmontar; os nomes do `@theme` valem no escopo do rascunho, um dono para `--color-theme-title`, as classes de raio na camada final; a escada de camadas por token e a sombra do tema nas sobreposições · [[06-painel-de-customizacao-e-preview]] §3 (descrição em todo ramo; campo numérico; cor resolvida e alfa que não perde o vínculo) · [[09-temas-e-presets]] §6.6 (grade do `step`), §6.7 (texto misturado, contrapartes), **§6.8 (nova)** — o catálogo diz o que o schema diz · [[00-regras-e-invariantes]] R4 (paridade de valor e tipo), R41 a R44 (os escopos ampliados e o `channel-dispute`) · [[01-gates-e-baseline]] §2.2 e §2.2.1. Ficou de fora: a herança na troca de tema (critério da `plan-116`), as contrapartes incompletas (`plan-110`), o vocabulário de forma sem token (`00-backlog` item 32) |

> ⚪ **A `plan-114` foi SINTETIZADA e REMOVIDA em 2026-10-13** (com o anexo `plan-114-achados-da-verificacao.md`). Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **114** | [[02-design-engine]] **§10.8 a §10.11 (novas)** — cascata (o padrão do cartão na camada que cede, sem `!important`), uma variável com um dono (mestre + exceção por `exceptionOf`, reserva = padrão, Bezier com `--`), tintas e texto sobre cor sólida por contraste (`--sarak-on-*`), componente que lê o próprio token · [[06-painel-de-customizacao-e-preview]] §3 — controles por tipo (slider responsivo, `select` grava o valor, unidade declarada, cor com alfa, `ExceptionRelation`) · [[09-temas-e-presets]] §4.4.4 (intenções e tokens que saíram), **§6.6 e §6.7 (novas)** — contrato numérico acusado, contraste dos pares desenhados, a primária como cor de texto · [[10-seguranca-e-acessibilidade]] §2.1d — nenhum valor de cor busca recurso · [[00-regras-e-invariantes]] **R41 a R44 (novas)**, R40 (o painel não é leitor), R31 e a contagem · [[01-gates-e-baseline]] §2.2 e §2.2.1 (`css-important`, `variable-contract`, `fixed-translucent`, `panel-contract`) · `00-contexto` §2. Ficou de fora: o resíduo da re-auditoria de fechamento — promovido à `plan-115` |

> ⚪ **As `plan-111`, `plan-112` e `plan-113` foram SINTETIZADAS e REMOVIDAS em 2026-10-12.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **111** | [[02-design-engine]] **§10 (nova)** — gradiente de fundo, tom, ruído único, materiais, geometria e cor da sombra, texturas na cor de textura · [[03-superficie-publica]] §6.8 — paleta categórica derivada das quatro cores de marca, sem cor de status · [[09-temas-e-presets]] §4.4.3 e **§4.4.4 (nova)** — fonte é valor de `THEME_FONTS`, URL derivada da lista; opções e tokens que saíram · [[00-regras-e-invariantes]] **R40 (nova)** e §1.3/§4 · [[01-gates-e-baseline]] §2.2 e §2.2.1 (`token-reader:check`) · `00-contexto` §2 (a regra que um agente viola sem perceber). Ficou de fora: nada |
> | **112** | [[02-design-engine]] §10 — moldura (`borderType`), direção e camadas da sombra, `--dynamic-shadow`, `colorDepth`/`colorVariation`, vidro do cartão e a regra do `backdrop-filter` sozinho (§10.7) · [[09-temas-e-presets]] §4.4.4 — os 7 tokens fundidos · R40 — escopo no schema inteiro. Ficou de fora: nada |
> | **113** | [[02-design-engine]] §10 — hover só em cartão interativo, família `motion*`, componentes que leem tokens próprios, leitor declarado (`@sarak-token-reader`) · [[09-temas-e-presets]] §4.4.4 — os tokens que saíram ou se fundiram · R40 — exceção vazia, nome ancorado · [[01-gates-e-baseline]] §2.2. Ficou de fora: as variáveis com dois donos e o que a verificação completa encontrar — promovidos à `plan-114` |

> ⚪ **A `plan-109` foi SINTETIZADA e REMOVIDA em 2026-10-11.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **109** | 🆕 [[021-navegacao-na-base-do-celular]] — barra na base × gaveta, com as alternativas e o custo de cada · [[05-cromo-e-slots]] §2.3 (a navegação do celular pelo `mobileNavigationStyle`: barra na base até 5 itens, irmã do conteúdo, área segura e alvo de toque; drawer acima) · [[07-responsividade-e-multidispositivo]] §5 (linha do `SarakAppChrome`) · `adr/README.md`. O `dock` saiu do schema e do catálogo. Ficou de fora: o escopo do `chrome-token-parity`, que não varre `global.ts` (`00-backlog` item 22), e o comentário do `SarakShellNav` que cita `dock` (item 31) |

> ⚪ **A `plan-107` foi SINTETIZADA e REMOVIDA em 2026-10-11.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **107** | [[07-responsividade-e-multidispositivo]] §5 — duas linhas novas na tabela do que adapta sozinho: todo acionável da lib com área tocável ≥ o token `touchTargetMin` com ponteiro de dedo (e a ponte `--sarak-touch-target-active` do Gantt), todo campo ≥ 16 px · [[10-seguranca-e-acessibilidade]] **§2.4e (nova)** — movimento reduzido em todo o documento (token e sistema, `MotionConfig`), tooltip por toque, teclado de busca. **Divergências corrigidas na mesma ação:** a `10` §2.4d dizia que a auditoria de contraste não existe, a lacuna 5.2 que o gate não foi construído e a 5.7 citava um teste removido. Ficou de fora: o chip do calendário em tablet e os `input` de checkbox/radio/range fora da regra do alvo (achados do executor, sem regra que os exija) |

> ⚪ **As `plan-105`, `plan-106` e `plan-108` foram SINTETIZADAS e REMOVIDAS em 2026-10-10.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **105** | [[03-superficie-publica]] §6.9 — o controle que recebe o foco tem o nome do `label`: `<label htmlFor>` quando há elemento rotulável, `aria-labelledby` quando não há, com os átomos de cada caso. Ficou de fora: nada (os textos traduzidos já estavam na §6.9; o item 19 do backlog saiu ao promover) |
> | **106** | [[09-temas-e-presets]] §4.7 — `defaultColorMode` do host (`system` segue o SO), nunca gravado, ignorado sem a preferência oferecida; preferência só é gravada quando o usuário escolhe · [[05-cromo-e-slots]] §1 — as chaves `fontSize`, `navigationStyle` e `language` de `widgets`, como teto. Ficou de fora: nada |
> | **108** | [[03-superficie-publica]] §6.3 — falha de recarregamento não apaga a tela, horário da leitura e "desatualizado", `updatedAt` · §6.3.1 — dígitos tabulares no `SarakValue` e no `SarakStats`; o `SarakBadge` de status com forma, rótulo, token de status e texto escuro na variante sólida. Ficou de fora: o limite do texto escuro com cor de status escura de tema do consumidor (registrado no veredito; não é regra) |

> ⚪ **A `plan-104` foi SINTETIZADA e REMOVIDA em 2026-10-10.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **104** | [[03-superficie-publica]] §6.3.1 (o `SarakDataTable` e o `SarakDataGrid` exigem `<Suspense>` de quem os usa; a implementação não é nome público) e §7.1 (a regra: fronteira só vale se o `Impl` não for nome do barril, com a medição do `dist/` e o teste que a trava). Ficou de fora: as notas consolidadas em `docs/migracoes.md` (doc do consumidor, não spec); o `@tanstack/react-virtual` agora só é importado sob demanda e continua peer obrigatória — `00-backlog` item 9 |

> ⚪ **A `plan-103` foi SINTETIZADA e REMOVIDA em 2026-10-09.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **103** | [[03-superficie-publica]] **§6.11 (nova)** — `SarakCalendar` (eventos de vários dias, mês controlado ou não, teclado em grade, "+N", ponto no contêiner estreito) e `SarakGantt` (casca própria, escalas, lista e cabeçalho presos, dependências término→início, altura do host, contraste do título e marcador de hoje em qualquer tema), os tons comuns e os limites declarados (500 tarefas, sem arrastar, sem horas, sem fuso); linha `DataDisplay` da §6 · [[11-testes-e-cobertura]] §7.3 — os arquivos de `browser-tests/` passam a ser listados pelo comando, e a família "visões de projeto" entra. Ficou de fora: nada (o Gantt já tinha o [[020-gantt-casca-propria]]) |

> ⚪ **As `plan-91` e `plan-102` foram SINTETIZADAS e REMOVIDAS em 2026-10-09.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **91** | [[03-superficie-publica]] §6.3 (sem `data` nem `load`, nenhum template busca nem fica preso em carregamento) · tabela da §6, linha `Cards` (o cartão composto não lê os tokens de direção e alinhamento) · **§6.9 (nova)** — o erro de campo com uma forma só (`SarakFieldError`, `role="alert"`, `aria-describedby`, `aria-invalid`) nos nove átomos, o `label` do select, os dois ícones do `SarakInput`, os rótulos acessíveis pelo i18n. Ficou de fora: o item 10 (worker do PDF) — `00-backlog` item 18, decisão do dono; os textos fixos restantes — item 19 |
> | **102** | **[[019-arrastar-e-soltar-do-kanban]] (novo)** — `@dnd-kit` como peer opcional atrás do adaptador `useKanbanDrag`, com as três alternativas medidas, a escolha pelo risco e o gatilho de reavaliação · [[03-superficie-publica]] **§6.10 (nova)** — o contrato de `onCardMove` (índice de soltura e vizinhos; nada no mesmo lugar), toque e teclado, cartão padrão, eventos opcionais, layout, os quatro blocos do detalhe do cartão; linha `DataDisplay` da §6; §7.1 (já registrado) · [[13-instalacao-e-atualizacao]] §2 (as duas peers opcionais; a contagem de peers passa ao comando que conta) · `adr/README.md`. Ficou de fora: **a medição em aparelho e em navegador real** do quadro — por decisão do dono, ela só acontece no primeiro importador atualizado com a 8.0.0 (`00-backlog` item 20); falhou, o ADR-019 se reabre |

> ⚪ **A `plan-90` foi SINTETIZADA e REMOVIDA em 2026-10-09.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **90** | [[02-design-engine]] §9.1 — o `body` mora num lugar só (`_elements.css`) e cede à classe, e sai de *"o que ainda não cede"* (fica só o `background-color !important` dele); **regra nova:** a lib alcança cartão por âncora explícita (`.sarak-card`, `.card`, `.bg-theme-card`), nunca por substring de nome de classe; custom property nunca referencia a si mesma, e a reserva vale sem o engine; o spec de navegador novo · [[11-testes-e-cobertura]] §7.3 — os dois arquivos de `browser-tests/`, as famílias novas (cascata sob textura, render sem Provider, `body`, estilo inline dos átomos, seta do select, busca do painel) e o que a medição não vê (latência de chunk). Ficou de fora: as notas de migração da 8.0.0 continuam com classificação abaixo de MAJOR em `docs/migracoes.md` (correção pela via direta, pendente) |

> ⚪ **As `plan-98`, `plan-100` e `plan-101` foram SINTETIZADAS e REMOVIDAS em 2026-10-09.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **98** | [[03-superficie-publica]] **§6.7 (nova)** — `useOverlay().confirm()` com `Promise<boolean>` (`false` em cancelar, Esc, troca de overlay e desmontagem; inerte fora do Provider), `SarakModal` com cinco tamanhos por token, `SarakEmptyState` com título/descrição/ação/ícone, `SarakProgress` (limiares, indeterminado, `progressbar`), toast com título e ação (mínimo de 5 s). Ficou de fora: nada |
> | **100** | [[06-painel-de-customizacao-e-preview]] **§2.3 (nova)** — o caminho escolher/ajustar/aplicar, "Começar de um tema", a Galeria de estilos sob demanda, a barra de ações (`Aplicar (N)` como porta única, Descartar global e por pilar, Exportar, Desfazer) e o menu Avançado · §3 (selo de dispositivo; rótulos ≥ 12 px) · §4 (toda porta que escolhe tema só altera o rascunho) · §4.2 (o desfazer na barra de ações) · §6.2 (barra do preview; empilhado pela altura do contêiner) · **§6.6 (nova)** (pilar ↔ tela em dois gestos; seis telas e "Mais telas") · §11. Ficou de fora: a medição do painel em navegador real (não há caso em `browser-tests/`; é da `plan-90`) |
> | **101** | [[03-superficie-publica]] **§6.8 (nova)** — o motor de gráficos: tema e paleta categórica, `type` opcional, várias séries, os 17 formatos (com `waterfall`, `sankey` e `calendar`), estado vazio e ARIA, `recharts` como alternativa limitada, decisão de não trocar de biblioteca · [[09-temas-e-presets]] §4.4.3 e §10 (os sete tokens de gráfico têm consumidor). Ficou de fora: nada |
>
> Na mesma ação, por divergência que o HEAD desmente: [[03-superficie-publica]] §7.1 (o `SarakKanban` passou a ser
> lazy, com `@dnd-kit` como peer opcional — a síntese completa da `plan-102` espera o veredito final dela);
> [[06-painel-de-customizacao-e-preview]] §1 (`SarakCustomizationPanel`, nome do barril) e §6.2
> (`SarakDeviceProvider`); [[00-contexto]] §4 (linhas para o painel e para tradução).

> ⚪ **As `plan-89` e `plan-97` foram SINTETIZADAS e REMOVIDAS em 2026-10-08.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **89** | [[05-cromo-e-slots]] §2.2 (o slot `secondaryContent`: vista dividida por container query da região, 1024 px; `@container` só com a vista ativa) e §2.4 (`maxContentWidth`, `layoutDensity` com `comfortable` como identidade, `isSplitViewEnabled`; `ORPHAN_TOKENS` vazia) · [[01-gates-e-baseline]] §2.2 e §9.6 (a lista de órfãos zerou) · [[11-testes-e-cobertura]] §7.3 (a medição de navegador cobre token de cromo por recorte nomeado; sai do que ela não vê) · [[07-responsividade-e-multidispositivo]] (o modo do cromo segue a janela, a vista dividida segue a região). Ficou de fora: nada |
> | **97** | [[03-superficie-publica]] **§6.3.1 (nova)** — tabela semântica com `render`/`align`/`onRowClick` e três estados (também nos cartões do celular), grade com `rowHeight` variável, paginação com resumo, os quatro formatadores públicos, `SarakValue` com cor por sinal pelos tokens de status, métrica completa. Ficou de fora: nada |

> ⚪ **As `plan-96` e `plan-99` foram SINTETIZADAS e REMOVIDAS em 2026-10-07.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **96** | [[03-superficie-publica]] §6.3 **reescrita** — o dado vem do host: `data` ou `load`, `SarakForm` por `onSubmit`, `SarakChat` por `onSend`/`loadModels`, sem controle sem callback, sem suposição de produto sobre o dado, gráficos só com o dado do host · [[10-seguranca-e-acessibilidade]] §3.1 (login-only por padrão, cadastro/MFA/social opt-in, rótulos por `labels`, `autoComplete` do navegador, `errorVariant`; o aviso de que o gate de autenticação não existia saiu, porque existe e varre todo `src/`) e §3.2 (a lib não faz rede; `axios` não é peer) · [[08-identidade-do-host-e-zero-marca]] §8 — conceito de produto também é marca · [[00-regras-e-invariantes]] R32 (exemplo, escopo do gate e o que ele não vê) · [[13-instalacao-e-atualizacao]] §2.3 e [[05-build-e-distribuicao]] §2.1/§4 — 18 peers, 9 obrigatórias (destino que a plan não declarou e o diff exigiu). **Registrado no [[00-backlog]]:** item 11, nenhum gate impede rede nova em `src/`. A nota MAJOR já está em `docs/migracoes.md`, seção 8.0.0 |
> | **99** | [[06-painel-de-customizacao-e-preview]] §2.1 **reescrita** — Impacto × Essencial × Completo, o campo `visualImpact` no catálogo e por que `importance` não serve; **§2.2 (nova)** — a busca por sentido (`searchTokens`: o que indexa, como casa, a ordem com o conceito forte e a densidade, o caminho `Pilar › Seção`, o limite do dicionário); §11 (os testes da busca e dos três modos). Ficou de fora: nada |

> ⚪ **A `plan-95` foi SINTETIZADA e REMOVIDA em 2026-10-06.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **95** | [[03-superficie-publica]] §6.2 **reescrita** — todo ícone passa pelo `SarakIcon`: nome curado, nome registrado (`sarakRegisterIcons`) ou elemento; família, peso e espessura do tema valem para todos; nome desconhecido desenha `AlertCircle` com aviso único; marca chega por `icon` no `SarakSocialButton`; o painel de autoria fica fora · [[00-regras-e-invariantes]] **R39 (nova)** — a regra, o gate `icon-port:check` e o vão; §1.3 (38 → 39 regras, ⚠️ 12 → 13), §4 e §4.1 · [[09-temas-e-presets]] §4.2 — ícone é token como os outros, `emojiSet` deixou de ser chave · [[01-gates-e-baseline]] §2.2 e §2.2.1 · [[05-build-e-distribuicao]] §2 (o gate na fase 3). **Divergência corrigida na mesma ação:** a **R26** dizia que o consumidor só escreve os nomes curados (agora ele registra os seus) e citava `ICON_NAMES`. A nota MAJOR já estava em `docs/migracoes.md`, seção 8.0.0. Ficou de fora: o rótulo `R18` com que o Anel 1 do `pre-commit` anuncia o gate novo (código; tarefa direta despachada junto) |

> ⚪ **As `plan-92` e `plan-88` foram SINTETIZADAS e REMOVIDAS em 2026-10-05.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **92** | [[05-build-e-distribuicao]] §2 (o pipeline em **fases**, com a ordem exata apontada para o script `build`: a tabela de dez etapas estava defasada), §4 (peer obrigatória × opcional, `engines.node`) e §6 (o **selo de build**: fonte única da tríade pelo `--prepare`, os dois `buildInfo.ts` gerados, o atributo `data-sarak-build-info` no `<style>` da lib ou na `.sarak-scope`, e o que o `build-info:check` confere) · [[03-superficie-publica]] **§6.6 (nova)** — `SARAK_BUILD_INFO` · [[03-versionamento-e-release]] §6 — o gancho `version` leva os dois arquivos do selo ao commit da tag · [[13-instalacao-e-atualizacao]] §2.3, §9.1 e §10 e [[12-kit-do-consumidor]] (modo "apontar", topologias, `kitStamp`, `migracoes.md` no kit, `tokens.cssVars` só com o que a engine emite, `--theme-*` internas) — **escritos durante a execução e adotados no veredito do lote 2** como síntese antecipada; conferidos de novo agora · [[00-contexto]] §4 e §8 — **três** camadas de cache, e o selo como o que diz em qual delas se está. Ficou de fora, de propósito: as 10 variáveis `--sarak-*` que o ERP consome e a lib não emite (são da plan de atualização do ERP) e a `--sarak-font-size` do CSS estático (no [[00-backlog]]) |
> | **88** | [[01-gates-e-baseline]] §2.2 (`plan-index:check` com as referências da §4; `kit-names:check` novo; `class-merge` com a porta única; `trail-citation` com *veredito d…*), §2.2.1, §2.3 (a ordem do `build` aponta para o `package.json`), §3 (contraste: 0 pulados) e **§9.8 (nova)** — os seis alcances, com o que cada gate continua sem ver · [[00-regras-e-invariantes]] R23 (dois alcances além do kit do mantenedor), R31 (toda cadeia termina em `colorBgBody`; sai "25 pares pulados"; `SARAK_GLOBAL_THEMES`), R35 (porta única do merge) e R36 (o padrão de veredito) · [[09-temas-e-presets]] §6.5 · [[15-divida-conhecida]] — achado **23** fechado (§6), achado **18** reduzido ao par de status. **Divergências corrigidas na mesma ação:** `GLOBAL_THEMES`/`THEME_PRESET_IDS` → `SARAK_*` em [[09-temas-e-presets]] e [[00-regras-e-invariantes]]; R31 dizia que o fundo de status nunca é emitido, e é. Ficou de fora: o cabeçalho do `verify_contrast.ts` que afirma o mesmo falso (é código — item **2** do [[00-backlog]]) |

> ⚪ **A `plan-94` foi SINTETIZADA e REMOVIDA em 2026-10-05.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **94** | 🆕 [[018-um-cromo-so-e-o-consumidor-e-dono-das-rotas]] — a lib não é host; **substitui só o recorte do [[005-modelo-modulos-plugin-e-apps-separados]]** que fazia da lib o host (o 005 passa a `🔴 Substituído`, e o modo "ui-kit + central" dele continua vigente) · [[01-forma-do-produto-e-modos-de-consumo]] §2, §2.1, §4 (**um** modo de consumo; sai o §4.1 do Shell-host) · [[05-cromo-e-slots]] §1, §2.1 e **§2.1.2 (nova — o item de navegação é um link de verdade)**, §2.2.1 (os oito widgets nascem montados; o que depende do consumidor aparece desabilitado, com rótulo de estado e aviso único), **§2.2.2 (a composição da barra é do sistema, nunca do tema; padrão `pinned`)**, §2.4 (todo token tem consumidor no cromo; `hidden` da busca na sidebar saiu), §2.4.1 (gate com um grupo), §9 · [[06-painel-de-customizacao-e-preview]] **§2.1.1 (nova — a seção "Composição da Barra", visível no Essencial)** e **§6.2.2 (nova — o preview desenha o cromo real)** · [[00-contexto]] §1, §3 e a tabela de roteamento · **04-shell-e-discovery retirada** (o arquivo saiu) · varredura das menções vivas ao host em [[03-superficie-publica]] (a diferença kit × gate passou de 6 para **3**), [[00-mapa-do-modulo]] (contagens refeitas), [[07-responsividade-e-multidispositivo]], [[08-identidade-do-host-e-zero-marca]], [[10-seguranca-e-acessibilidade]] §3.3 ("a lib nunca escreve na URL" voltou a ser verdade), [[11-testes-e-cobertura]], [[13-instalacao-e-atualizacao]] (o starter gera `App.tsx`) e [[01-gates-e-baseline]]. Ficou de fora, de propósito: as tabelas históricas (versões em `03-versionamento`, achados em `15-divida-conhecida`) e os ADRs 001, 002, 003, 006, 007, 009 e 014, que registram o que se sabia na época. **Dívida registrada no [[00-backlog]]:** a opção `dock` do token `navigationStyle` continua oferecida pelo schema e nenhum cromo a implementa. A mudança é **MAJOR** (`8.0.0`): 22 nomes saem do barril e o modelo de usuário do cromo é `{ name, role?, avatarUrl?, email? }` |

> ⚪ **A `plan-93` foi SINTETIZADA e REMOVIDA em 2026-10-04.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **93** | 🆕 [[017-porta-de-apagar-tema-simetrica-a-de-escrever]] — a porta de apagar; **substitui só o recorte do [[011-tema-salvo-por-uma-porta-de-escrita]]** que dizia que ela não existe (o 011 passa a `🔴 Substituído`, e o resto dele continua vigente) · [[09-temas-e-presets]] §4.3 (a ordem do tema resolvido no boot: prop controlada, par salvo, `initialTheme`), §4.4.1 (trocar `tenantId` recarrega), §4.4.2 (a porta entrega **e recebe** o par; a lib não grava sem mudança; todo caminho que aplica anuncia o id antes de gravar) e §4.6 (a porta de apagar) · [[03-superficie-publica]] **§6.5 (nova)** — o contrato de tipo do Provider para quem persiste. Ficou de fora, de propósito: os três achados do `audit` que o baseline já carrega. **Efeito colateral registrado:** a `plan-94` reservava o ADR **017** e passou a reservar o **018**. A mudança de tipo de `customThemes`/`allThemes` e o `deleteTheme` obrigatório fazem da próxima release candidata a **MAJOR** |

> ⚪ **A `plan-87` foi SINTETIZADA e REMOVIDA em 2026-10-03.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **87** | [[00-regras-e-invariantes]] **R38 (nova)** — a regra, o gate e o vão; §1.3 (37 → 38 regras, ⚠️ 11 → 12), §4 e §4.1 · [[01-gates-e-baseline]] §2.2 e §2.2.1 (o gate no catálogo e na tabela de onde roda) e §9.4 (a convenção `§7.3` deixou de valer para os prompts) · [[02-enforcement-por-commit]] **§2.0 (nova)** — a trava como primeiro passo dos dois hooks, de qualquer branch · [[17-contrato-de-operacao-git]] §2.0 — a porta da autorização tem forma mecânica · [[00-contexto]] §7. Os prompts, o molde e este índice foram editados pela própria execução. Ficou de fora, de propósito: a afirmação de que o commit pela UI do VS Code não dispara a trava (não foi medida; está no [[00-backlog]]) e as cinco citações de `[[00-prompt-revisor]] §7.4` por cabeçalho, que continuam válidas |

> ⚪ **A `plan-86` foi SINTETIZADA e REMOVIDA em 2026-10-02.** Destino demonstrado:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **86** | [[11-testes-e-cobertura]] §3.5 (*suíte verde* é `npx vitest run` sem flag; a intermitência era **contenção entre workers**, 15 execuções seguidas verdes), §5 (`maxWorkers: 4` e `exclude` de `.claude/**`, com o motivo) e §7.3 (harness de navegador buildado **uma vez**, no `globalSetup`, um worker) · [[15-divida-conhecida]] — achados **44** e **47** fecharam (§6), e o **43** deixou de depender do 44 · [[16-integracao-continua]] §4.3 — custo do `cromo-css-real` remedido (69–83 s; 37–47 s nos 22 casos). Ficou de fora, de propósito: o piso de cobertura (decisão do achado 43) |

> 🔵 **O [[00-backlog]] zerou em 2026-10-02: os 34 itens foram conferidos contra o código e promovidos pelo
> dono, agrupados por causa comum.** Nenhum deixou de valer. **Destino demonstrado** de cada linha removida
> de lá, como a [[00-contexto]] §5 exige:
>
> | Itens do backlog | Para onde foram |
> |---|---|
> | 5 · 12 | `plan-86` — paralelismo sem teto nos dois runners |
> | 1 · 9 · 10 · 11 · 31 · 32 · 35 | `plan-87` — regra de processo que só existia em prosa |
> | 16 · 25 · 26 · 27 · 34 | `plan-88` — gate que mede menos que a regra |
> | 7 · 13 · 24 · 30 | `plan-89` — token de cromo sem efeito ou sem medição |
> | 3 · 4 · 6 · 20 · 28 · 29 | `plan-90` — CSS que o `jsdom` não vê |
> | 18 · 19 · 21 · 23 · 36 · 37 | `plan-91` — a superfície promete e não entrega |
> | 22 | `plan-93` — o par design + id do tema fecha o ciclo (movido da `plan-91` em 2026-10-03, com a análise dos consumidores) |
> | 17 | `plan-92` — nada diz qual build o navegador executa |
> | 15 | [[10-seguranca-e-acessibilidade]] §2.1 — limite declarado do predicado de mídia; não é defeito |
> | 8 | [[15-divida-conhecida]] — achado **57** (o padrão sem fronteira de palavra, demanda do ecossistema) e achado **54** (o modo de leitura do Anel 0) |
>
> **A ordem da fila não é a do número:** a `plan-92` vem em terceiro porque a etapa seguinte do repositório
> — validar a lib nos sistemas que a aplicam — começa pela pergunta que ela responde. **`plan-89` → `plan-90`
> → `plan-91` são sequenciais** (as duas primeiras estendem os mesmos arquivos de `browser-tests/`; as duas
> últimas tocam `SarakSelect.tsx`), e a `plan-89` espera a `plan-86`, que estabiliza o runner de navegador.

> ⚪ **As `plan-85` e `plan-84` foram SINTETIZADAS e REMOVIDAS em 2026-09-27, e as `plan-83` e `plan-80` em 2026-09-30 A `plan-82` fechou a fila em 2026-10-02.** O arquivo saiu; a verdade delas vive nas specs
> fixas, e o rastro de execução no Git — `git log --diff-filter=D -- specs/plan/` a recupera. **Destino
> demonstrado**, como a [[00-contexto]] §5 exige de toda remoção:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **85** | [[05-cromo-e-slots]] §2.4 e §2.4.1 — o respiro do conteúdo por token, nos quatro lados e nos dois modos · o escopo do gate em **dois** schemas, sem lista fechada · e a regra nova: **CSS global não é consumo do cromo** |
> | | [[01-gates-e-baseline]] §2.2 e §2.2.1 — o `chrome-token-parity:check` entrou no catálogo e na tabela de onde cada gate roda, o que **fechou o item 2 do [[00-backlog]]** · **§9.6 (nova)** — os dois vãos que fecharam e os quatro limites que continuam declarados |
> | **84** | [[05-cromo-e-slots]] **§5 reescrita** — a raiz do cromo tem altura de janela e contém o excedente · **§5.1 (nova)** — o contrato de rolagem: o documento não rola, o painel de conteúdo rola, o `<nav>` da barra lateral rola por dentro, e as faixas ficam no lugar |
> | **83** | [[03-superficie-publica]] **§6.4 (nova)** — o contrato de valor dos átomos de escolha: `checked` de quem chama governa, `defaultChecked` semeia, a pele é o valor efetivo — e o `SarakSwitch` é a exceção, sempre controlado |
> | **80** | [[09-temas-e-presets]] §2.1 (a isenção de `contraparte` acabou), §4.3 (id de tema que sumiu → referência do modo + um `warn`), §5.2 (a tabela 18→23 sai; fica a relação e a fonte viva) e §7 (o que um tema shippado exige) · [[05-cromo-e-slots]] §2.4 — **duas** varreduras de realce: ativo e hover, este nos dois modos |
> | **82** | [[03-superficie-publica]] **§4.3 (nova)** — a convenção de prefixo por espécie de nome, a allowlist com motivo e autolimpeza, e os três limites do gate · [[00-regras-e-invariantes]] **R37** + a linha do inventário da §4.1 · [[01-gates-e-baseline]] §2.2 e §2.2.1 (o `prefix:check` roda no `build`, não no `pre-commit`) e **§9.7 (nova)** — o vão de origem do dado |

> **A ordem da coluna `#` não é a ordem do número da plan** — e isso é a feature, não um erro. Numeração é
> identidade; a coluna `#` é o plano.
>
> 🔴 **A leva 28–50 foi SINTETIZADA e removida em 2026-08-15**, e o texto que explicava a ordem dela saiu
> junto. Destino demonstrado, como manda [[00-contexto]] §5: as decisões viraram spec fixa (a camada 3 e
> suas quatro regras em `07-responsividade`, o contrato de persistência em `09-temas-e-presets`, as duas
> camadas de cache em `13-instalacao-e-atualizacao`, os gates novos em `01-gates-e-baseline`), e o rastro de
> execução vive no Git — `git log --diff-filter=D -- specs/plan/` recupera qualquer uma. **Arquivo e prosa
> saem juntos**: manter o texto apontando para plans removidas produziria ponteiro morto em spec, que a
> **R23** proíbe (é a mesma razão pela qual a §4 esvaziou).
>
> **A síntese de 2026-08-15 fechou TODAS as 21 aprovadas** — inclusive as quatro que dependiam de
> `15-divida-conhecida.md`, a mais delicada da leva: cinco achados saíram da §3.1 para a §6 **com o motivo
> de cada um** (três *corrigidos*, dois por *não se reproduzirem* — distinção que um "fechado" genérico
> apagaria), dois achados novos foram numerados (**41** e **42**), e a spec passou a afirmar a **relação**
> — todo número em exatamente uma seção — em vez de um total que envelhece no dia seguinte.
>
> ⚪ **As plans 51, 48, 46 e 11 foram SINTETIZADAS e REMOVIDAS em 2026-08-18.** Os arquivos saíram; a
> verdade delas vive nas specs fixas, e o rastro de execução no Git — `git log --diff-filter=D -- specs/plan/`
> recupera qualquer uma. **Esta tabela é o destino demonstrado** que a [[00-contexto]] §5 exige de toda
> remoção:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **51** | [[03-versionamento-e-release]] §6 — o gancho `version` regenera os **três** kits · [[14-artefatos-do-mantenedor]] §5 |
> | **48** | [[07-responsividade-e-multidispositivo]] §2.1 e §5 — o token `layoutGridMinCell` · [[04-contrato-de-tokens-e-paridade]] (paridade **423**, estruturais **18**) · [[01-gates-e-baseline]] §3 |
> | **46** | [[11-testes-e-cobertura]] §3.5 — o que *"suíte verde"* significa, com os tetos **por base** · [[15-divida-conhecida]] achado **44** |
> | **11** | [[11-testes-e-cobertura]] §7 — a ausência declarada · [[15-divida-conhecida]] achado **45** · **R24 → ⚠️** em [[00-regras-e-invariantes]] |
>
> ⚪ **As plans 52, 05, 10, 53 e 54 foram SINTETIZADAS e REMOVIDAS em 2026-08-19** — o ciclo do pipeline,
> inteiro. **Destino demonstrado**, como a [[00-contexto]] §5 exige de toda remoção:
>
> | Plan | Onde a verdade dela está agora |
> |---|---|
> | **52** | [[02-enforcement-por-commit]] §2.2.1 (o kit com gatilho próprio) e §3.1 (custo remedido) · [[01-gates-e-baseline]] §2.2.1 · [[11-testes-e-cobertura]] §5.1 (ambiente por arquivo, **−40,2%**) · [[14-artefatos-do-mantenedor]] §5 · achados **46** e **47** |
> | **05** | 🆕 [[16-integracao-continua]] — **a spec nasceu desta plan** · [[02-enforcement-por-commit]] §4.3.1 e §9 · [[03-versionamento-e-release]] §6.0 · [[15-divida-conhecida]] §3.4 (**categoria nova**) e achados **48**, **50**–**54**, **56** |
> | **10** | [[13-instalacao-e-atualizacao]] §5.3 e §9.4 — o `sarak-ui update` e o `^` que sumia duas vezes no Windows · achados **49** e **55** |
> | **53** | [[03-versionamento-e-release]] §3.1 (12 tags, 6 majors), §5.1 e §5.2 — os dois gates e **a assimetria** · [[01-gates-e-baseline]] §2.2 |
> | **54** | 🆕 [[17-contrato-de-operacao-git]] — **a spec nasceu desta plan** · [[00-contexto]] §4 e §7 |
>
> ⚠️ **Uma coisa mudou de significado ao ser transportada, e fica registrada aqui porque a plan sumiu.** A
> `plan-53` afirmava que a obrigação de `docs/migracoes.md` fora *"pulada 3×"*. **Não foi.** As notas dos três
> majors **estavam escritas**; faltava o **número da versão no título**, porque o leitor que exige esse
> formato nasceu dias depois delas. Sintetizar a alegação teria posto uma acusação falsa numa spec fixa — a
> [[03-versionamento-e-release]] §5.1 registra o fato correto.
>
> 🔎 **A fila esvaziou pela primeira vez em 2026-08-19, e isso expôs um defeito** que nenhum estado anterior
> alcançava: `scripts/generate-plan-index.mjs` **estourava** com `ENOENT` quando `specs/plan/` deixava de
> existir (o git remove diretório que esvazia). O diretório foi preservado com um `.gitkeep`; **tornar o
> gerador tolerante à ausência é conserto de código, e não é do revisor** — segue como decisão do dono.
>
> *(Registro datado. Consulte a tabela acima para o estado corrente da fila — prosa que afirma estado
> envelhece no dia seguinte, e é o padrão que [[15-divida-conhecida]] §3.3 cataloga.)*

> **Tarefa que não é plan não aparece nesta tabela.** As de **via direta** — instrução completa, sem
> arquivo de plan — estão na **§6**, com os prompts guardados em `plan/prompts/`.

# 2. Legenda de status

| Status | Significado | Quem move para cá |
|---|---|---|
| 🔴 A executar | Spec escrita. Aguarda a **sua vez na fila** — não é autorização para começar (§5). | revisor (ao criar) |
| 🟡 Em execução | Executor trabalhando. | revisor (ao entregar o prompt de execução para despacho) |
| 🟠 Em revisão | Execução concluída no worktree, aguardando veredito. | executor (ao entregar) |
| 🔵 Em correção | Reprovada. Prompt de correção emitido, executor refazendo. | revisor (ao reprovar) |
| 🟢 Aprovada | Verificada pelo revisor. Pronta para o usuário commitar. | revisor (ao aprovar) |
| ⚪ Sintetizada | Já absorvida nas specs fixas pelo **revisor**, autorizado pelo usuário ([[00-prompt-revisor]] §7.4). Estado **transitório**: a plan **sai do disco** e a linha sai daqui, na mesma ação. | revisor (na síntese) |
| ⛔ Bloqueada | Impedida por dependência externa/decisão pendente. **Exige motivo** na coluna Objetivo. | revisor |

> Um status só avança na ordem `🔴 → 🟡 → 🟠 → (🔵 ⇄ 🟠) → 🟢 → ⚪`. **🔵 não volta para 🔴** — correção não é
> execução nova; a plan e o histórico de vereditos são os mesmos.

> 🔴 **A coluna "Quem move para cá" fala do `status` DA PLAN, não deste arquivo** *(esclarecido em 2026-08-07)*.
> Ela e a §5 pareciam se contradizer: aqui o executor "move" 🟠, e lá está escrito que *"só o revisor edita
> este arquivo"*. **As duas estão certas, e o sujeito é que era ambíguo:** o executor move o `status` no
> frontmatter da plan — que é a **fonte da verdade** (§5) — e o revisor **espelha aqui**. O executor nunca abre
> este arquivo.
>
> **Isso deixou de ser detalhe quando o gate nasceu.** O `plan-index:check` (`plan-12`) compara os dois e
> **bloqueia o commit** na divergência. O 🟡 é do **revisor**, que o move ao despachar o prompt e roda
> `npm run plan-index` na mesma ação ([[00-prompt-revisor]] §5.3); o executor só move para 🟠
> ao entregar ([[00-prompt-executor]] §5) — e **essa transição cria uma divergência que só o revisor pode
> fechar**, e o bloqueio cai sobre quem commita, que é o dono.
>
> **A regra operacional que resolve, e é do revisor:** *espelhar o status aqui **antes de liberar qualquer
> commit**, inclusive nas liberações parciais no meio de uma execução.* Foi a falha que apareceu na `plan-15`:
> liberei os lotes 1–3 com a plan em 🟡 e o índice ainda em 🔴. Autorização pontual ao executor para editar
> este arquivo **é remendo, não solução** — repete-se a cada transição e corrói a regra de propriedade.

---

# 3. Coluna *Destino* — valores válidos

Toda plan declara, **desde o momento em que é escrita**, para onde seu conteúdo será sintetizado:

| Valor | Quando usar |
|---|---|
| `arquitetura/NN-<nome>.md` | Mudou design estrutural, stack, fronteira de módulo, contrato de API. |
| `adr/NNN-<nome>.md` | Foi tomada uma decisão técnica com trade-off. **ADR é imutável** — decisão nova = ADR novo. |
| `specs/NN-<nome>.md` | Mudou regra de negócio ou comportamento de funcionalidade. |
| `00-contexto.md` | Mudou regra inegociável, stack ou mapa de roteamento. |
| **`—` (nenhum)** | Execução que não altera verdade documentada: correção de bug sem mudança de regra, refactor de conformidade, ajuste de build/CI, limpeza. |

> Vários destinos são permitidos (`arquitetura/03-api.md` + `adr/004-...`). `—` é uma resposta legítima e
> comum — **não invente destino** só para preencher a coluna.

---

# 4. Histórico — plans sintetizadas

> 🔴 **Convenção trocada em 2026-08-11, por decisão do dono.** Até aqui a plan sintetizada era **movida**
> para `plan/executadas/` e ganhava uma linha nesta tabela *(convenção de 2026-08-07)*. Agora ela é
> **removida**: o conteúdo virou verdade consolidada na spec fixa, e o rastro de como se chegou lá vive no
> Git — `git log --diff-filter=D -- specs/plan/` recupera qualquer uma.
>
> **Por que a tabela esvaziou junto.** As linhas antigas **linkavam para os arquivos**. Apagar os arquivos e
> manter as linhas produziria ponteiro morto em spec, que a **R23** proíbe — e nenhum gate pegaria, porque o
> `deadPointers.mjs` cobre o kit gerado, não este índice. Arquivo e linha saem **juntos**, sempre.
>
> ⚠️ **A seção fica, vazia e de propósito:** é aqui que voltaria o histórico se a convenção mudar de novo, e
> a numeração das seções seguintes não se move. **Nada a escrever aqui ao concluir uma síntese.**

| Plan | Sintetizada em | Spec fixa atualizada |
|---|---|---|

---

# 5. Regras de manutenção

- **Numeração é monotônica e definitiva.** `plan-07` é `plan-07` para sempre. **Nunca renumere** uma plan já
  criada — links, vereditos e histórico apontam para ela. Ordem de execução se muda na coluna **#**, não no nome.
- **`proximo_numero_plan`, no frontmatter, é a ÚNICA fonte de `NN`.** Leia dali, use o valor e incremente na
  mesma ação — **não escaneie `specs/plan/`**, que só tem as plans ativas; as sintetizadas já saíram do disco.
  O campo **nunca regride**, nem quando uma plan é removida: número queimado é mais barato que link ambíguo.
  Ele vive **fora** dos marcadores de propósito — o gerador reescreve o bloco marcado inteiro a cada rodada.
- **A linha sai quando a plan sai.** Síntese e remoção são uma ação só ([[00-prompt-revisor]] §7.4): o
  arquivo é removido e esta linha some junto, no mesmo commit. Plan **abandonada** é caso diferente — vira
  `⛔ Bloqueada` com o motivo, e a remoção dela é **manual do usuário**, nunca de um agente.
- **Status duplicado é status divergente.** O valor aqui e no frontmatter da plan são atualizados na **mesma
  ação**. Divergiu? A **plan** é a fonte da verdade e este índice está errado — corrija aqui.
- **Dependência é contrato: não MANDE EXECUTAR uma plan cuja dependência não esteja `🟢` ou `⚪`.** O status
  `🔴` diz apenas que a **spec está escrita** — ele não é autorização para começar. Quem governa é a **ordem da
  coluna `#`**, lida junto com a coluna *Depende de*: **as plans são executadas na ordem da fila**
  *(decisão do dono, 2026-08-01)*. Por isso é normal e correto ver várias `🔴` ao mesmo tempo com dependência
  ainda aberta — a fila é que as sequencia.
- **Uma plan `🟡 Em execução` por vez**, salvo plans comprovadamente disjuntas (arquivos sem interseção) — o
  revisor declara a disjunção ao liberar as duas.
- **Só o revisor edita este arquivo.** O executor nunca o toca; ele escreve apenas na plan que executou.
- **O revisor espelha o status ANTES de liberar qualquer commit** — inclusive liberação parcial no meio de uma
  execução. O `plan-index:check` bloqueia o commit na divergência, e a divergência nasce de um movimento
  **legítimo** do executor (🟠 ao entregar; o 🟡 já foi movido pelo revisor ao despachar). Espelhar no veredito basta para o fluxo normal;
  espelhar **ao liberar** é o que cobre a liberação parcial. Ver a nota da §2.

---

# 6. Tarefas diretas pendentes — os prompts guardados

Estas **não são plans**: são tarefas de [via direta](00-prompt-revisor.md) (§6), sem `NN`, sem status de
fila e fora da tabela gerada acima. O que as traz para cá é uma decisão do dono, de 2026-09-19: os prompts
não seriam executados na mesma conversa em que nasceram, e ficariam perdidos.

⚠️ **Prompt guardado em arquivo envelhece** — é por isso que a [[00-prompt-revisor]] §1 manda mantê-lo só na
conversa. Cada arquivo diz a data em que foi escrito e o que foi medido nela. **Antes de despachar um,
confira que o código ainda é o que o bloco afirma.** Uma vez executada, a tarefa sai desta tabela e o
arquivo dela é removido: quem responde pelo resultado é o veredito do revisor, na conversa.

Origem: o relatório do agente que integra a lib no ERP Earendel, triado em 2026-09-19. A ordem é de
execução, e os arquivos vivem em [`plan/prompts/`](plan/prompts/).

> ✅ **A fila zerou em 2026-10-02.** As doze tarefas diretas e a `plan-82` foram executadas,
> revisadas e removidas; os arquivos de prompt saíram com elas, como esta seção manda. A tabela volta a
> existir quando houver prompt guardado — e o `plan/prompts/` fica, vazio, porque é onde eles moram.
