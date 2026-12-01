---
tipo: "spec"
titulo: "Temas e presets — tema como DADO"
dominio: "Sarak-Lib-UI-Core / Design Engine / Temas"
status: "🟢 Vigente"
prioridade: "Máxima"
tags: ["spec", "temas", "presets", "design-engine", "tokens", "validacao"]
relacionados: ["[[00-regras-e-invariantes]]", "[[01-gates-e-baseline]]", "[[02-design-engine]]", "[[04-contrato-de-tokens-e-paridade]]", "[[06-painel-de-customizacao-e-preview]]", "[[10-seguranca-e-acessibilidade]]", "[[003-remocao-backend-proprio]]", "[[011-tema-salvo-por-uma-porta-de-escrita]]", "[[016-preferencias-do-usuario-separadas-do-tema]]", "[[017-porta-de-apagar-tema-simetrica-a-de-escrever]]", "[[024-paleta-calculada-separada-do-tema]]", "[[026-design-gravado-guarda-so-as-escolhas]]", "[[05-cromo-e-slots]]"]
---

# 1. Propósito e a frase que resume tudo

> **Tema é DADO, nunca código.**

Um tema desta biblioteca é um objeto JSON com pares `tokenId → valor`. Não é um arquivo CSS, não é uma
classe, não é um componente, não é uma linha em banco de dados. Ele nasce no código do consumidor (ou
sai do painel como arquivo), atravessa uma fronteira de validação e vira CSS Variable.

Esta spec descreve **o contrato do dado, o ciclo de vida dele e as travas anti-drift**. O motor que
consome esse dado está em [[02-design-engine]]; o dicionário de tokens e a paridade das 5 camadas estão
em [[04-contrato-de-tokens-e-paridade]]; a UI que autora o dado está em
[[06-painel-de-customizacao-e-preview]].

**Onde não há mais nada:** não existe backend de temas, endpoint de tema, tabela `custom_themes` nem
"salvar tema no servidor" — ver [[003-remocao-backend-proprio]]. "Salvar um tema" **é** exportar JSON.

# 2. O contrato `ThemePreset`

```ts
export interface ThemePreset {
    id: ThemePresetId;
    name: string;
    description: string;
    design: Record<string, unknown>;
    contraparte?: Partial<SarakDesignState>;
}
```

Fonte: `src/core/Design/presets/themes/index.ts:42-47`.

## 2.1 `contraparte` — o par claro/escuro é AUTORADO *(2026-08-11)*

Bloco **parcial** com os tokens que mudam entre claro e escuro. **Medido: apenas 55 dos 422 carregam modo**
— 14 de texto, 8 de borda, 33 de fundo. Os outros **367 são agnósticos**: 343 não-cor (estrutura, tipografia,
animação, espaço) e 19 de marca/acento, que **não mudam** entre modos.

**Por que autorada e não derivada.** `syncThemeWithMode` força as faixas (`bg` L≥88 no claro, `text` L≤25,
`border` L=90 **fixo**), então **toda contraparte gerada converge para a mesma paleta**. Medido nas 5
autoradas: **93 a 98% dos valores diferem** do que a síntese produziria, e elas guardam matizes distintos
(H30, H96, H223, H270, H240) onde a derivação colapsaria.

**E a ida e volta é exata.** `shiftColorMode` satura nos dois sentidos e não guarda de onde veio: `escuro →
claro → escuro` devolve faixa de faixa, não o original. Com contraparte são dois conjuntos fixos, e alternar
é reversível por construção — provado chave a chave.

> **Opcional no TIPO, obrigatória no GATE.** Obrigatória no tipo quebraria todo tema de
> consumidor (**R33**). Quem exige é o `auditor_contraste`, com uma lista de isenção declarada que
> **só pode encolher** — o mesmo idioma de `@sarak-encapsula` e `VALUE_ALLOWLIST`: tipo
> permissivo, gate estrito, exceção visível e contável.

**Os dois temas de referência têm contraparte autorada** — `minimalist-airy` e `sarak-sovereign`, o par
que `sarakLoadReferenceThemes()` devolve (§4.1). Não é detalhe: é o que torna segura a regra da §4.1. Se a base que todo mundo
clona não tivesse contraparte, todo tema derivado dela herdaria o fallback que degrada, e a lib estaria
recomendando exatamente o caminho que falha.

✅ **A lista de isenção encolheu até o fim.** `CONTRAPARTE_EXEMPTION_LIST`
(`gates/scripts/audit/verify_contrast.ts`) está **vazia**: nenhum tema shippado é isento, e todos têm
`contraparte` autorada — a exceção deixou de existir em vez de ser tolerada. A lista continua declarada no
código, e é isso que torna visível qualquer tentativa de reabri-la; quem confere é o `npm run audit`, a
fonte viva. A contraparte autorada preserva a identidade do tema: fundos graduados em
camadas distintas e a família de matiz da própria marca atravessando os dois modos, em vez de convergir
para uma paleta neutra. A marca (`primaryColor` e afins) **não** entra na contraparte; o uso *funcional*
de uma cor de marca que perderia contraste no modo oposto — como a cor do item de navegação ativo — sim.

Quatro observações que importam mais que o formato:

1. **`design` é `Record<string, unknown>`, não `SarakThemePayload` estrito** — e isso é deliberado,
   documentado no cabeçalho do próprio arquivo (`index.ts:1-12`): presets legados carregam valores que
   divergiram do domínio fechado do payload. A blindagem não está no tipo, está na **função de
   validação** (§4.2). Tipo forte no dado de entrada seria falsa segurança: o JSON pode vir de
   `localStorage`, de arquivo, de fetch do host — nenhum desses passa pelo compilador.

2. **A lista de `tokenId` válidos é DERIVADA do código, nunca escrita à mão.** A fonte é
   `getAllDesignTokens()` (`src/core/Design/master-map.ts:74-76`), que achata os tokens de todos os
   schemas. **Nenhuma lista de tokens aparece neste documento** — nem deve aparecer em nenhum outro:
   cópia estática de fonte viva já nasce desatualizada (é literalmente o defeito que
   `generate_themes.ts` foi reescrito para eliminar, §6.3).

3. **`SarakThemePresetId` é uma união fechada** (`SARAK_THEME_PRESET_IDS`, `themes/index.ts`), espelho do
   catálogo embarcado. Adicionar um tema shippado = o id ali, o arquivo `<id>.ts`, a linha em `all.ts` (a lista
   estática, só de ferramenta) e o `import()` em `loaders.ts` (como ele chega), depois `npm run themes:catalog`.
   **Nunca importe o tema em `index.ts` nem no barril** — ele voltaria ao boot de todo consumidor (§4.3.2). Um
   tema do *consumidor* não precisa disso: ele entra por `customThemes` como dado, sem tocar no tipo da lib.

4. **O mesmo formato serve para os dois lados.** O que o painel exporta
   (`buildThemeExportPayload`, `src/features/DesignEngine/Main/utils/exportTheme.ts:40-46`) é
   `{ id, name, design }` — o mesmo shape dos temas embutidos. Isso não é coincidência: é o que faz
   "exportar do painel → colar em `customThemes`" funcionar sem conversão.

# 3. Preset × tema: a MESMA primitiva, amplitudes diferentes

Não há dois mecanismos. Há um mecanismo e duas amplitudes:

| | Preenche | Exemplo | Gabarito |
| --- | --- | --- | --- |
| **Preset** | a fatia de **um domínio** | só os tokens de card, só os de botão | `getScaffold('cards')` |
| **Tema** | **tudo** | cor + fonte + cromo + raio + espaçamento… | `getScaffold()` |

`getScaffold(domain?)` (`master-map.ts:126-139`) é o **gabarito vivo dos dois**: sem argumento devolve o
estado-padrão completo; com um domínio (id de schema **ou** coluna de persistência, via `getDomainMap()`,
`:105-117`) devolve só aquela fatia. Aplicar um preset sobrepõe **apenas** as chaves do domínio dele — as
demais do rascunho sobrevivem.

**Entre os dois, a Personalidade:** um preset composto que cobre a estrutura inteira (forma, fontes, densidade, barras, tabela, movimento e ícones) e nenhuma cor (§5). Tema = estrutura + paleta; a Personalidade dá a estrutura, e a paleta, a cor.

**Consequência prática:** quem sabe escrever um preset sabe escrever um tema. Não existe API separada,
não existe "modo tema" e "modo preset". Existe um `Record` maior e um menor.

# 4. Ciclo de vida de um tema

## 4.1 Criar — derivando de uma referência, nunca do zero

A lib fornece um **par de temas COMPLETOS** para servir de ponto de partida — `minimalist-airy` (claro) e
`sarak-sovereign` (escuro) —, em duas formas (`src/core/Design/presets/themes/reference.ts`):

- **`sarakLoadReferenceThemes()`** (assíncrona) devolve **o par**, carregando o claro sob demanda (§4.3.2). É a
  forma de quem precisa dos dois modos.
- **`SARAK_REFERENCE_THEMES`** (síncrona) traz **só o que está no boot: o escuro** (`sarak-sovereign`). ⚠️ Desde o tema
  sob demanda ela não contém o claro: `SARAK_REFERENCE_THEMES.find((t) => t.mode === 'light')` devolve `undefined`, sem
  erro de tipo.

**O par difere em modo (claro/escuro), fonte, cor e raio DE PROPÓSITO:** alternar entre os dois tem de mudar
visivelmente a tela inteira. Um par que diferisse só na cor não provaria nada. (A navegação não entra: é token funcional,
igual em todo tema, §5.3.)

> **A regra derivada, que é o item mais importante desta seção:**
> **parta de um tema de referência completo e customize poucos valores. NÃO monte um tema do zero.**

**Por que a regra existe (fato, não hipótese):** um consumidor real montou um tema com ~10 chaves, todas
de cor, e concluiu que "a lib não muda fonte nem cromo". A lib mudava — o **tema** é que não declarava
esses eixos. O diagnóstico está registrado no cabeçalho de `reference.ts:1-8` e de
`utils/themeAxes.ts:1-11`, escritos justamente para não deixar essa conclusão errada se repetir.

### 4.1.1 Derivar é uma chamada, não uma cópia de campo

Derivar um tema da referência é uma chamada, não uma cópia de campo: a porta devolve o tema **completo**,
com `design` e `contraparte`, e aplica as sobreposições nos dois modos. Espalhar `...tema.design` copia só
metade do tema — a contraparte fica para trás e a troca de modo passa a degradar, em silêncio.

```ts
import { deriveThemeFromReference } from '@sarak/lib-ui-core';

const temaDaMarca = deriveThemeFromReference('minimalist-airy', {
    id: 'minha-marca',
    name: 'Minha Marca',
    design: { primaryColor: '#2563eb', accentColor: '#2563eb' },
});
```

`deriveThemeFromReference` (`reference.ts`) aplica a sobreposição em `design` e **espelha na
`contraparte`** toda chave que também exista lá. Sem esse espelho, o modo oposto voltaria a mostrar o valor
antigo da referência, e trocar de modo pareceria desfazer a customização. Chave de marca não está em
contraparte autorada nenhuma, então para ela o merge em `design` basta — e a marca atravessa os dois modos.

**As três formas de partir da referência, e o que cada uma entrega:**

| Forma | `contraparte` | Sobreposição no modo oposto |
| --- | --- | --- |
| `{ id, name, design: { ...ref.design, … } }` | **perdida** — a troca de modo cai no fallback que degrada | — |
| `{ ...ref, design: { ...ref.design, … } }` | preservada | só para chaves que a contraparte **não** carrega |
| `deriveThemeFromReference(refId, { … })` | preservada | **sempre** — o caminho recomendado |

O id devolvido é do consumidor, fora da união fechada `ThemePresetId`, e entra por `customThemes` como
qualquer tema de consumidor (§2 observação 3).

## 4.2 Validar — a fronteira que trata tema como dado hostil

Todo `design` passa por `validateDesign` (`src/core/Provider/utils/validation.ts:184-238`) antes de virar
CSS Variable. Três comportamentos:

| Situação | O que acontece |
| --- | --- |
| Chave é token do catálogo, valor dentro do contrato | entra (numérico é **clampado** aos limites do token, `:59-65`) |
| Chave é token, valor fora do contrato | **descartada** + `console.warn` "valor fora do contrato" (`:196-199`) |
| Chave desconhecida (nem token, nem `ALLOWED_EXTRA_KEYS`) | **descartada** + `console.warn` "chave desconhecida" (`:213`) |

**Ícone é token como os outros.** O tema declara `iconFamily` (`lucide`, `phosphor`, `tabler`), `iconWeight` e
`iconStrokeWidth`, e os três valem para todo ícone que a lib desenha ([[03-superficie-publica]] §6.2). Não há
mais pacote de ícone por tema: `emojiSet` deixou de ser chave aceita e cai na linha *chave desconhecida* acima.

O detalhe do porquê de cada rejeição (padrões de cor, breakout de CSS) é matéria de segurança e mora em
[[10-seguranca-e-acessibilidade]] §2.1. Para esta spec basta a garantia: **um tema inválido degrada
campo a campo, nunca derruba a aplicação e nunca injeta o que não entendeu.**

**Utilitário opt-in de completude** — `findMissingThemeAxes` e `warnOnIncompleteTheme`
(`src/core/Design/utils/themeAxes.ts:28-49`), sobre os 5 eixos declarados em `THEME_AXES` (`:16-22`):

| Eixo | Basta um destes tokens presente |
| --- | --- |
| `color` | `primaryColor`, `accentColor`, `textColorMaster`, `colorBgBody`, `surfaceColor` |
| `font` | `bodyFont`, `headingFont`, `monoFont` |
| `chrome` | `sidebarColor`, `topbarColor`, `sidebarWidth`, `topbarHeight` |
| `radius` | `borderRadius`, `cardBorderRadius`, `btnBorderRadius` |
| `spacing` | `layoutGap`, `layoutPadding`, `cardPaddingMd` |

`warnOnIncompleteTheme` **avisa e devolve a lista; não lança** (`:39-49`). A lib não força completude —
ela impede que a incompletude seja silenciosa. A diferença é de projeto: forçar quebraria quem tem
motivo legítimo para um tema parcial.

## 4.3 Aplicar — `activeThemeId` × `initialTheme`

> **Um id de tema que não existe mais não quebra nada — e não passa em silêncio.** Venha ele de
> `activeThemeId`, de `initialTheme` ou da persistência do próprio consumidor, a lib **nunca fica sem tema e
> nunca lança**. Pela prop, ou pela persistência quando a lib removeu o id (tabela abaixo), cai no **tema padrão** (`SARAK_DEFAULT_THEME_ID`, `sarak-sovereign`) no **modo pedido**, pela contraparte autorada — o de `config.mode` quando há um explícito,
> senão o modo do design no ar, senão escuro (o default do schema) — e emite **um** `console.warn` nomeando
> o id que não encontrou. Quais ids existem hoje é fonte viva: `SARAK_THEME_PRESET_IDS` e o catálogo
> `SARAK_THEME_CATALOG`; `sarakLoadThemePreset(id)` **rejeita** com id desconhecido, nunca devolve `undefined`
> mudo. O fallback é decisão do Provider.

**Quem cai no padrão depende da porta** *(2026-11-12)*:

| De onde vem o id | Id desconhecido |
| --- | --- |
| `activeThemeId` ou `initialTheme` | padrão no modo pedido, com o aviso. `resolvedThemeId` é o padrão enquanto o id for desconhecido e volta a ele quando o tema fica conhecido (`customThemes` muda) |
| Persistência (cache local, `onLoad`) e id que **a lib removeu** (`SARAK_REMOVED_THEME_IDS`, interno, no registro de temas; só cresce) | padrão no modo do design gravado. O design gravado é descartado, sai um aviso e, em `'hybrid'`, o cache passa a guardar o id padrão. Nenhum `onSave` |
| Persistência e qualquer **outro** id desconhecido | o design gravado é aplicado como está, sem aviso e sem reescrever o cache: pode ser tema do importador ainda em carga |

- O importador que declara em `customThemes` um id da lista de removidos continua dono dele: o id deixa de ser desconhecido.
- O aviso sai uma vez por id na vida do Provider, somando as três portas (`useThemeSeed.ts`, `ThemeIdGuard`).
- Contraprova: `TemaRemovidoGravado.test.tsx` e `useResolvedThemeId.test.ts`.

Duas portas, **contratos de estabilidade diferentes**:

| Prop | Semântica | Exige do consumidor |
| --- | --- | --- |
| `activeThemeId` (`providerProps.ts`) | **controlado** — a lib segue este valor | que `customThemes` seja **referencialmente estável**; um array recriado a cada render realimenta o ciclo |
| `initialTheme` (`providerProps.ts`) | **semente** — "só quero começar neste tema" | nada; é o caminho seguro para o caso comum |

O comentário de `types.ts:236-240` diz isso explicitamente: `initialTheme` existe para **não expor o
consumidor ao contrato de estabilidade de referência** que `activeThemeId` exige. Quem só quer escolher o
tema inicial usa `initialTheme`; quem quer um seletor de tema controlado pelo próprio estado usa
`activeThemeId` **e** memoiza `customThemes`.

**A persistência do consumidor entra na ordem.** O tema resolvido no boot vem da prop **controlada**
`activeThemeId`; sem ela, do **id que `onLoad` devolve** junto do design (§4.4.2); sem esse, do `initialTheme`.
A prop controlada vence **sempre** o id carregado.

> 🔴 **`resolvedThemeId` — leia ESTE, nunca `activeThemeId` cru** *(2026-08-11)*. As duas props
> acima são **entrada**; nenhuma delas diz qual tema está **efetivamente no ar**. O contexto passou a expor
> `resolvedThemeId`, que nasce da semente (`activeThemeId || initialTheme`), acompanha a prop controlada
> **e é atualizado quando o painel aplica um preset**. Trocar de modo **não** o altera: é o mesmo tema noutro
> modo.
>
> **Sem ele a contraparte é inalcançável.** Quem lê `activeThemeId` cru não acha tema nenhum no consumidor
> que usa `initialTheme` — e cai no fallback sintetizado **em silêncio**, perdendo os valores autorados. Foi
> exatamente o que aconteceu entre a entrega da contraparte e a ligação dela aos caminhos de aplicação: o mecanismo existia, correto e testado, e
> **nada no consumidor real o encontrava**.
>
> ⚠️ **A lição, porque ela custou uma plan inteira:** a lib **recomendava o caminho que degradava**.
> `initialTheme` é o conselho desta seção, e era justamente ele que desligava a contraparte. Toda entrega de
> mecanismo novo precisa de um aceite que o exercite **pela porta que a documentação recomenda ao
> importador** — não pela porta mais conveniente de testar.

### 4.3.1 O que é emitido é o que foi escrito — decisão **D** *(2026-08-11)*

> 🔴 **Mudança de comportamento público.** Até a decisão D, `useDesignVariables` chamava
> `syncThemeWithMode` **a cada render, sem condição**: toda cor de todo tema de todo consumidor era
> reescrita antes de virar CSS Variable. Medido nos 18 temas embarcados, cada um no **próprio modo nativo**:
> **1299 de 1316 valores alterados**, e **178 de 648** veredictos de contraste divergindo entre o escrito e o
> emitido.

**Agora, no modo nativo do tema, `emitido = escrito`.** A conversão claro↔escuro só roda onde alguém de fato
pediu o outro modo: no clique do `ShellThemeToggle` e na miniatura do `PresetCard`. Um patch parcial do tipo
`{...temaEscuro, mode: 'light'}` **não inverte mais as cores sozinho** — muda o rótulo, não a paleta.

**Por que valeu a quebra.** A reescrita silenciosa contradizia o padrão da base — a **R6** descarta valor fora
do contrato **com `console.warn`**, e todo gate mede e declara; só o motor de cor mudava o dado do autor sem
contar a ninguém. Ela também **inviabilizava conserto**: corrigir um token de tema não chegava à tela.

⚠️ **Custo assumido, e ele é do consumidor:** os 18 temas embarcados foram autorados **contra** o motor
forçando — desligar a reescrita levou o gate de **108 para 188** reprovados antes de eles serem corrigidos.
Os 18 foram corrigidos; **o tema do consumidor não**, e o solucionador não é publicado. A entrada em
`docs/migracoes.md` é obrigatória de ler antes do upgrade.

### O efeito colateral de D, e como ele foi fechado

Rodar a conversão **a cada render** produzia um efeito do qual a UI dependia sem nunca ter sido escrito:
**tema e modo eram independentes** — você estava no claro, escolhia um tema escuro, e o motor o convertia
para claro na hora. **O seu modo vencia.**

Desligar a reescrita levou junto essa garantia: logo depois da decisão D, **escolher um tema passou a trocar o
modo do usuário**. Foi encontrado no consumidor real, não pela suíte.

O fechamento veio em duas partes: primeiro nasceu `resolveThemeForMode` — três casos (modo nativo →
`design`; modo oposto **com** contraparte → merge autorado; **sem** contraparte → `syncThemeWithMode`, o
fallback dos temas legados isentos) — e depois ele foi ligado aos **cinco** caminhos que aplicam tema ou trocam modo:
`PresetsCatalog`, `ShellThemeToggle`, `useDesignSync`, `PresetCard` e o **token `mode`** do painel, que só
trocava o rótulo.

> **A preferência de modo do usuário vence, e o valor é escolhido, não derivado.** Trocar de modo
> **recarrega** o tema (decisão do dono): os 55 tokens de modo são sobrescritos, inclusive customizações
> manuais — e o painel avisa **no momento da troca**.

### 4.3.2 Tema sob demanda — o boot leva só o tema padrão, e a UX não muda

O boot do consumidor leva **só o `sarak-sovereign`** (`SARAK_DEFAULT_THEME_ID`, `themes/boot.ts`). Os outros
embarcados são um `import()` cada (`themes/loaders.ts`), carregados por `sarakLoadThemePreset(id)`,
`sarakPreloadThemes(ids)` ou `sarakLoadAllThemePresets()` para um cache síncrono (`themes/registry.ts`). **Listar**
não carrega: `SARAK_THEME_CATALOG` traz `id`, `name`, `description`, `mode`, `hasContraparte` e a amostra de cor
`swatch`/`swatchOpposite` (`primaryColor`, `colorBgBody`, `textColorMaster` de cada modo), **gerado** dos temas
por `npm run themes:catalog` (`themes:catalog:check` no build). `useSarakUI().allThemes` traz só os temas com
`design` em memória; `themeCatalog` lista tudo que é escolhível (embarcado, custom, salvo) e `loadTheme(id)` carrega.
A razão do desenho e as alternativas: [[022-tema-sob-demanda]].

| Situação | O que o Provider faz |
| --- | --- |
| Sem pedido, ou o tema padrão | Pinta no primeiro quadro, sem espera |
| `design` salvo (e o tema não é controlado) | Pinta direto do salvo; o id do tema carrega depois, sem tocar o `design` |
| Consumidor escolhe outro tema (painel, `activeThemeId` em execução) | **O tema atual continua na tela até o novo chegar** — nunca tela vazia, nunca fallback |
| Tema embarcado forçado por código (`initialTheme`/`activeThemeId`/`options.theme.defaultTheme`) que não está em memória e sem `design` salvo | A **porta de espera**: segura a aplicação e mostra `loadingFallback` (nada, por padrão) por um `import()`; depois, a aplicação já no tema certo. `await sarakPreloadThemes([...])` antes do render elimina a espera |
| Id inexistente | Decidido sem rede: aviso nomeando o id e o tema padrão no modo pedido. `options.theme.defaultTheme` inexistente também avisa |
| Falha do `import()` | Libera a porta e registra o erro nomeando o tema |

A porta fecha **uma vez**: depois do primeiro quadro, uma troca por código nunca desmonta a aplicação. No servidor o
`import()` não é esperado — pré-carregue antes de `renderToString`, senão a página renderiza o `loadingFallback`.

`sarakDeriveThemeFromReference` aceita `'sarak-sovereign'` (síncrono) ou um preset já carregado; `SARAK_REFERENCE_THEMES`
é só a referência escura, e o par claro vem de `sarakLoadReferenceThemes()`.

**Travas** (R18 no cabeçalho de cada uma): `theme-boot:check` — nenhum tema além do padrão, nem `themes/all.ts`, no
fecho estático do entry em `src/` e no `dist/` (no `build`); `boot:measure` (`scripts/measure-consumer-boot.mjs`) — o
boot no bundler do consumidor cabe em *o boot só com o tema padrão e sem catálogo, medido na mesma execução, + o
catálogo + 3 KB* gzip, e cada tema embarcado respeita o teto de peso por tema da §5.3 (no `gates:full`). O boot também tem
um teto absoluto, `BOOT_ABSOLUTE_CEILING_BYTES` ([[01-gates-e-baseline]] §2.2). O teto relativo tem folga: um
tema isolado que volte ao boot acende a trava estrutural, não a medida.

### 4.3.3 A troca de tema compõe, nunca herda

`composeThemeDesign` (`themes/compose.ts`) é a função **única** que compõe o `design` ao aplicar um tema, chamada
pelo Provider (`useDesignSync`) e pela prévia do painel (`useDesignDraft.handleThemePreview`), nesta ordem:
**padrão de todo token do schema → identidade e modo do usuário** (`THEME_PRESERVED_KEYS`: `systemName`, `logoUrl`,
`logoDarkUrl`, idiomas, `mode`) **→ `config` do host → o tema resolvido para o modo**. O tema vence o que declara; o
`config` do `SarakUIProvider` vale no resto; o token que o tema novo não declara e o host não fixou volta ao padrão —
o valor do tema anterior nunca fica. O `config` chega ao efeito por ref (`configRef`) e à prévia por
`getHostConfig()`: nunca é dependência do efeito (§3.1 de [[02-design-engine]]).

**A mesma composição é a referência do que se grava** ([[026-design-gravado-guarda-so-as-escolhas]]). Uma chave do design é
**escolha** quando difere do que o motor produz sem ela; o que a composição e a paleta produzem é **calculado** e nunca é gravado
(§4.4.2). A referência se monta em dois passos (`designChoices.ts`):
1. os **condutores** (`colorPalette`, `sidebarTone`, `topbarTone` e `mode`) entram quando diferem do tema resolvido;
2. com eles fixados, a referência é `composeThemeDesign` do tema do id no modo pedido, com as chaves preservadas e o `config` do
   host. Toda chave do design que difere dela é escolha, inclusive a cor ajustada à mão.

A cor que o tema ou o host declaram está na referência e por isso não se grava: continua vencendo a calculada. O que deixa de vencer é
a cor que a própria lib calculou. Um ajuste manual igual ao cálculo do momento não é escolha e passa a seguir a paleta.

### 4.3.4 A cor pode vir de uma paleta calculada ([[024-paleta-calculada-separada-do-tema]])

Um `design` com `colorPalette` recebe os tokens de cor **calculados** pelo motor de `src/core/Design/palette/`, a partir de
`{ tipo, base, sec?, acc? }` (o valor é o id de um preset de `palette/presets.ts` ou
`custom:<tipo>:<#base>[,sec=<#hex>][,acc=<#hex>]`; a vírgula, e não `;`, é o que deixa o valor atravessar a barreira de
CSS). A composição ganha um degrau: **padrão do schema → identidade e modo do usuário → paleta resolvida para o modo →
`config` do host → tema**; a cor que o tema ou o host declaram vence a calculada. Na troca de modo
(`overlayPreferences.ts`), a paleta é recalculada para o modo novo, e a sobrescrita do tema para aquele modo e o ajuste
manual do usuário continuam por cima. Valor inválido é recusado com aviso e o tema compõe sem paleta; tema sem
`colorPalette` compõe exatamente como antes. A correção de contraste do cálculo usa a mesma lista de pares que o
`auditor_contraste` mede (`palette/contrast-pairs.ts`, importada pelo gate — §6.5). `sarakResolvePalette(valor, modo)` é
público, para o host prever a paleta no próprio sistema.

**A cor da marca vale nos dois modos.** Nenhuma cor serve de texto igual nos dois modos: a 4,5:1, o texto precisa de L ≥ 0,58 sobre o fundo escuro e de L ≤ 0,55 sobre o
claro. Por isso o **preenchimento** de marca (`btnPrimaryBg`, `rangeActiveColor`, `switchTrackActiveBg`, `checkboxActiveColor`) é a base exata nos dois modos, com o texto sobre
ele escolhido pelo contraste, e o **texto** de marca (`primaryColor`, `titleColor`, `cardTitleColor`, `navItemActiveColor`) anda a menor distância de luminosidade que passa nos
pares, com o mesmo matiz e o mesmo croma (`contrast-shift.ts`). Todo texto segue em 4,5.

**A cor da paleta varia pouco entre os modos.** A troca de modo muda o fundo e o texto; a base, a secundária e o acento não clareiam
nem mudam. O texto de marca anda no máximo **0,04** de luminosidade OKLCH a partir da base (`primaryColor`, `cardTitleColor`), o título
**0,06** e o texto do item ativo **0,13**, em cada modo e em **toda** paleta do registro, sem recorte por origem
(`anchor-and-shift.test.ts`). A base de um preset é escolhida para caber nessa régua. Há duas exceções nomeadas, ambas só de texto:
- no claro, nas paletas de base verde e verde-azulada, o texto do item ativo anda até **0,21**, para ficar acima do inativo (a lista
  está no teste);
- com a barra em degradê, o texto do ativo anda até **0,21**. No escuro, com a lateral de tom `surface`, chega a **0,28**, e no topo do
  `petroleo-profundo`, a 0,215 (`gradient-bar-contrast.test.ts`).

**Três faixas.** Texto é a semente com o menor deslocamento que passa. Elemento pequeno é a base exata. Superfície grande é tingida. Por isso uma cor pode sair igual à semente num papel e andar em outro.

**As faixas da marca são preenchimento.** `sidebarBrandBackground` e `topbarBrandBackground` são a primária exata, sem transparência,
iguais nos dois modos e em qualquer tom de barra. O texto sobre elas (`sidebarBrandColor`, `topbarBrandColor`) é escolhido pelo
contraste, como o do botão primário: o claro se passa a 4,5:1, senão o escuro. Por isso também é igual nos dois modos. O par de cada faixa
está em `PAIRS`. O que muda com o modo é o fundo da barra, os ícones, os rótulos, o item ativo e o véu.

**A tinta da superfície no escuro.** A primária exata some sobre o fundo escuro quando tinge uma superfície grande. Por isso o motor emite
duas variáveis (`emitSurfaceTint`, `designVariableHelpers.ts`):

| Variável | No escuro | No claro | Quem lê |
| --- | --- | --- | --- |
| `--sarak-surface-tint-color` | o tom do texto do item ativo (`--sarak-nav-active-color`) | a primária | os três degradês de fundo (`_background.css`) |
| `--sarak-surface-neon-color` | o mesmo tom | a primária a 40% (só com primária literal) | a borda e o brilho do cartão neon (`presets/components/cards.ts`) |

O preenchimento (botão, faixa da marca, trilho do interruptor) segue a base exata.

**O interruptor.** O trilho ligado (`switchTrackActiveBg`) é a base exata e passa de 3:1 sobre cada superfície, em toda paleta e nos dois
modos (`switch-glass-border.test.ts`):
- no estilo `glass`, ligado, o trilho mantém a translucidez e ganha uma borda de 1 px opaca na cor ativa, que dá o contraste;
- desligado, em todo estilo, o trilho é metade texto e metade cartão (`color-mix` de `--sarak-text-main` com `--color-theme-card`, em
  `switchStyles.ts`) e a bolinha é opaca. A bolinha passa de 3:1 sobre o trilho, e o trilho passa de 3:1 sobre o fundo, em todo estilo,
  modo e paleta (`switch-idle-thumb.test.ts`).

**O papel da barra.** `sidebarTone` e `topbarTone` valem `neutral`, `surface`, `primary`, `secondary` ou `inverse`, com padrão `neutral`, que devolve o plano de sempre. `palette/tone-plan.ts` dá os papéis e os pares de `PAIRS` de cada tom, nos dois modos. O tom só vale com `colorPalette` válida. Nos tons contrastantes, a barra refaz para os seus descendentes as variáveis de texto, ícone e borda (`chromeToneStyle.ts`), e assim os widgets acompanham o fundo sem token próprio ([[05-cromo-e-slots]] §2.1). Nesses tons, o texto do item ativo é o texto forte da barra, e um `navItemActiveColor` declarado não chega ao item. **Os temas embarcados declaram o tom das barras**, com o item ativo e a borda da Personalidade mais próxima do seu caráter (`themeBars.test.ts`, que guarda o mapa tema → Personalidade). Os sete temas resgatados (§5) fogem do mapa em dois tokens: o item ativo é `bar` e a borda da lateral nunca é `'none'`. A posição da marca não entra nesse mapa: todos os temas a mantêm no topo. A exceção é `sarak-sovereign`, que mantém os padrões do schema (§5.3).

O tom escolhido vence o tom do `config` do host no cálculo, como a paleta escolhida (§4.4.2).

**O tom escolhido vence a cor declarada da barra.** Sem tom escolhido, a cor que o tema ou o `config` do host declaram para a barra (`sidebarColor`, `topbarColor` e as demais cores da barra que o papel calcula, menos a faixa da marca) vence o tom. A barra tem tom escolhido quando o tom do design difere do que o tema declara para ela no modo pedido; aí o papel escolhido vence essas cores declaradas, ao recompor as escolhas e na troca de modo (`designChoices.ts`: `TONE_DRIVEN_KEYS`, `chosenToneKeys`; `overlayPreferences.ts`). **Quando os dois tons do design são iguais e ao menos um foi escolhido, as duas barras contam como escolhidas**, inclusive a que já tinha esse tom no tema. É o que o controle único de tom do painel grava ([[06-painel-de-customizacao-e-preview]] §2.1.2), e é o que iguala as duas barras num tema que declara tons e cores diferentes (como `sarak-sovereign-classic`). O tema continua podendo declarar tons diferentes nas duas barras; nenhum valor de tema muda por isso.

**Manter minha paleta** ([[027-paleta-do-tema-paleta-por-cima-e-paletas-salvas-no-design]]). `keepPalette` (booleano, funcional, padrão desligado) é escolha do sistema. Desligado, escolher um tema aplica a paleta e as cores que ele declara. Ligado, a paleta escolhida (sem escolha, a vigente) vale por cima de qualquer tema, em toda troca: a composição termina com `applyKeptPalette` (`palette/resolve.ts`), que grava `colorPalette` e toda cor que a paleta calcula, inclusive as que o tema declara. Na troca de modo, a cor declarada pelo tema não volta. O resto do tema fica como ele o declara.

**Os papéis da barra lateral** (`role-map.ts`, no tom `neutral`):

| Papel | Token | Cor |
| --- | --- | --- |
| marcador do item ativo | `navActiveMarkerColor` | a primária exata |
| fundo do item ativo | `sidebarActiveColor` | véu da primária a 10% |
| texto do item ativo | `navItemActiveColor` | a primária, com o deslocamento mínimo |
| texto e ícone do item inativo | `sidebarItemTextColor`, `sidebarIconColor` | neutra apagada (600 no claro, 500 no escuro), sempre a 4,5:1 |
| título de seção | `sidebarCategoryColor` | o texto forte da barra, não uma cor de destaque |

**O ativo vence o inativo.** O par do texto ativo na lateral tem `beat` (`contrast-pairs.ts`): além do piso de 4,5:1, o contraste dele não
pode ficar abaixo do contraste do inativo sobre a barra (`getPairMinimum`, `contrast.ts`). Quando é preciso, o texto ativo anda até passar.
No topo, o inativo é o texto do corpo e não é apagado, então só o piso vale ali. Contraprova: `nav-active-over-inactive.test.ts`, com toda
paleta, os dois modos e os tons `neutral` e `surface`.

**A barra em degradê.** Com `sidebarBackgroundStyle` ou `topbarBackgroundStyle` em `gradient`, o plano da paleta ganha pares a mais. O texto
do item ativo, o do inativo, o ícone e o do hover passam a valer também sobre a parada clara do degradê: a cor da barra com 16% de branco
(`GRADIENT_LIGHT_ID` na cadeia de fundo). O texto anda o mínimo até passar nas duas paradas, e a cor da paleta não muda. Com fundo sólido, o
cálculo é o de sempre.

**Nos tons contrastantes, a peça do cromo calcula a cor contra a parada menos favorável.** `chromeToneContrast.ts` mede o texto forte,
o inativo e o do sair sobre cada parada da barra e sobre os fundos que cada um pisa: a faixa do usuário (5% do marcador), o véu do item
ativo e a tinta de erro do sair (15%). O botão de idioma não leva tinta ([[10-seguranca-e-acessibilidade]] §2.4 d): é transparente, com
contorno na cor do texto de item, e a conta não o inclui. Texto fica em 4,5:1 e ícone em 3:1. O inativo e o forte
se resolvem juntos, porque o inativo precisa ficar abaixo do forte no item ativo. A barra
entrega a cor do sair em `--sarak-shell-logout-text-color`, sem tocar a cor de erro. No papel `surface`, o texto sobre o controle
escolhido é o fundo da barra (`--sarak-on-nav-active`). **O par da paleta mede o que a barra desenha:** o item ativo de tom
contrastante é medido sobre o véu na opacidade declarada (20%) e comparado com o inativo (`contrast-pairs.ts`, `tone-plan.ts`). A
cor do tema não muda.

**O fundo tem cor.** A neutra leva o matiz da base, com régua própria de luminosidade; a faixa de croma e de L está em `scale.ts` e `seeds.ts`, com teste sobre os presets.

**60-30-10.** O mapa de papéis (`role-map.ts`) distribui a primária (ações e títulos), a secundária (subtítulo, botão secundário, cabeçalhos, categoria do menu, gráfico) e o acento
(ênfase, marcador, foco). Os status seguem semânticos.

**O texto se corrige contra o fundo efetivo.** Quando o host ou o tema declaram uma cor literal (`#…`, `rgb()`, `rgba()`) por cima
da paleta, como uma barra escura num tema claro, o texto calculado que reprova contra esse fundo nos pares de `PAIRS` anda na escala
até passar (`correctPaletteAgainstDeclared`). O texto que já passa mantém o tom, e o que o host ou o tema declararam não é tocado:
num tema embarcado com fundo próprio, só texto muda, e todo par continua passando. A exceção é a barra de papel contrastante com fundo fixado: o véu de hover e de ativo dela, quando o tema não o declara, nasce do fundo que vale (`deriveBarVeils`, `bar-veil.ts`), escuro sobre barra clara e claro sobre barra escura. Fundo declarado com `var(...)` ou em outro formato fica fora, porque o
motor de contraste não o lê.

## 4.4 Persistir — `localStorage`, e a sincronização entre abas

Persistência é **local por construção** (`options.persistence`, em `src/core/Provider/types.ts`):
`storageKey` nomeia a chave, `onSave`/`onLoad` são as portas "traga sua persistência" (para o backend
**do consumidor**, se ele quiser — a lib nunca faz fetch para servidor próprio), e
**`crossTabSync` (default `true`)** escuta o evento `storage` e reaplica o design — **validado** — quando
outra aba/app da mesma origem grava a mesma chave.

`crossTabSync` é o que faz o modo ui-kit + central funcionar com **apps separados por deploy**: N
Providers independentes, mesma origem, mesma `storageKey` → trocar o tema numa aba repinta as outras.
Ver [[005-modelo-modulos-plugin-e-apps-separados]] e [[018-um-cromo-so-e-o-consumidor-e-dono-das-rotas]].

### 4.4.1 `strategy` e `tenantId` — quem vence quem

`persistence.strategy` tem **três** valores, e é o que decide a origem do design ([[009-persistencia-tenant-aware]]):

| `strategy` | `localStorage` | `onLoad` do consumidor | Resolução |
| --- | --- | --- | --- |
| `'local'` | grava e lê | **ignorado**, mesmo se fornecido | só o cache local |
| `'hybrid'` *(default)* | grava e lê | chamado | gravado no formato de escolhas (§4.4.2): **substitui**, refeito pelo tema. Gravado antigo: funde **por cima** do que veio do cache, `{ ...local, ...remoto }` |
| `'remote'` | **não grava** | chamado | **substitui**: `{ ...semente, ...remoto }` — impede o cache local de vencer por acidente |

**O custo do `'hybrid'` no primeiro paint, que o integrador precisa conhecer antes de escolher:** o design
sai da semente/`localStorage` de forma **síncrona**, e o `onLoad` chega **depois** — então há um instante com
o tema do cache antes de o remoto vencer. Três saídas, e a escolha é do consumidor: aceitar o flash;
injetar o tema no HTML servido, para o primeiro paint já nascer certo; ou usar `strictBackendSync`, que
atrasa os `children` até o carregamento remoto terminar — trocando flash por espera.

**`tenantId` compõe a chave efetiva** — `` `${storageKey}::tenant:${tenantId}` `` — para que apps
multi-tenant na mesma origem não vazem tema entre inquilinos. A composição tem **fonte única**
(`resolveStorageKey`): todo ponto de leitura, de escrita e o filtro de `crossTabSync` consomem essa função,
nunca compõem a chave por conta própria. **Trocar `tenantId` recarrega:** a lib descarta o estado do inquilino
anterior e chama `onLoad` de novo para o novo, **sem remontar o Provider**.

> ⚠️ **Consequência que governa o design de token, e não é óbvia: em `'hybrid'`, com gravado sem o marcador de
> formato, chave ausente na fonte remota NÃO apaga a chave presente no cache local.** Para tirar um valor de
> circulação de fato, ele sai das **duas** fontes. No formato de escolhas o remoto substitui, e a chave ausente sai. É a mesma assimetria que faz valor persistido vencer default —
> ver [[07-responsividade-e-multidispositivo]] §6.1, regra 4.

### 4.4.2 O que a porta entrega — e recebe

`onSave(design, activeThemeId, format)` recebe o dicionário de tokens, **o `id` do tema ativo** e o
**marcador de formato**. O id e o marcador viajam como parâmetros, não dentro do payload — o payload é o dicionário de
tokens e nada mais, e misturar identidade com valor obrigaria todo consumidor a filtrá-la antes de gravar. O terceiro
argumento só vai quando há marcador; quem declara `onSave(design, id)` continua funcionando.

**`onLoad` devolve o que recebeu.** Ele pode devolver só o design (o formato mais simples, que continua
aceito) **ou** `{ design, activeThemeId, format }` (`SarakSavedDesign`); com o id presente, é o tema resolvido no boot (§4.3).
`null` ou `undefined` significa *nada gravado ainda* e não aplica nem grava coisa alguma. Sem o id de volta, o
consumidor guardaria *quais tokens* estão aplicados, mas não conseguiria restaurar *de qual tema eles vieram*.

**O dicionário gravado é só escolhas** ([[026-design-gravado-guarda-so-as-escolhas]]). Com o tema do id em memória, a lib grava
as escolhas (§4.3.3) com `format: 2` (`SarakDesignFormat`); o que a paleta calcula nunca é gravado e é refeito a cada carga. Sem
o tema em memória, grava o design completo, sem marcador: nunca se descarta um valor por não saber de onde ele veio. O design em memória
não muda: `useSarakUI().design`, o rascunho e o painel leem o design completo. Só o que vai para `onSave`, `onLoad` e o cache é esparso.

**A paleta escolhida vence a cor do tema e sobrevive a recarregar.** Quando o `colorPalette` gravado difere do que o tema declara, a
referência usa as cores **calculadas pela paleta escolhida** em todo papel que ela calcula, no lugar das que o tema e o host declaram. O
cálculo é o do painel (o valor, o modo e os tons da barra), sem a correção contra a cor declarada. O que o tema declara e a paleta
não calcula fica como está. O gravado leva só `colorPalette`, e o ajuste à mão feito depois é gravado como escolha. Quando o `colorPalette`
é o do próprio tema, vale a regra de sempre: a cor do tema vence (§4.3.4).

**Ao carregar:**

| O gravado | O que a lib faz |
| --- | --- |
| `format: 2` (do `onLoad` ou do cache) | refaz o design pelo tema do id, com as escolhas por cima, e **substitui** o que havia |
| sem marcador (dado antigo, ou importador que guarda só o 1.º argumento) | regra **L1**: tira toda chave que a paleta calcula e que o tema do id e o `config` do host não declaram, e preserva o resto. Isso remove a cópia do cálculo e o resto de outro tema; um ajuste manual de cor de papel no dado antigo não se distingue desse resto e se perde uma vez |
| tema do id ainda não em memória | funde como antes e refaz quando o tema chega (`useDeferredDesignRestore`); uma prop controlada ou uma edição do usuário cancela a espera |

A correção do dado antigo vale para a tela e **não grava na hora**: vira gravado no próximo `Aplicar`. O importador não limpa nada.

**A lib não grava sem mudança.** O boot e a hidratação — a local e a do `onLoad` — não chamam `onSave` e não chamam
`onThemeChange`; a única escrita da hidratação é a do cache local em `'hybrid'`, descrita abaixo. Só gravam a edição do usuário (com o atraso de 1,5 s) e
a aplicação explícita; e o mesmo par design + id não é gravado duas vezes seguidas. Os dois caminhos que aplicam tema
— o `Aplicar` do painel e o desfazer da última aplicação — anunciam o id **antes** de gravar (escolher um
tema na galeria ou na aba de modelos só altera o rascunho, [[06-painel-de-customizacao-e-preview]] §4), de modo que a primeira chamada de `onSave` leva o par certo.

**O formato do dado persistido não se descreve em prosa aqui**: a lib publica o artefato de referência
(formato, schema em dois dialetos e exemplo de ligação) — ver [[13-instalacao-e-atualizacao]]. Persistir é
**opcional**; a lib funciona inteira sem nenhuma das portas.

**Invariante do dado:** *tema da lib é imutável.* Alterar um tema embarcado não existe como operação — o
que existe é **criar um derivado**, que passa a viver no importador. É o que mantém o catálogo shippado
igual em todos os consumidores e o que torna a atualização da lib segura.

**O cache local guarda o par.** Em `'hybrid'`, o design fica na chave efetiva (formato de sempre) e o id do tema ativo na chave
companheira `<chave efetiva>::active-theme-id`. O design completo continua na chave efetiva, e é ele que pinta o primeiro quadro sem
esperar o tema sob demanda. Ao lado, `<chave efetiva>::choices` guarda as escolhas com o marcador, assinadas pelo completo que
acompanham. Quando a assinatura confere, as escolhas são a fonte da verdade; se o completo mudou sem elas, vale o completo, como
dado antigo. A sincronização entre abas escuta a chave efetiva. No boot, o id do cache vale até o `onLoad` responder (precedência da §4.3: prop
controlada > `onLoad` > cache > semente). O resultado do `onLoad` que difere do cache é **escrito de volta no cache** — sem `onSave`,
porque hidratação não é edição —, e assim outro dispositivo que trocou o tema não faz a próxima recarga pintar o tema velho.

**O host declara quando o boot injetado vence o cache:** `options.persistence.preferConfigOverCache: true` faz o `config` do host
pintar o primeiro quadro **e** ignora o id do cache (o par fica coerente: o id vem da mesma fonte que o design). Padrão `false`: o
cache continua vencendo, como antes. Para o primeiro quadro **antes do JavaScript**, o host escreve no HTML o CSS de
`sarakCreateThemeBootCss(design)` (fundo de `html`/`body` e `color-scheme`, com a cor validada pela mesma régua do tema).

**O `config` é o valor do host, salvo quando o host declara que ele é o design gravado.** Por padrão, o `config` vence a paleta e o tom
e não é gravado como escolha. Com `options.persistence.configIsSavedDesign: true` (`persistenceTypes.ts`), o que vem no `config` conta
como escolha do usuário:
- sobrevive à troca de tema, inclusive `keepPalette` e `savedPalettes`;
- é gravado em `onSave` com o resto das escolhas, sempre esparso.

Com a opção ligada, a extração e o rascunho do painel usam a mesma referência de host, sem o `config`. Assim, a troca de tema não leva
ao gravado nenhum valor do tema anterior. A opção é para o design que o usuário gravou ([[08-identidade-do-host-e-zero-marca]] §6, white
label), e não para uma cor que o sistema impõe. Uso: `docs/persistencia-de-tema.md`, seção `persistence.configIsSavedDesign`.

**A porta pode falhar.** `onSave` que rejeita a promessa mantém a alteração na tela, mostra o aviso localizado **só no Provider que
falhou**, não registra o par como gravado e é tentado de novo na próxima mudança (não em laço).

### 4.4.3 Valor oferecido no schema é contrato com o usuário final

Persistência e painel formam **duas portas que nenhum default alcança**: o tema salvo vence o default por
desenho (§4.4.1), e o painel oferece cada valor do schema como opção clicável ao usuário final.

Daí a regra que governa qualquer mudança de token: **trocar o default não conserta um valor ruim — só muda
quem cai nele por omissão.** Um valor que produz resultado quebrado ou é **consertado**, ou **sai do
schema**. Deixá-lo de pé e desviar o default é o conserto que passa em todos os gates e continua quebrado
na tela de quem já o tinha salvo.

**Os sete tokens de gráfico têm consumidor.** `chartColorPalette` (a cor da 1.ª série), `chartGridOpacity`,
`chartShowGrid`, `chartTooltipBg`, `chartType` (o formato quando o gráfico não diz qual), `chartThickness` e
`chartSmoothing` são lidos pelo motor de gráficos ([[03-superficie-publica]] §6.8): mudar um deles no tema muda o
gráfico desenhado. A paleta das séries é derivada das quatro cores de marca do tema (`chartColorPalette`,
secundária, destaque e terciária) e nunca usa cor de status ([[03-superficie-publica]] §6.8).

### 4.4.4 O que o tema declara — fontes, e os tokens que saíram

**Fonte é um valor da lista.** `bodyFont`, `headingFont`, `monoFont` e `identityFontFamily` recebem o `value`
exato de `THEME_FONTS` (`src/core/Design/schema/typography.ts`), no formato `"'Nome', categoria-genérica"`. A
mesma lista alimenta o seletor do painel, o manifesto das fontes embarcadas e (com `options.fonts: 'google'`) a URL do
Google; o carregador embarcado reconhece **só o valor exato** — outra grafia passa na validação (é pilha segura), mas
nenhum arquivo é carregado e a tela mostra a genérica. Uma família nova nasce de uma entrada de `THEME_FONTS` com o
`value` terminando numa genérica válida (`sans-serif`, `serif`, `monospace`, `cursive`) e do pacote `@fontsource*` que a
embarca; os `value` antigos nunca mudam (tema salvo guarda a string). O tema escolhe **pesos que a família tem**: das
variáveis entra só o eixo `wght`, das estáticas só os pesos com arquivo, e o navegador sintetiza o resto. A fonte
própria do host entra por `options.fonts.custom` (o catálogo da lib é o ponto de partida, não o teto), e a família
registrada vale em qualquer token de fonte; o tema exportado que a usa traz `requiresFonts` para o outro host
registrá-la. `identityFontFamily` aceita ainda o padrão, que herda a fonte de títulos do tema. Como o pacote leva as
fontes: [[05-build-e-distribuicao]] §2.2.

**Token que saiu do schema é descartado com aviso**, e o valor salvo cai no padrão (`removedTokenKeys.ts`, a
régua viva). Um tema não declara mais o que se fundiu num token que desenha nem o que não era de tema — a
lista de [[02-design-engine]] §10 é o que cada token desenha hoje. Saíram, por família: os três controles de
ruído viraram `bgNoiseDensity`; a família de movimento `anim*`/`easeMain`/`easeOut` virou `motion*`; os
tokens de peça interna do painel (pré-visualização de preset, largura do telefone, tecla, perspectiva e órbita
do motor visual) viraram constante do painel; duplicatas (`borderRadiusSm/Md/Lg`,
`contrastCurve`, `scrollbarWidth`, `scrollbarThumbColor`, `formLayoutDirection`, `layerElevationFactor`,
`matrixSearchBg`, `layerBackdropBlur`, `layerBackdropOpacity`) se fundiram no token que desenha;
`cardContentAlignment` (redundante com `cardTextAlign`), `tableActionPosition` (a tabela não tem coluna de ações) e
`cardImagePosition` (a opção padrão não tinha leitor) e `contentAlignment` (`maxContentWidth` já limita e centraliza a
região de conteúdo) saíram porque nada os desenhava; e
`aiPanelBg`, `identityRedirectUrl`, `industrialRegistry` e `inputSuccessColor` saíram sem
substituto. `layout` saiu do schema (as opções nunca tiveram regra) e segue como chave aceita do payload, que o painel usa. Opções que saíram: `systemTone` `dark`/`light` (fica `none` · `cyber` · `tactical`) e os materiais
`metallic`/`brushed`/`acrylic`/`matte`. Saíram também `securityShieldGlow`, `securityPulseSpeed`,
`trackingSubtle`, `typeScaleDisplay` (sem componente que os use) e `cardHoverLift` (duplicata de `cardHoverTranslate`).
A nota de cada mudança, com o destino do valor salvo, está em `docs/migracoes.md` (`## 8.0.0`).

**Os efeitos de cartão são alavancas do tema.** Spotlight que segue o cursor (`cardSpotlightOpacity`), traço
luminoso na borda (`borderBeamEnabled`, `cardSearchBorderBeamActive`), zoom da imagem (`imageCardHoverZoom`) e escala do
clique (`cardActionClickScale`) desenham de verdade e respeitam movimento reduzido; o que cada um faz está em
[[02-design-engine]] §10.4.

**O schema oferece as intenções que um tema declara**, sem sentinela: *sem animação* é `motionDuration*` em 0;
*pílula* é o máximo do raio do token (que já excede metade da altura do controle); `identityTracking` é em px. A
faixa de cada token tem uma fonte só (`src/core/Design/utils/tokenBounds.ts`: `constraints` manda), usada pelo
painel e pela validação.

## 4.5 Exportar — o substituto do "salvar no banco"

`buildThemeExportPayload` (`exportTheme.ts:40-46`) exporta o conjunto **COMPLETO** de tokens, não o
rascunho: `resolveCompleteDesign` (`:18-21`) parte de `getDefaultDesignState()` e sobrepõe o design
informado. Isso é a §4.1 aplicada na saída — **um tema exportado nasce completo, com todos os eixos**, e
portanto o consumidor que o cola em `customThemes` não herda o problema de "faltou um eixo".

`slugifyThemeId` (`:24-33`) transforma o nome livre num id estável kebab-case; `downloadThemeJson`
(`:49-63`) dispara o download no browser.

O caminho ponta a ponta: **painel → exportar JSON → colar em arquivo `.ts`/`.json` do repo do consumidor
→ passar em `customThemes`**. Este é o ciclo do **desenvolvedor**, e exige deploy.

## 4.6 Salvar em runtime — o ciclo do usuário final

O usuário final cria um tema no painel e o salva **sem acesso ao código**, por **uma** porta de escrita:
`options.theme.onSave` ([[011-tema-salvo-por-uma-porta-de-escrita]]).

A divisão de responsabilidade é assimétrica de propósito:

| | Quem guarda | Por quê |
| --- | --- | --- |
| Temas **internos** (o catálogo shippado) | a **lib**, sempre embarcados | são parte do artefato; o importador não os replica nem os versiona |
| Temas **criados pelo usuário** | o **importador**, via `onSave` | a lib não tem backend ([[003-remocao-backend-proprio]]) |
| Tema **aplicado** | o importador, via `persistence.onSave` (§4.4.2) | é seleção, não catálogo |

**Não existe porta de leitura, e isso é decisão, não lacuna:** a leitura já é a prop `customThemes` — o
importador devolve os temas salvos por ali, no boot. Uma segunda porta criaria duas fontes para o mesmo
dado. **Apagar tem porta**, simétrica à de escrever ([[017-porta-de-apagar-tema-simetrica-a-de-escrever]]):
`useSarakUI().deleteTheme(id)` tira o tema da coleção **da sessão** e chama `options.theme.onDelete(id)`, quando
configurada. O armazenamento continua do importador — `onDelete` é o ponto em que ele remove o tema da própria
fonte, e a lib não toca nela. Id desconhecido não faz nada.

**Os gestos do painel.** O painel oferece quatro: Salvar (substitui o tema do importador em edição, mesmo id), Salvar como novo,
Duplicar (nome `"X (cópia)"`) e Novo tema. A porta recebe `onSave(theme, operation)` com `operation` `'create'` ou `'replace'`
(`SarakThemeSaveOperation`); o segundo argumento é opcional, e quem implementa `onSave(entry)` segue funcionando.

- **Tema embarcado não se sobrescreve nem se apaga.** `saveTheme` e `deleteTheme` lançam para id do catálogo da lib; editar um
  embarcado é salvar uma cópia com outro id.
- **Tema do importador só de leitura.** Um tema em `customThemes` com `readOnly: true` (`SarakThemeEntry`, `themeTypes.ts`) é tratado
  no painel como os do catálogo da lib. O menu oferece "Duplicar" no lugar de "Salvar tema", o painel não oferece substituir nem
  apagar, e o `onSave` nunca recebe aquele id (`useThemeCustomizationActions.ts`). Sem `readOnly`, valem os quatro gestos.
- **O id novo é único** contra o catálogo inteiro (embarcados e do importador), com sufixo `-2`, `-3`… (`createUniqueThemeId`).
- **O tema entra na coleção da sessão antes do `onSave`.** Se o importador rejeita, o erro propaga, o painel avisa e o tema permanece
  na sessão: perder o tema por falha do backend do importador é o pior desfecho.
- **Apagar** tira o tema da coleção antes de chamar `onDelete`; se `onDelete` rejeita, o tema volta à coleção e o erro propaga.

**Degradação quando a porta não está configurada:** a ação de salvar não aparece. Não há erro, não há botão
morto — o consumidor que não implementou `onSave` simplesmente continua com o ciclo de exportar (§4.5).

**Paleta salva não tem porta própria** ([[027-paleta-do-tema-paleta-por-cima-e-paletas-salvas-no-design]]). A lista mora no design do sistema, no token `savedPalettes` (texto, funcional, padrão vazio): cada item é `id|nome|valor` (o `valor` é o `colorPalette` `custom:…`), separados por `~`, e o leitor é `savedPalettesOf` (`palette/savedPalettes.ts`). O nome repetido substitui; o teto é de 24 paletas e de 40 caracteres no nome, com o nome limpo do que abriria string ou bloco numa variável CSS. A validação descarta item inválido (`normalizeSavedPalettes`). A lista vai e volta pelo mesmo `persistence.onSave`/`onLoad` do design (§4.4.2), e no formato de escolhas ([[026-design-gravado-guarda-so-as-escolhas]]) só a lista com itens é gravada. Escolher uma paleta salva é escolher o `valor` dela como `colorPalette`.

**Trocar de tema não apaga as escolhas do sistema que o tema não declara.** `keepPalette` e `savedPalettes` estão em `THEME_PRESERVED_KEYS` (`compose.ts`): o valor do design anterior fica, e também fica quando o tema aplicado traz o padrão do schema para a chave, como faz um tema salvo pelo painel.

## 4.7 Preferência do usuário — sobreposta ao tema, nunca gravada nele

> A prévia e a galeria do painel também recebem a preferência de modo por cima do rascunho, com a contraparte do tema **do
> rascunho** (o escolhido na galeria; sem ele, o resolvido) — e o rascunho salvo continua sem preferência
> ([[06-painel-de-customizacao-e-preview]] §6).

O tema é do administrador e do sistema inteiro; a **preferência** é de cada usuário
([[016-preferencias-do-usuario-separadas-do-tema]]). Os componentes recebem o **design efetivo** — o tema
com as preferências oferecidas aplicadas por cima —, e **só o tema é persistido como tema**. O painel edita
o tema, nunca o design efetivo de quem o está usando: a fonte grande que o administrador escolheu para si
não entra no tema que ele salva.

**O conjunto é fechado:**

| Preferência | Valores | O que sobrepõe no tema |
| --- | --- | --- |
| modo | claro · escuro · sistema (acompanha a troca do sistema operacional) | o modo — só as chaves que carregam modo (abaixo) |
| tamanho da fonte | pequeno · médio · grande | `bodySize`: pequeno é a base menos `preferenceFontSizeReduction`, grande é a base mais `preferenceFontSizeIncrease` (px, de 0 a 6, padrão 2 cada, piso de 8 px); médio é exatamente a base do tema. O rótulo de `bodySize` é o valor em px |
| navegação | topo · lateral | `navigationStyle` |
| navegação recolhida | sim · não | `isNavHidden` |
| largura da lateral | número, entre `sidebarMinWidth` e `sidebarMaxWidth` | `sidebarWidth`, só com `sidebarResizable` ligado no tema |
| idioma | um dos habilitados no tema | `language` — só se o tema oferece **e** habilita o idioma escolhido (abaixo) |

**O tema decide o que é oferecido**, por token de tema — um por preferência, com três posições: **não
oferecida**, **no menu**, **fixa na barra**. É token, e não campo à parte, porque é o administrador quem o
escolhe em runtime, no painel: persiste pelo mesmo caminho do resto do tema. Padrão de fábrica: modo e idioma **fixos na
barra** (`pinned`), tamanho da fonte, navegação e navegação recolhida **no menu** (`menu`; `src/core/Design/schema/preferences.ts`), a
mesma composição da barra de [[05-cromo-e-slots]] §2.2.2. **Chave ausente vale o padrão de fábrica** — um design
aplicado por substituição, sem essas chaves, mostra a barra como a fábrica a monta. Preferência não oferecida é ignorada, mesmo que o usuário a tenha salvo antes.

**O host escolhe o modo inicial.** `options.preferences.defaultColorMode` (`light`, `dark` ou `system`) vale
enquanto o usuário não escolheu um modo — `system` acompanha o sistema operacional em tempo real. A escolha do
usuário vence; o padrão do host nunca é gravado, e é ignorado se o tema não oferece a preferência de modo.
**Preferência só é gravada quando o usuário escolhe** (`updatePreferences`): a hidratação, a carga do `onLoad` e a
sincronização entre abas não gravam nem chamam `onSave`.

**A troca de modo mexe só nas chaves que carregam modo** — as que a contraparte declara (§2.1):
1. pedir o modo em que o design já está **não muda nada**;
2. mudando de modo, essas chaves vêm da contraparte no modo oposto ao nativo, e do próprio tema no nativo —
   qualquer que seja o modo em que o tema foi salvo;
3. todo o resto é o design atual do tema. Tema sem contraparte cai no fallback sintetizado (§2.1).

**O idioma que vale é um só**, e é ele que a lib aplica, que o seletor mostra e que o host lê: a
preferência do usuário, **se** o tema oferece a preferência de idioma **e** o idioma escolhido está em
`enabledLanguages`; senão, o idioma do tema. Uma preferência salva para um idioma que o administrador
desabilitou depois deixa de valer. **O host lê esse valor em `useSarakUI().design.language`** — nunca a
preferência crua, que ignora as duas condições e, quando o usuário nunca escolheu, é vazia.

**Persistência:** por usuário, no `localStorage`, com chave própria isolada por tenant (§4.4.1), gravada
**no ato da escolha** — a navegação por recarga de página não pode perdê-la — e sincronizada entre abas. O
host que quiser guardar no servidor usa a porta opcional `options.preferences` (`onSave`/`onLoad`); a lib
não conhece o usuário, e quem associa a preferência a ele é o host, pela porta. Leitura e escrita pela
aplicação: `useSarakPreferences()`.

> **No `localStorage`, a preferência é por navegador, não por pessoa.** Num computador compartilhado, as
> pessoas compartilham a preferência até o host usar a porta.

# 5. O catálogo shippado — números DERIVADOS

A contagem de temas, presets e chaves do gabarito **não é fixada aqui** — é a lição do achado **32**
([[15-divida-conhecida]] §6): total em prosa envelhece a cada tema novo. A fonte viva é `npm run audit`
(roda `auditor_presets`, que imprime os temas globais (`SARAK_ALL_THEMES`), presets de componente, o total de
itens auditados e o gabarito vivo de `getScaffold()`).

Arquivos: `src/core/Design/presets/themes/` (temas + `index.ts` + `boot.ts` + `loaders.ts` + `registry.ts` + `all.ts`
+ `catalog.generated.ts` + `compose.ts` + `reference.ts` + `color-engine.ts`)
e `src/core/Design/presets/components/`, cujo índice é o registro de grupos `registry.ts`. `ALL_COMPONENT_PRESETS` sai dele. Cada grupo declara a decisão do painel onde mora, o tipo de amostra, a área de tokens que pode escrever e as opções destacadas. Quantos grupos e presets há sai do registro, nunca daqui.

**Tema que sai do catálogo** *(2026-11-12)*:
- O id vai para `SARAK_REMOVED_THEME_IDS` (§4.3). Um teste confere que nenhum id da lista volta a `SARAK_THEME_PRESET_IDS`.
- Tirar um id muda o tipo público, então é quebra (`03-versionamento-e-release.md`). A nota em `docs/migracoes.md` diz o que vê
  quem tem o id gravado.
- O primeiro a sair foi o `synthwave-retro`, na 9.0.0.

**Temas resgatados da lib antiga** *(2026-11-12)*. São sete temas da lib de antes da `v1.0.0` (commit `7c4dbaed`), escritos como
temas **novos**:
- Nenhum tema que já existia mudou.
- Quando há homônimo no catálogo, o resgatado leva o sufixo `-classic` no id e "Classic" no nome (por exemplo `cyberpunk-neon-classic`).
  Quem não tem homônimo fica com o id original (`nature-breeze`, `dot-matrix-elegant`).
- Os originais eram só escuros: a contraparte clara de cada um é desenho novo. Nature Breeze e Neo Brutalism Classic têm modo nativo
  claro.
- Os sete seguem as mesmas regras de todo tema embarcado: paleta calculada, tom de barra ligado a uma Personalidade, todo token
  estético declarado e carga sob demanda.
- A barra lateral deles tem a anatomia da lib antiga: item ativo `bar`, borda da moldura (`sidebarBorderSide` diferente de `'none'`) e
  avatar `icon`. Nenhum grava cor de ícone, de rótulo ou de título de seção da barra (`sidebarIconColor`, `sidebarItemTextColor`,
  `sidebarCategoryColor`): a paleta calcula essas cores (`themeBars.test.ts`).
- A diversidade deles se mede por `themes:diversity` e `themeSetCoverage`, fora dos critérios de `--new`: o resgate perto do
  homônimo é intencional.
- Valor original que o contrato atual não aceita segue o padrão de hoje, e não volta ao schema.

**Os temas embarcados tiram a cor de uma paleta.** Todo tema embarcado declara `colorPalette` com um preset de
`src/core/Design/palette/presets.ts`; o que ainda declara de cor é sobrescrita justificada, com uma linha de motivo ao lado, e a
sobrescrita no `design` tem a sua na `contraparte` (`themePalettes.test.ts`). Quantos presets há por tipo sai do registro
`SARAK_PALETTE_PRESETS`, nunca daqui. Um preset não pode usar os ids `default`, `matrix`, `neon`, `slate` nem `sunset`
(`SARAK_LEGACY_PALETTE_IDS`): eram valores do `colorPalette` antigo e podem estar em tema salvo por importador. Um id publicado não sai do registro: a curadoria muda a cor, nunca
o id, porque um id desconhecido compõe sem paleta.

**A harmonia do preset é aprovada à vista.** A semente declarada pode sair do ângulo do tipo até o limite de `presets.test.ts`, que também guarda as exceções de croma com nome. O teste mira a beleza do preset, não a precisão do ângulo. Os números moram no teste e no registro, nunca aqui.

**A curadoria não abre exceção nova.** Uma paleta nova cuja secundária ou acento sai da harmonia do tipo fica com a base e o tipo. A
semente fora é recalculada no centro da faixa do tipo, com a luminosidade e o croma OKLCH da cor escolhida, trazidos para dentro do
sRGB. Quando o croma fica abaixo do piso de `presets.test.ts`, a luminosidade da semente anda o mínimo, no mesmo matiz, até alcançá-lo.
Base que faz o texto de marca passar da régua da §4.3.4 anda só em luminosidade, com o mesmo matiz, no menor passo que a faz passar.

**O nome de cada paleta está no catálogo de textos, nos seis idiomas.** `SARAK_PALETTE_PRESET_TEXT_KEYS` (`presets.ts`) liga o id à
chave; os textos ficam em `catalogEntries.palette.ts` e, por tipo de harmonia, em `catalogEntries.palettePresets<Tipo>.ts`.
`presets.test.ts` cobra o nome de todo preset nos seis idiomas, sem repetição.

**Cada tema declara a própria barra de rolagem** *(2026-11-30)*. O tom do polegar (`scrollThumbTone`) e a forma (`scrollWidth`,
`scrollRadius`, `scrollPadding` por tamanho e as três opacidades) combinam com a identidade do tema e com a Personalidade mais
próxima dele. `themeScrollbars.test.ts` e `browser-tests/rolagem-dos-temas.spec.ts` travam:
- o tom declarado, que é a cor computada do polegar;
- ao menos 2 px de cor no polegar em todo tamanho (`scrollWidth − 2 × scrollPadding`), também no padrão do schema (folga `{ mob: 0, tab: 1, desk: 2 }`);
- polegar × fundo ≥ 2:1 em repouso e ≥ 3:1 no hover, nos dois modos;
- 6 px de largura no desktop dos temas de rolagem fina (`sarak-sovereign`, `nebula-space`, `minimalist-airy`, `editorial-ink` e `aurora-veil`).

**O texto fixado da barra lateral passa em todo tom de barra.** O tema que fixa `sidebarItemTextColor` (sobrescrita justificada)
precisa que ele siga legível sob os tons de barra do painel (`bar-tone-*`), e `presetsReadable.test.ts` reprova quando não segue. O
caminho usado é fixar também `sidebarColor`: a barra desse tema não muda de cor com o tom de barra, como em todo tema que fixa a
cor da barra.

**Preset de estrutura não escreve cor.** Um preset de componente escreve só tokens da área que o grupo declara, e nenhuma cor: nem token `type: color`, nem literal de cor em valor de texto. `sidebarTone` e `topbarTone` são papel da paleta, não cor (§4.3.4); por isso um preset de barra pode trocar o tom para se distinguir de outro, como a Compacta (`sidebar-compact`, tom `surface`) faz em relação à Limpa. Os presets publicados que já escreviam cor ficam em `LEGACY_COLOR_PRESET_IDS`, uma lista que só encolhe. O `id` de um preset publicado nunca muda nem sai (`PUBLISHED_PRESET_IDS`). Todo preset, aplicado sobre os temas embarcados nos dois modos, mantém os pares de legibilidade da paleta. Os testes são `presetCatalog.test.ts` e `presetsReadable.test.ts`.

**O card de cada tema é gerado do tema.** `npm run card-presets` (`scripts/generate-theme-card-presets.ts`) lê cada tema embarcado e grava `cardsThemes.generated.ts` (`THEME_CARD_PRESETS`, id `card-theme-<tema>`), com os tokens de card que o tema declara e nenhuma cor. O `card-presets:check` corre no `build` e reprova o gerado que diverge dos temas. Os cards escritos à mão (`LEGACY_CARD_PRESETS`) ficam ao lado dos gerados: o gerado não carrega cor, e por isso não os substitui.

**Textura do card.** Cada preset de textura do card (`CARD_TEXTURE_PRESETS`, `cards.ts`) grava `cardTextureType` e a própria `cardTextureOpacity` (`CARD_TEXTURE_OPACITY`). O grupo `cardTextures` escreve os dois tokens. A textura do card é desenhada só numa moldura nas bordas do card e some atrás do conteúdo (`_atmosphere.css`):
- a máscara do `::after` tem `--sarak-card-texture-frame` (20 px, abaixo do respiro interno do card), e o texto fica sobre fundo limpo;
- as texturas de traço fino desenham, só no card, com traço de 2 px e opacidade cheia;
- a textura do fundo não passa por essa regra.

As destacadas (`FEATURED_CARD_TEXTURES`, `registry.ts`) são as que diferem do card sem textura em ao menos 2% dos pixels, nos dois modos, cada uma na menor opacidade que passa. As demais ficam em "Ver todas".

**Gráficos por estilo.** Os presets do grupo `charts` (`CHART_PRESETS`, `dataPresets.ts`) escrevem só estilo: `chartThickness`, `chartSmoothing`, `chartShowGrid` e `chartGridOpacity`. Nenhum grava `chartType`, e nenhum nome diz um tipo (Suave, Reta, Forte, Com grade, Fina; `presetCatalog.test.ts` reprova). O tipo é do importador, no `type` do componente. O `chartType` fica só no ajuste fino, como "Tipo padrão (quando o componente não define)" (`COVERAGE_GAPS`, `fine-tuning`).

**A cobertura é medida.** Os presets cobrem ao menos 60% dos tokens estéticos sem cor (`coverage.ts`, `npx tsx scripts/measure-preset-coverage.ts`). Todo token de fora tem motivo declarado em `COVERAGE_GAPS`: sem efeito visível isolado, só faz sentido no ajuste fino, ou fica para uma rodada seguinte. A lista só encolhe, e o teste confere os dois sentidos.

**Nome e descrição do preset vêm do catálogo, nos seis idiomas, fora do boot.** O português é o `name` e a `description` do próprio preset. Os demais idiomas ficam em `src/core/i18n/presetTexts/`, lidos só pelo painel (`usePresetText`).

**Personalidades** (`personalities.ts`). As dez Personalidades são presets compostos. Cada uma nasce dos presets do registro (`parts`), e o que nenhum grupo cobre vem em `extra`, como a orientação (`navigationStyle`), a posição da marca e o tom das barras. Elas não escrevem nenhuma cor, `colorPalette` nem `mode`. Em barras, declaram `sidebarTone` e `topbarTone`, nunca `sidebarColor` nem `topbarColor`, e os cinco tons aparecem no conjunto. Duas Personalidades diferem em ao menos 8 tokens de estrutura com efeito visível. Todas mantêm os pares de `PAIRS` com todas as paletas do registro, nos dois modos. Os textos ficam em `presetTexts/personalities.ts`, nos seis idiomas. O teste é `personalities.test.ts`, e o spec de navegador mede a legibilidade do cromo nas dez e nos temas embarcados.

## 5.1 Todo fundo que a lib entrega funciona offline

Nenhuma atmosfera shippada busca recurso em servidor de terceiro. As de tela cheia — as que o painel
oferece como "mídia" — são **geradas pelo motor de textura da própria lib** (`_atmosphere.css`), e cada uma
grava `globalBackgroundImageUrl: ''` ao ser aplicada, para **limpar** uma URL herdada de um preset aplicado
antes. As demais saem de `TEXTURE_OPTIONS` do schema, por paridade 1:1.

**Isto é contrato, não conveniência.** Uma lib que se instala e funciona sem configuração
([[01-forma-do-produto-e-modos-de-consumo]]) não pode entregar uma opção que depende de um domínio que ela
não controla: o link morre, o dono do domínio troca o arquivo, a rede do consumidor bloqueia o host — e o
sintoma chega como *"escolhi o fundo e não aconteceu nada"*, indistinguível de um bug da lib. Fundo
hospedado por terceiro é dívida com data de vencimento desconhecida.

**Consequência para quem escreve tema ou preset:** um valor de `globalBackgroundImageUrl` apontando para
fora da origem do consumidor não entra no catálogo shippado. O predicado de mídia
([[10-seguranca-e-acessibilidade]] §2.1 c-bis) **aceita** `https://` — porque o consumidor tem todo direito
de apontar para a mídia dele —, mas o que a **lib** entrega pronto sai do motor de textura ou de um ativo
do próprio consumidor.

## 5.2 A diversidade do catálogo é MEDIDA, não afirmada

**A referência não muda com o catálogo.** O par de referência segue sendo `minimalist-airy` + `sarak-sovereign`
*(decisão do dono)*: é dali que o consumidor clona (§4.1), e trocá-la mudaria a base de
quem já integrou. O catálogo ao redor dela pode crescer, encolher ou ser reautorado — e já foi as três
coisas.

**O que a medição existe para impedir.** O catálogo já morou inteiro num canto só — escuro, primária neon,
família ciano/magenta — e isso aconteceu **sem** nunca ter havido gerador de paleta. Homogeneização não
precisa de fórmula; basta ninguém medir. **Quantos temas existem, e como se distribuem, não se escreve
aqui:** é `SARAK_THEME_PRESET_IDS`/`SARAK_ALL_THEMES` e a saída do script, que são a fonte viva (achado **32** —
cifra em prosa envelhece).

**Agora se mede:** `gates/scripts/audit/verify_diversity.ts` (+ `npm run themes:diversity`) emite modo, família de
matiz, H/S da primária, luminosidade do fundo, raio, borda, blur e densidade de todo `SARAK_ALL_THEMES`, e avalia os
critérios de distância (o modo `--new <ids>` mede um grupo de temas novos contra os existentes). A mesma execução
confere os estilos de item ativo e os tratamentos de fundo da sidebar e da topbar: cada orientação precisa ter pelo
menos três estilos ativos e três tratamentos de fundo no catálogo. A geometria e o comportamento da navegação seguem
funcionais e uniformes; texto, moldura, fundo, forma do ativo, densidade e ícones da barra são eixos estéticos (§5.3).
**Diversidade deixou de ser afirmação e virou saída de script.**

> 🔴 **A armadilha que o próprio instrumento trouxe, e que vale como aviso permanente.** Ele nasceu com os
> buckets estruturais calibrados em intervalos que o dado **nunca alcança** — raio `0..120` quando o real é
> `0..32`, borda `0..20` quando o real é `0..4`. Resultado: dois dos quatro eixos **nunca saíam da banda 1**, e
> o critério estrutural passava por sorte. **Faixa que o dado não alcança não mede — só concorda.** Os limites
> agora são **derivados dos temas existentes**, e um teste exige que cinco temas idênticos **reprovem**.

> **A lista de temas e a lista de presets NÃO são transcritas aqui de propósito** (Regra 4 da campanha).
> Elas se leem no código (`SARAK_ALL_THEMES`) e no catálogo gerado. Um tema novo entra amanhã e este
> documento continuaria dizendo "18" — que é exatamente como uma spec vira mentira.

**As lacunas medidas estão cobertas.** O catálogo tem tema claro amarelo, claro neutro, escuro de fundo médio e escuro de cor contida,
as quatro lacunas que a medição de 2026-11 apontou.

**A cobertura do conjunto é teste** (`src/core/Design/presets/themes/__tests__/themeSetCoverage.test.ts`, com
mutação): os temas embarcados usam juntos pelo menos 15 texturas de cartão, 10 fontes de título, as 3 famílias de ícone
com pelo menos 4 pesos e os 4 modos de gradiente, e nenhum par repete a combinação textura de cartão + estilo de botão
+ fonte de título. Um tema que empobrece o conjunto reprova aqui, mesmo passando na diversidade.

Nem todos os presets são escritos à mão: parte é **derivada** de listas de opções — `TEXTURE_PRESETS` e
`CARD_TEXTURE_PRESETS` saem de `TEXTURE_OPTIONS`, `BUTTON_STYLE_PRESETS` de `BUTTON_STYLE_OPTIONS`,
`TYPOGRAPHY_PRESETS` de `THEME_FONTS` (`presets/components/*.ts`, todos por `.map()`). Derivar em vez de
duplicar é o que mantém preset e enum do schema em sincronia sem gate extra.

## 5.3 O tema embarcado declara todo token estético, e nenhum funcional

O schema separa os tokens em **estéticos** e **funcionais** (`kind` e `modeDependent` de cada token,
[[04-contrato-de-tokens-e-paridade]] §2.3; o critério em [[02-design-engine]] §10.15). Todo tema embarcado:

- declara **todos os estéticos** no `design` (o modo principal) e, na `contraparte`, **todos os estéticos que carregam
  modo** — geometria, tipografia e movimento ficam com o modo principal, e é isso que preserva a identidade entre os
  dois modos;
- **não declara funcional** nenhum (navegação, alvo de toque, larguras e posições do cromo, camadas, breakpoints,
  movimento reduzido): eles valem o padrão do sistema, igual em todo tema. Um tema que quer "sem movimento" usa os
  tokens estéticos de movimento (durações e entradas mínimas), não `reducedMotion`;
- escolhe `texture` e `cardTextureType` que sirvam aos **dois** modos, porque os dois não carregam modo.

**Cor por paleta.** O `colorPalette` cumpre a declaração de cor: o `theme-completeness:check` não cobra do tema a cor que a paleta
calcula. Onde esta seção diz que o tema declara uma cor, vale o design composto (`composeThemeForMode`), que é o que o
`auditor_contraste` e o medidor de diversidade leem.

**Identidade do cromo.** Cada tema declara também o conjunto estético das duas barras: texto dos itens, hover, categoria
e marca; moldura; tratamento do fundo; forma do item ativo; densidade; ícones; e, na topbar, separador, blur e sombra.
Os 16 valores cromáticos e de sombra que carregam modo aparecem na `contraparte`; geometria e escolhas de estilo ficam
no `design` principal. **A faixa da marca é a exceção:** ela vale nos dois modos (§4.3.4). O tema que declara
`sidebarBrandBackground` ou `topbarBrandBackground` o faz uma vez, no `design`, com o valor do seu modo; a contraparte não o redeclara, e
o texto da faixa não é declarado (é o do contraste). A isenção é `SAME_IN_BOTH_MODES_KEYS`
(`gates/scripts/contrato/helpers/theme-completeness-core.ts`), e `themePalettes.test.ts` confere que, em todo tema embarcado, as duas
faixas são iguais nos dois modos e o texto delas passa a 4,5:1. `sarak-sovereign` mantém os padrões do schema. O auditor de contraste verifica os textos inativos,
hover, categoria e marca sobre a barra correspondente nos dois modos; o item ativo também continua coberto.

**A trava é o `theme-completeness:check`** (`gates/scripts/contrato/check-theme-completeness.ts`): reprova estético
faltando, estético com modo faltando na `contraparte` e funcional declarado. A exceção por tema
(`gates/allowlists/themeCompletenessPending.json`) está **vazia**, e um tema completo que continue nela também reprova.
**O peso de cada tema** (o módulo sozinho, minificado, gzip) tem teto de **15 KB**, medido por `npm run boot:measure`
(`PER_THEME_CEILING_BYTES`, `scripts/measure-consumer-boot.mjs`); o boot leva só o tema padrão (§4.3.2). O número é decisão do dono
(2026-10-24): o peso só conta no carregamento sob demanda, nunca no uso, e o tema é aplicado uma vez e quase não é trocado; até ~12 KB
nenhuma troca é sentida em rede alguma, e o custo aceito acima disso é a galeria do painel mais lenta em rede ruim. Conteúdo pesado
(imagem, SVG de textura, fonte) **nunca** entra no módulo do tema — vai como arquivo próprio, sob demanda. Se o teto voltar a apertar,
enxugar sem perda visual (guardar só o que difere do padrão e recompor ao carregar) vem antes de subir.

**Papéis de cor de texto.** Todo tema embarcado declara, nos dois modos, `titleColor`, `subtitleColor`, `emphasisColor` e
`cardTitleColor` distintos do texto corrido (`textColorMaster`): o título se separa por matiz ou luminosidade, o subtítulo fica entre
os dois e o destaque usa o acento do tema; o `auditor_contraste` mede os três contra o fundo e a superfície do cartão. Um `config` do
host em modo claro que **não** declara esses papéis recebe os do par claro do tema de base, nunca os do escuro.

**Arte de fundo.** Todo tema embarcado declara `globalBackgroundPosition` (rola com o conteúdo ou fixa na janela; [[02-design-engine]] §10.1).

**Largura.** Os temas embarcados declaram `maxContentWidth: fluid` ([[05-cromo-e-slots]] §2.4).

**A barra.** Todo tema declara os tokens de identidade das duas barras ([[05-cromo-e-slots]] §2.4) — e a contraparte, os que carregam
modo —, com uma direção própria (lateral distinta do topo onde faz sentido); a contraparte clara conserva a assinatura do tema
(textura, matiz, forma do item ativo). O contraste de item inativo, ativo, hover e categoria é medido pelo `auditor_contraste` nos dois
modos, e a diversidade do conjunto (§5.2) cobre os eixos da barra: estilos de item ativo e tratamentos de fundo distintos entre os 19.

O que cada tema embarcado demonstra da lib (o arquétipo, os tokens que carregam a personalidade) está no guia do kit,
na tabela de arquétipos da §3.9 ("Importe por identidade visual") de `sarak-ui/GUIA-FRONTEND.md`, gerada do catálogo de temas
(`scripts/generate-consumer-kit.mjs`), e não se
transcreve aqui (§5.2). O roteiro de
conferência visual de cada tema, nos dois modos, em desktop e celular, é `docs/roteiro-de-validacao-dos-temas.md`.

# 6. Anti-drift — as travas

Um tema é dado solto. Sem trava, ele apodrece em silêncio: o schema muda, o tema fica com chave que não
existe mais, e ninguém vê. Cada instrumento pega uma classe diferente de rot — as quatro primeiras cobrem a
**estrutura** do tema; a §6.5 é a única que olha o **resultado visual**.

## 6.1 `auditor_presets` — chave órfã

Compara **todo** tema/preset shippado contra o `getScaffold()` vivo (delega a `verify_presets.ts`).
Saída atual (`npm run audit`): gabarito vivo, itens auditados (temas + presets) e **0 chaves órfãs** —
o número que importa é o de órfãs, não o total auditado. Roda dentro de `run_audit` — ver
[[01-gates-e-baseline]] §2.1.

## 6.2 `tokenContractParity.test.ts` — valor fora do próprio contrato

`src/core/Provider/utils/__tests__/tokenContractParity.test.ts` audita **todo valor shippado pela lib**
(defaults do `MASTER_DESIGN_MAP` + todos os temas e presets de `SARAK_ALL_THEMES`) com `auditTokenContract`
(`validation.ts:170-182`) — a função **pura** que reusa `coerceTokenValue`, o mesmo predicado do runtime.
Por isso a auditoria **nunca diverge do comportamento real**.

> ### A lição permanente: amostra de console NÃO é auditoria
>
> O problema apareceu como uma enxurrada de avisos no console do consumidor — **9 tokens** visíveis. A
> auditoria exaustiva achou **117 violações em 21 tokens** (`plan/40.4` §Achado). Os defaults estavam
> 100% limpos; todo o drift vinha de **valores nos temas/presets shippados**.
>
> O console mostra só o que o boot **tocou**. Se a régua tivesse sido a amostra, 12 tokens continuariam
> quebrados e a spec teria sido declarada concluída. **Toda auditoria de dado shippado tem de ser
> exaustiva e determinística — nunca observacional.**

## 6.3 `shippedThemesConsoleClean.test.ts` — a propagação de fato

`src/core/Provider/utils/__tests__/shippedThemesConsoleClean.test.ts` carrega cada tema shippado
(`it.each(SARAK_ALL_THEMES...)`) pelo caminho do boot real (`{...defaults, ...tema}` por `validateDesign`) e afirma **zero** aviso
"fora do contrato". É a prova de que a correção chegou ao caminho que o consumidor executa — não só ao
predicado testado em isolamento.

## 6.4 O gerador consome o gabarito vivo

`scripts/generate_themes.ts:35` chama `getScaffold()` **em tempo de execução**. Ele substituiu um
`masterTemplate` hardcoded que, nas palavras do próprio comentário (`:7-9`), *"já nasceu desatualizado"*.
Um gerador que carrega a própria cópia do dicionário fabrica drift a cada execução.

O gerador dos presets de card (`scripts/generate-theme-card-presets.ts`) segue a mesma regra: ele lê os temas, e o `card-presets:check` compara o gerado byte a byte.

## 6.5 `auditor_contraste` — a única trava que olha o RESULTADO, não a estrutura

As quatro acima perguntam *"o tema tem as chaves certas, com valores dentro do contrato?"*. Um tema pode
passar nas quatro e ainda entregar **texto ilegível** — foi exatamente o que aconteceu: `auditor_presets`
verde com **12 dos 18** reprovando AA, e ninguém sabia.

`verify_contrast.ts` mede **os pares texto/fundo que os componentes desenham** (a contagem sai na execução; ver §6.7), a **4,5:1 em todos** (a WCAG só permite 3:1 para
texto grande, ≥24px; onde o `textColorMuted` renderiza são 9–14px). Cor com alfa é **composta** sobre a
cadeia de fundo, não pulada, e **toda cadeia termina numa base opaca**, `colorBgBody`: barra, botão,
superfície ou item ativo translúcidos são medidos sobre o corpo. **Duas passadas**: o modo nativo do tema e a
contraparte. Baseline: **0 e 0**, e nenhum par-tema pulado. **Os pares seguem o papel da barra** (`pairsFor`). Numa barra de tom contrastante, o texto do corpo deixa de ser medido sobre ela, e entram os pares do texto da própria barra (`createPalettePlan`). Sem tom contrastante, valem os `PAIRS` de sempre. Duas regras do cálculo ficam fora do gate, que mede o tema como declarado: os pares da
parada clara do degradê (o branco a 16% não é token de tema) e o `beat` do item ativo. Quem as cobra são `gradient-bar-contrast.test.ts` e
`nav-active-over-inactive.test.ts` (§4.3.4).

> ⚠️ **`pulado` não é `aprovado`.** Um par só é pulado quando o valor não se resolve (`hsl()`, `var()`,
> gradiente) ou quando o tema declara o **próprio** `colorBgBody` translúcido: o gate **declara** em vez de
> chutar uma cor. A **R31** segue **⚠️** mesmo com todos os temas shippados verdes porque o par de texto de
> status continua fora da lista: conformidade verde não é cobertura plena.

**O que ele não cobre, por desenho:** o tema do **consumidor**. A R31 promete AA nos temas shippados; dado
de terceiro é do terceiro — e desde a decisão **D** (§4.3.1) esse dado chega à tela como foi escrito.

## 6.6 Valor de tema fora do contrato numérico é acusado

`validateDesign` corta em runtime o número fora da faixa (o consumidor não quebra). Para o que a **lib embarca**, o
corte silencioso escondia a intenção do autor: `auditTokenContract` acusa o valor fora de `min`/`max` (inclusive em
cada ponto responsivo) e fora da grade do `step` (`isOffTokenGrid`, `tokenBounds.ts`), o `tokenContractParity.test.ts` falha, e o `panel-contract:check` confere temas e presets
([[00-regras-e-invariantes]] R44).

## 6.7 O contraste mede o que o componente desenha

`verify_contrast.ts` mede os pares que os componentes de fato pintam, nos 14 temas × 2 modos: inclusive a cor
primária, as de status e a de erro de campo **como texto** sobre o corpo e o cartão (botão contorno e fantasma,
link, badge suave, mensagem de erro), a tinta de hover sobre a superfície e o par real do botão primário
(`btnPrimaryText` sobre `btnPrimaryBg`). Consequência para quem desenha tema: **a primária é também cor de texto** e
passa 4,5:1 sobre o corpo nos dois modos. O texto sobre cor sólida (badge sólido, botão de perigo e sucesso, bolha
do chat) não é declarado pelo tema: o motor o escolhe por contraste ([[02-design-engine]] §10.10). O texto de
aviso e de erro sobre a própria tinta, e o do hover dos botões fantasma e contorno, é a mistura da cor com o texto de
maior contraste (a do badge suave) — legível em qualquer tema, sem mexer na marca. A contraparte declara toda cor
que reprovaria no modo oposto; a contagem de pares sai na execução.

## 6.8 O catálogo diz o que o schema diz

Cada entrada de `src/core/Design/catalog/partitions/*.json` tem o **tipo** e os **valores permitidos** do token no
schema (opções lidas como a validação as lê: `constraints.options ?? options`), sem entrada duplicada. A paridade
confere presença, tipo e valores (`gates/scripts/audit/catalog-drift.ts`, passo de `verify_parity.ts` que o
`auditor_paridade` e o `audit:baseline` rodam); um `select` sem opção no catálogo é achado.

# 7. Como criar um tema que passa em tudo, sem um único warn

O critério de aceite desta spec, como procedimento:

1. **Parta de uma referência completa** — derive com `deriveThemeFromReference` (§4.1.1), que devolve
   `design` e `contraparte`; ou exporte um tema do painel, que já sai completo por §4.5; ou gere o esqueleto com
   `.agents/skills/ui-criar-tema/scripts/generate_theme_template.ts`, que emite só os estéticos e a `contraparte` com
   os que carregam modo. **Não** comece de
   `{}`, e **não** espalhe `...ref.design`: a contraparte fica para trás.
2. **Troque só os valores que você quer mudar.** Mantenha as chaves; um tema completo com 3 cores
   trocadas é um tema válido.
3. **Use apenas ids que existem** — a régua é `getAllDesignTokens()`. Chave inventada é descartada com
   warn (§4.2); ela não quebra a aplicação, mas também não faz nada.
4. **Respeite o tipo e o enum do token.** Cor precisa casar com `COLOR_PATTERN`; `select` precisa ser um
   valor de `constraints.options`; número é clampado a `min`/`max`. Esta é a regra que os 117 achados de
   §6.2 violavam.
5. **Confira a completude:** `findMissingThemeAxes(seuTema)` tem de devolver `[]`. Se devolver `chrome`,
   trocar de tema não vai mudar a topbar — e alguém vai reportar isso como bug da lib.
6. **Se o tema for shippado pela lib** (não é o caso do consumidor), acrescente o id em
   `SARAK_THEME_PRESET_IDS`, crie `<id>.ts`, liste-o em `themes/all.ts` e em `themes/loaders.ts`, e rode
   `npm run themes:catalog` (§4.3.2); então rode `auditor_presets` (0 órfãs) e a suíte
   (§6.2/§6.3 varrem o tema novo automaticamente — nenhum teste precisa ser escrito para ele). Tema
   shippado também exige: `contraparte` autorada (§2.1, **sem isenção possível**), fundo de hover do item de
   navegação preenchido nas duas orientações **e perceptivelmente distinto do repouso — medido, não
   declarado** ([[05-cromo-e-slots]] §2.4), `enabledLanguages` com os **seis** idiomas que a lib oferece,
   nenhuma mídia de terceiro (§5.1), as posições de preferência no padrão de fábrica (§4.7), todo estético declarado
   e nenhum funcional, dentro do teto de peso, sem empobrecer a cobertura do conjunto (§5.2, §5.3). A skill
   `ui-criar-tema` conduz esse caminho.

Os passos 3-5 são exatamente o que os três gates da §6 cobram. Seguir o procedimento e passar nos gates
são a mesma coisa dita de dois jeitos.

# 8. Backlog nomeado (é backlog, não plano)

Registrado para não ser redescoberto; **nenhum destes itens tem tarefa aberta nesta campanha**.

| # | Item | Origem | Situação |
| --- | --- | --- | --- |
| 1 | **Expansão do catálogo de atmosferas** — mais texturas além das embutidas | plano antigo de mídias de atmosfera *(removido; git)* | aberto. A parte de **hospedagem** saiu deste item: está decidida e é contrato (§5.1) — toda atmosfera shippada é gerada pela lib, nada vem de terceiro |

> ⚠️ **Correção de estado registrada:** a spec antiga de presets carregava
> `status: "🔴 A Implementar"` — e isso era **falso**. `ButtonPresetPreview.tsx`,
> `InputPresetPreview.tsx` e `PresetsCatalog.tsx` existem, todos em
> `src/features/DesignEngine/Canvas/components/`. O que ficou de fora dela é só o item 2 desta
> tabela. **O documento antigo foi removido na reescrita da base** — esta tabela é o que sobrou dele,
> e é aqui que o backlog vive agora.

# 9. Critérios de aceite

- [x] O contrato `ThemePreset` está descrito com `arquivo:linha`, incluindo **por que** `design` não é
      tipado estritamente.
- [x] Preset e tema aparecem como a mesma primitiva, com `getScaffold()` como gabarito comum.
- [x] Os números do catálogo apontam a fonte viva (`npm run audit`), não são copiados à mão.
- [x] Nenhuma lista de tokens, temas ou presets foi transcrita para dentro deste markdown.
- [x] As cinco fases do ciclo de vida têm porta nomeada no código.
- [x] O procedimento da §7 leva a um tema que passa `auditor_presets` + `validateDesign` sem warn.
- [x] A lição "amostra de console não é auditoria" está registrada com os dois números (9 × 117/21).
- [x] Nenhuma menção a persistência de tema em servidor sobreviveu.

# 10. Plano de testes (Quality Gate)

Os testes que cobrem esta spec **já existem** — ela documenta o que eles cobram:

| Verificação | Onde |
| --- | --- |
| Todo tema/preset shippado em paridade com o gabarito vivo | `auditor_presets` (via `run_audit`) |
| Nenhum valor shippado fora do contrato do próprio token | `src/core/Provider/utils/__tests__/tokenContractParity.test.ts` |
| Boot de todos os temas shippados sem aviso de contrato | `src/core/Provider/utils/__tests__/shippedThemesConsoleClean.test.ts` |
| `validateDesign` descarta chave/valor fora do domínio | `src/core/Provider/utils/__tests__/validation.test.ts` |
| Nenhuma atmosfera shippada depende de servidor de terceiro | `src/core/Design/presets/components/__tests__/atmosphere.test.ts` |
| Eixos faltantes detectados | `src/core/Design/utils/__tests__/themeAxes.test.ts` |
| Export completo (não subconjunto) | `src/features/DesignEngine/Main/utils/__tests__/exportTheme.test.ts` |
| O gravado guarda só escolhas; o dado antigo é corrigido ao carregar (L1) | `src/core/Provider/utils/__tests__/designChoices.test.ts` · `src/features/DesignEngine/hooks/__tests__/designGravadoEscolhas.persistenceIntegration.test.tsx` |
| Régua de deslocamento do texto de marca em toda paleta | `src/core/Design/palette/__tests__/anchor-and-shift.test.ts` |
| Item ativo acima do inativo; texto da barra nas duas paradas do degradê | `src/core/Design/palette/__tests__/nav-active-over-inactive.test.ts` · `gradient-bar-contrast.test.ts` |
| Peça do cromo em 4,5:1 (texto) e 3:1 (ícone) nos tons contrastantes e em degradê, sem exceção | `src/components/Layout/chrome/__tests__/chromeToneStyle.test.ts` · `src/core/Design/palette/__tests__/tone-plan.test.ts` · `browser-tests/tom-contrastante-legivel.spec.ts` · `contraste-do-cromo-nas-barras.spec.ts` · `personalidades-legiveis.spec.ts` |
| Interruptor a 3:1, ligado e desligado | `src/core/Design/palette/__tests__/switch-glass-border.test.ts` · `switch-idle-thumb.test.ts` |
| Faixas da marca iguais nos dois modos em todo tema | `src/core/Design/presets/themes/__tests__/themePalettes.test.ts` |
| Cada um dos sete tokens de gráfico muda a opção entregue ao ECharts | `src/components/engines/charts/SubEngines/__tests__/useEChartsTheme.test.ts` · `src/components/engines/charts/__tests__/SarakChartEngine.test.tsx` |

**Nada a implementar.** Um tema novo é coberto automaticamente pelas duas suítes de contrato — é o que
significa "anti-drift por construção".
