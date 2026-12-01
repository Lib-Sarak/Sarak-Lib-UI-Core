---
name: ui-integra-consumidor
description: Instala e acopla a base Sarak (@sarak/lib-ui-core) num sistema consumidor React — npm install, peerDependencies, SarakUIProvider, cromo por-app, temas e o kit de uso `sarak-ui/`. Use quando o usuário pedir para baixar/instalar/importar a biblioteca Sarak UI (ex.: "baixe a biblioteca Sarak-UI <link>, ela será responsável pelo design e pelo tema do sistema"), iniciar a infraestrutura do front-end com a Lib, ou plugar a base num projeto novo. NÃO acione proativamente.
---

# Skill: Integrar Consumidor (Infraestrutura)

> 🔒 **Esta skill tem contrato INVERTIDO em relação às outras deste repositório — leia antes de
> "adequá-la".**
>
> As demais skills de `.agents/skills/` **apontam** para `specs/` em vez de duplicar conteúdo.
> Esta **não pode**: ela é a **fonte** do kit do consumidor
> (`scripts/consumer-kit/kitFiles.mjs` → `sarak-ui/skill/`) e viaja dentro do pacote. Quem a lê do
> outro lado **não tem `specs/`** — tem só o que veio no `node_modules`. Para ela, ser
> autocontida é o requisito, não o defeito.
>
> Duas consequências práticas:
> - **Os caminhos daqui são do repositório do CONSUMIDOR**, não deste — o **src/main.tsx** dele, o
>   **npm run dev** dele. Um detector de ponteiro morto rodando aqui dentro os acusa, e estaria
>   errado. *(Por isso são citados em negrito: a convenção de `specs/specs/14-artefatos-do-mantenedor.md` §4.2 é que caminho não-verificável nunca vai em crase.)*
> - **Apagá-la derruba o `npm run build`**: o `guide:check` lê esta pasta e um `readdirSync` num
>   caminho ausente lança `ENOENT`.
>
> Ela também deixou de ser procedimento para o agente que trabalha **neste** repositório: quem
> baixa o módulo hoje recebe os artefatos prontos, esta skill inclusive.

Instalação plug-and-play da base Sarak (`@sarak/lib-ui-core`) no projeto cliente e o **handoff**
para quem vai escrever as telas. A instalação é feita pelo **scaffolder oficial**
(`npx @sarak/lib-ui-core init`) — esta skill conduz a entrevista, roda o comando, valida a saída e
entrega o kit de uso. Ela **nunca escreve arquivo de infraestrutura à mão** (foi essa adivinhação de
infra que gerou os relatórios de erro de instalação real que motivaram o scaffolder).

## REGRA Nº 1 — leia o catálogo, nunca assuma

Depois de instalar, existe uma pasta **`node_modules/@sarak/lib-ui-core/sarak-ui/`**: o **kit de uso
do consumidor**. Dentro dela, **`catalog.json`** é a fonte da verdade sobre o que esta versão expõe —
componentes, props, tokens de tema, CSS Variables, nomes de ícone, contrato de responsividade e slots
do cromo, todos **gerados do código-fonte** da versão instalada.

- Antes de usar componente/token/ícone: **confirme no `catalog.json`**.
- **Nunca invente um nome de memória** (do seu treino ou de outra versão). Nome inexistente não
  quebra a tela — ele silenciosamente não faz nada, que é pior de achar.
- Precisa saber "o que a lib tem"? A resposta é o catálogo, nunca uma lista deste arquivo.

O kit também traz **`GUIA-FRONTEND.md`** — o documento único de autoria (4 topologias + todos os
casos). **Ele é a autoridade sobre COMO escrever as telas**; esta skill cuida da INFRAESTRUTURA. Para escrever
testes da tela do importador (versão da lib, filtro do aviso de CSS, `data-testid` e `data-theme-id` estáveis), veja a
seção "Testar com a lib" em `GUIA-FRONTEND.md` §1.2.

## Modelo de consumo: um cromo por aplicação

Cada aplicação controla suas próprias rotas e telas. A base fornece o `SarakUIProvider`, o
`SarakAppChrome` apresentacional e os tokens públicos `var(--sarak-*)`; `navItems` descreve a
navegação e `onNavigate` entrega a rota ao roteador do consumidor. O mesmo modelo serve para
monólito, monorepo, monólito modular e microsserviços:

```tsx
import { SarakAppChrome, SarakUIProvider, type SarakNavItem } from '@sarak/lib-ui-core';

const NAV: SarakNavItem[] = [
  { id: 'inicio', label: 'Início', href: '/' },
  { id: 'clientes', label: 'Clientes', href: '/clientes' },
];

<SarakUIProvider customThemes={TEMAS} initialTheme={TEMAS[0].id}>
  <SarakAppChrome
    brand={{ name: 'Meu Sistema' }}
    navItems={NAV}
    onNavigate={navegar}
  >
    <MinhaRota />
  </SarakAppChrome>
</SarakUIProvider>
```

O consumidor mantém a estrutura de rotas e implementa a função `navegar` com o roteador da
aplicação. O `sarak-ui init` deixa um exemplo em `src/App.tsx` com atualização da URL e tratamento
do evento `popstate`.

**Contrato de tokens público (o que torna o código DO IMPORTADOR temável):** um componente próprio só
responde à troca de tema se estilizar por `var(--sarak-*)` — ex.: `background: var(--sarak-card-bg)`,
`color: var(--sarak-title-color)`, `gap: var(--sarak-layout-gap-md)`. Valor cru (`#3b82f6`, `16px`)
funciona hoje e fica **fora da central para sempre**. A lista real de CSS Variables está no
`catalog.json` → `tokens.cssVars`; nome fora dela não existe e não pinta nada.

**Temas em JSON (sem backend):** um tema é `{ id, name, description, design }`, com `design` = mapa
`tokenId → valor`. Passe via `customThemes`. **Derive de um tema de referência, não monte do zero:**
montar com um punhado de chaves de cor produz o sintoma clássico "troquei o tema e a fonte continuou
igual" (eixos omitidos não mudam). A derivação é **uma chamada**, não uma cópia de campo:

```tsx
import { sarakDeriveThemeFromReference } from '@sarak/lib-ui-core';

// 'sarak-sovereign' (o tema padrão) é síncrono. Outro embarcado entra como preset já carregado:
// `sarakDeriveThemeFromReference(await sarakLoadThemePreset('minimalist-airy'), {...})`.
const MEU_TEMA = sarakDeriveThemeFromReference('sarak-sovereign', {
  id: 'minha-marca', name: 'Minha Marca',
  design: { primaryColor: '#2563eb', accentColor: '#2563eb' },
});
```

Ela devolve o tema **completo** — `design` e `contraparte` — e aplica a sua customização nos dois modos.
Espalhar `{ ...ref.design, … }` perde a contraparte; `{ ...ref, design: { ...ref.design, … } }` a mantém,
mas uma customização de cor de modo não chega ao modo oposto. Três controles, não confunda:

- **`activeThemeId`** — CONTROLADO: sempre vence e reaplica a cada mudança. Use quando o app decide.
- **`initialTheme`** — SEMENTE, não-controlado: só semeia o primeiro carregamento; o usuário troca
  depois sem ser forçado de volta. É a opção segura.
- Nenhum dos dois: cai em `options.theme.defaultTheme` ou no primeiro tema global.

A seleção do tema persiste em `localStorage` sozinha. Para sincronizar no backend **do
consumidor** (opcional): `options.persistence.onSave`/`onLoad` ou `onThemeChange`.

Para fechar o ciclo no backend, guarde o design aplicado e o id do tema juntos. `onSave` recebe
`(design, activeThemeId)`; `onLoad` pode devolver `{ design, activeThemeId }`. O formato antigo,
que devolve apenas o design, continua aceito. `null`/`undefined` em `onLoad` significa que ainda
nada foi salvo. O boot e a hidratação não chamam `onSave`; ao trocar `tenantId`, a biblioteca
carrega o estado daquele tenant sem remontar o Provider. `activeThemeId` passado como prop
controlada continua prevalecendo.

```tsx
<SarakUIProvider
  customThemes={temasSalvos}
  options={{
    persistence: {
      onSave: async (design, activeThemeId) =>
        salvarEstado({ design, activeThemeId }),
      onLoad: async () => buscarEstado(), // { design, activeThemeId? } | null
    },
    theme: {
      onDelete: async (id) => excluirTema(id),
    },
  }}
>
  <App />
</SarakUIProvider>
```

`customThemes` recebe a coleção nomeada carregada pelo consumidor. Para excluir um tema em
runtime, chame `useSarakUI().deleteTheme(id)`; a lib o remove da sessão e chama `options.theme.onDelete`
para o consumidor removê-lo também da fonte persistente.

**Tema × preferência — duas camadas.** O **tema** é do administrador e vale para o sistema inteiro; o painel
(`/design`) o edita — **proteja essa rota**: a lib não autentica ninguém. A **preferência** é de cada usuário
— modo, tamanho da fonte, barra no topo ou na lateral, navegação recolhida, idioma —, aplicada por cima do
tema e **nunca gravada nele**. O administrador escolhe no painel o que a barra oferece; o usuário usa. Ela
persiste por navegador (`localStorage`); para guardar por usuário no seu servidor, use
`options.preferences.onSave`/`onLoad`. Ler e escrever pela aplicação: `useSarakPreferences()`.

**Idioma:** a lib entrega a escolha, não o texto traduzido. Traduza as suas telas lendo **o idioma que
vale**, `useSarakUI().design.language` — nunca a preferência crua, que ignora o que o administrador
ofereceu e habilitou. Para a troca de
tema atravessar apps de **mesma origem**, use a mesma `options.persistence.storageKey` em todos
(`crossTabSync` é `true` por padrão).

**Validação por construção:** todo tema (arquivo, `localStorage` ou export do painel) é validado no
load contra o schema de tokens. Chave desconhecida ou valor de tipo errado → `console.warn` +
descartado, nunca CSS cru. Se um ajuste "não pegou", o console diz por quê. As chaves válidas estão
no `catalog.json` → `designTokens.ids`.

**Exportar um tema pela UI:** o `SarakCustomizationPanel` (a central) tem **"Exportar" → "Exportar JSON"**,
que baixa o tema **completo** — cole num arquivo do repositório e adicione a `customThemes`. Não
existe "salvar tema no banco": a central não tem servidor, e salvar **é** exportar.

## Fontes — a lib já carrega; não recrie o carregador

A lib **leva as próprias fontes** (`dist/fonts/`, woff2 `latin`, com o `THIRD-PARTY-FONTS` das licenças) e o
Provider carrega **só as famílias que o tema no ar usa** (título, corpo, mono e a fonte do logo), uma vez por família,
com `font-display: swap`. **Não** instale `@fontsource`, **não** cole o `<link>` do Google no **index.html** e **não**
escreva `@font-face` à mão para as famílias do catálogo: a lib carregaria de novo, e a fonte deixaria de seguir a troca
de tema. A lista de famílias, por categoria, é o seletor de fonte do painel; o `value` exato de cada uma é o que o
tema grava.

A origem é `options.fonts`:

| Valor | Quando usar |
|---|---|
| omitido (`'bundled'`) | o padrão: os arquivos do pacote, sem rede de terceiros. Vite (dev e `build`) os encontra sozinho |
| `{ baseUrl: '/fontes/' }` | o bundler não acha os arquivos (esbuild puro, CJS no navegador) ou você serve a pasta de uma CDN própria: copie `node_modules/@sarak/lib-ui-core/dist/fonts/` para lá e aponte o `baseUrl` |
| `'google'` | só se o host **quer** o Google Fonts (o comportamento até a 7.x) |
| `'none'` | o host carrega todas as fontes sozinho; a lib não injeta nada, nem as do `custom` |

**Fonte da marca do cliente → `options.fonts.custom`**, não `baseUrl`. `baseUrl` muda de onde vêm **as fontes da
lib**; `custom` acrescenta uma família que a lib **não tem**, servida pelo host (a lib não copia o arquivo):

```tsx
<SarakUIProvider options={{ fonts: { custom: [
  { family: 'Marca Sans', category: 'Sans-Serif', fallback: 'sans-serif', files: [
    { url: '/fontes/marca-400.woff2', weight: 400 },
    { url: '/fontes/marca-700.woff2', weight: 700 },
  ] },
] } }}>
```

Ela aparece no seletor do painel, vale em qualquer token de fonte e o tema grava `'Marca Sans', sans-serif`. O
registro é validado: nome só com letras, dígitos, espaço, hífen e sublinhado; `url` só `https:`, caminho do host ou
`data:font/…;base64,…`; o que falha é recusado com aviso no console. **Registrar não muda o que o tema aceita** — uma
pilha de fontes segura (`'Georgia, serif'`) vale sem registro; registrar serve para carregar e listar. Tema exportado
que usa fonte do host traz `requiresFonts`: quem o importa em outro sistema registra a mesma família.

**Privacidade e política de segurança de conteúdo:** com `'bundled'` o navegador do usuário não fala com terceiros para
desenhar texto (o IP não vai ao Google — LGPD) e a tipografia funciona offline. A diretiva é `font-src 'self'` (mais a
origem do `baseUrl`, se for outra, e `data:` se algum `custom` usar `data:`); os domínios do Google só com `'google'`.
**Fonte que não carregou nunca é silenciosa:** o console mostra `[Sarak:UI] A fonte "<família>" não carregou (origem
tentada: …)` com a dica do `baseUrl`, e a página segue com a genérica da pilha.

## Quando usar
- Quando o usuário informar que está num repositório que consumirá a `Sarak-Lib-UI-Core` e precisa
  acoplar o Provider, Design Engine e cromo da aplicação.
- Quando for necessário integrar autenticação ou conectar as rotas do consumidor à navegação do cromo.
- APENAS a pedido explícito de instalação/integração. NÃO acione proativamente.

## Golden Path (leia antes de tudo)
- **Projeto novo: instalação MONOLÍTICA** — um único `package.json` na raiz do projeto-alvo. É o que
  o `init` gera.
- **Monorepo é suportado** (topologias 2/3/4 do `GUIA-FRONTEND.md`). Rode o `init` **dentro do
  pacote** que vai hospedar a Sarak, nunca na raiz do workspace.
- ⚠️ **A ressalva é sobre `npm workspaces`, não sobre monorepo:** eles quebram binários locais no
  Windows (achado real). **Workspaces de `pnpm` e `yarn` são suportados** e são a forma normal de
  monorepo — não desaconselhe.
- **Use o gerenciador DO projeto.** Rodar `npm` num workspace pnpm entra em `node_modules/.pnpm/` e
  tenta executar o `prepare` de pacotes de terceiros — **quebra a instalação** (achado real,
  2026-07-26). Confira `packageManager` no `package.json` e o lockfile presente antes de rodar
  qualquer coisa; se houver mais de um lockfile, um deles é resíduo. O `init` e o `check` detectam
  isso sozinhos e geram os comandos do gerenciador certo.
- **Starter padrão:** front **Vite puro** (Provider + `SarakAppChrome` + telas e rotas de exemplo), **sem backend
  nenhum** — o tema persiste em `localStorage`. O backend de negócio (se existir) é inteiramente do
  consumidor, em processo separado; a lib **nunca chama rede sozinha**.
- O `init` é **idempotente**: não sobrescreve arquivo existente sem `--force`; reporta o que pulou.

## Workflow

1. **Entrevista de Instalação (HITL) — ANTES de rodar qualquer comando**
   - **PRIMEIRA PERGUNTA — Modo de renderização:** *"O sistema é NOVO (a base nasce dona da página —
     Modo App) ou vai renderizar SOBRE um frontend que JÁ EXISTE (Modo Embarcado — uma ilha React)?"*
     - **Modo App:** o `init` monta o projeto inteiro. É o default (`options` sem `mode`).
     - **Modo Embarcado:** suportado, mas o `init` **não** monta a ilha dentro de um host existente —
       ele só garante os artefatos comuns. A montagem é manual (Etapa 4). Registre a escolha.
     - **Se Embarcado, pergunte também:** *"A adoção começa por quais rotas/regiões?"* — a migração é
       incremental (1 tela → mais telas → integração progressiva das rotas → opcionalmente Modo App).
   - **SEGUNDA PERGUNTA — Topologia:** *"O projeto é um app único (monolito), vários apps num
     repositório (monorepo), apps compostos num deploy único (monolito modular) ou serviços com
     deploys independentes (microsserviço)?"* A resposta não muda o `init`, mas **decide onde moram
     os temas e a navegação** — registre-a e entregue-a no handoff (`GUIA-FRONTEND.md` §2).
   - **Porta do dev server** (default 5173).
2. **Instalação de Dependências + scaffolder oficial**
   - **Ação OBRIGATÓRIA antes de qualquer `npm install`: garanta um `package.json` na RAIZ do
     diretório-alvo.** Rode `npm init -y` se não existir (confira com `Test-Path package.json` /
     `ls package.json` antes). **Por quê:** sem `package.json` local, o `npm install github:...` sobe
     a árvore de diretórios e instala **lá**, em silêncio, poluindo um projeto alheio (achado real:
     289 pacotes num projeto não relacionado). Nunca pule, mesmo em diretório aparentemente vazio.
   - **Ação (RECOMENDADO — pin exato por tag):**
     `npm install "github:Lib-Sarak/Sarak-Lib-UI-Core#v<versão>"` (a tag da versão que o usuário pediu).
     Nada muda até alguém trocar o pin, e as notas da versão nova se leem antes da troca. É como os
     importadores reais instalam. `file:`/`link:` é **só para iterar localmente** ao lado da lib — nunca
     para validar uma instalação real. ⚠️ Com `github:…#<tag>` o npm grava `git+ssh://` no
     `package-lock.json`; numa CI sem chave SSH, a troca de protocolo está no `GUIA-FRONTEND.md` §1.1.
   - **Ação (SUPORTADO — faixa semver por tag):**
     `npm install "github:Lib-Sarak/Sarak-Lib-UI-Core#semver:^1.0.0"`.
     O npm resolve a faixa contra as **tags** do repositório: a instalação pega a maior versão
     compatível, e depois `npm update @sarak/lib-ui-core` sobe sozinho para a próxima — **sem
     registry e sem mexer no `package.json`**. Só atravessa MAJOR quem editar a faixa à mão.
   - **Ação (SUPORTADO — sem faixa):** `npm install github:Lib-Sarak/Sarak-Lib-UI-Core` continua
     válido e **não é erro**; ele resolve o HEAD do momento e depois precisa do `sarak:update`
     (que fura pin de lockfile e cache) para andar. Quem já instalou assim **não precisa migrar**.
   - **Ação:** rode o scaffolder com as respostas da Etapa 1, via flags (não repita a entrevista):
     ```bash
     npx sarak-ui init --mode app --frontend-port 5173
     # sem link simbólico do bin, equivalente:
     node node_modules/@sarak/lib-ui-core/bin/sarak-ui.mjs init --mode app --frontend-port 5173
     ```
     Flags: `--mode` (`app`|`embedded`), `--frontend-port`, `--force`, `--yes`, `--help`/`-h`.
     **Você (agente) roda sem TTY** — sempre passe `--yes` OU todas as flags; sem isso o `init` falha
     alto com `exit 1` e mensagem instrutiva.
   - **O que o `init` garante sozinho** (não repita à mão):
     - **TODAS as peerDependencies gravadas** no `package.json` (nunca confie no auto-install do
       npm 7+, que instala em `node_modules` mas não registra — irreproduzível em `npm ci`).
     - `typescript` travado em `^5`; `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`
       e `src/App.tsx` com `SarakAppChrome`, navegação de exemplo e roteamento local.
     - os scripts `sarak:update` / `sarak:check`.
     - **o kit `sarak-ui/` copiado para a raiz do projeto.**
   - **Ação:** `npm install` (o `init` só escreve `package.json`; quem baixa é o npm).
3. **Validação**
   - Nesta ordem: `npm run build` verde (`tsc --noEmit && vite build`); `npm run dev` sobe o front; a
     tela inicial renderiza tematizada; a central de design está acessível.
   - Falhou por dependência ausente? Confira se a Etapa 2 rodou `npm install` **depois** do `init`.
4. **Montagem da Ilha (SÓ no Modo Embarcado — o `init` não automatiza)**
   - **CSS escopado:** importe UMA vez, no entry point do host:
     ```ts
     import '@sarak/lib-ui-core/dist/sarak-scoped.css';
     ```
     É o mesmo stylesheet com preflight/utilities confinados ao seletor `.sarak-scope`. **Nunca**
     importe `dist/sarak.css` num consumidor embarcado: é o reset global que repinta o host.
   - **Marcação anti-flash (recomendada):** `data-sarak-ui-mode="embedded"` no `<html>` do host. A
     injeção automática de CSS roda na IMPORTAÇÃO do módulo, antes de qualquer Provider montar; com a
     marcação ela nem acontece. Sem ela o Provider ainda remove o CSS global ao montar (e avisa em
     dev), mas pode haver um flash do host re-estilizado.
   - **Provider + cromo:** monte a ilha no ponto certo do front existente, com
     `options={{ mode: 'embedded' }}` e o `SarakAppChrome` em torno das telas. O Provider renderiza
     um `<div class="sarak-scope">` que ancora o CSS e recebe os tokens.
   - **Múltiplas ilhas:** N áreas de interface sob **1** Provider embarcado. **N Providers na mesma página está
     FORA do suporte** — disputariam a mesma classe de escopo e o mesmo stylesheet.
   - **O que muda vs. Modo App (esperado, não é bug):** título/favicon continuam do host; a lib não
     carrega fonte nenhuma, de origem nenhuma — fonte é recurso do documento, e a ilha não o impõe
     (opt-in: `embedded: { injectGlobalFonts: true }`, que passa a seguir `options.fonts`); overlays de página
     inteira (ruído, mídia de fundo global) não são renderizados — cobririam a página do host. Nesse
     modo, para arte/animação use os **slots do cromo**.
   - **Verificação antes de declarar pronto:** (1) o front existente está visualmente IDÊNTICO;
     (2) o título da aba não mudou; (3) dentro da ilha os componentes Sarak estão estilizados;
     (4) um toast/modal renderiza estilizado. Se (3) falhar, quase sempre é o CSS escopado faltando
     ou o `dist/sarak.css` importado por engano.
5. **Handoff (Ponto de Transição) — entregue o kit**
   - Confirme que existe **`sarak-ui/`** na raiz do projeto (o `init` copia; senão, copie de
     `node_modules/@sarak/lib-ui-core/sarak-ui/`).
   - Execute os **3 movimentos** do `sarak-ui/START-HERE.md`: guia → `specs/sarak-ui-guia-frontend.md`;
     skill → `.claude/skills/ui-integra-consumidor/` **e** `.agents/skills/ui-integra-consumidor/`;
     kit → raiz. São **cópias**, não recortes.
   - Informe que a integração arquitetural terminou e que **o próximo passo é escrever as telas da
     aplicação como componentes React**, seguindo o `GUIA-FRONTEND.md` (§0 primeiro: a árvore de decisão e a
     regra de fallback universal) e consultando o `catalog.json` para tudo que for lista.

6. **Verificação de uso — ligue o kit de verificação na integração**
   - O kit confere por máquina o uso da lib (plugin de ESLint `@sarak/lib-ui-core/eslint` e
     `npx sarak-ui verify`). **Ligue o `sarak/recommended`** no ESLint do importador — num projeto novo o `init`
     já gerou o `eslint.config.mjs` com ele; num projeto existente, acrescente ao ESLint dele (config plana,
     `eslint >= 9`) sem sobrescrever o que já há. Siga a seção **`GUIA-FRONTEND.md` §3.15** — não reescreva o
     passo a passo aqui.
   - **Pergunte só as regras que pedem opção do importador**, uma a uma: a porta única (`single-entrypoint`,
     com o glob dela em `allow`), as peças que a porta única exporta (`no-reimplemented-piece`, opção
     `pieces`), os ids de tema próprio (`known-theme-id`) e a pasta de documento impresso
     (`prefer-sarak-component`, `no-literal-color-font`, com `allow`). Já tem um gate local que faz o mesmo?
     Troque-o pelo kit seguindo "trocar um gate local pelo kit" no `§3.15` do guia.
   - Rode o lint uma vez e entregue os achados verdadeiros ao importador; não os silencie.

## Como atualizar a biblioteca

A `@sarak/lib-ui-core` é instalada por **URL git**, não por registry. Instalada **por tag** (`#v<versão>` ou
`#semver:^X`), a versão é a da tag e subir é trocar o pin, com as notas de migração lidas antes. Instalada
**sem tag** (`github:…` direto), a `version` do `package.json` fica parada por muitos commits, e a
consequência **não é intuitiva** — o restante desta seção descreve esse modo e o que vale nos dois:

- **Um `npm install` comum NÃO atualiza a lib — e é o comportamento ESPERADO do npm.** O
  `package-lock.json` grava o commit git resolvido na primeira instalação (`resolved: "...#<sha>"`).
  Como a `version` não muda, o npm considera o lock satisfeito e nunca volta à rede. Achado real: um
  consumidor ficou preso 4 commits atrás por semanas sem ninguém perceber.
- **"Sempre na versão mais atual" só existe como atualização SOB COMANDO.** Automático de verdade
  exigiria registry + faixa semver.

```bash
npm run sarak:update
```

O script é gerado **conforme o gerenciador do projeto** (Spec 51). No npm faz, nesta ordem:
`npm uninstall` (tira o pin do lockfile) → `npm cache clean --force` (invalida o cache git, que
também serviria o commit velho) → `npm install <mesmo spec git>` → **`sarak-ui refresh`**
(re-sincroniza o `sarak-ui/` e as cópias movidas). No pnpm/yarn é `remove` + `add` + `refresh`
(medido: ambos re-resolvem o HEAD remoto sem precisar limpar cache). A última etapa é o que impede a
lib nova conviver com instruções velhas.

Com pin de tag exata (`#v<X.Y.Z>`), `npx sarak-ui update` **troca o pin** no `package.json` — a maior tag do mesmo major, ou a mais
nova com `--latest` (que pede confirmação ao atravessar major) — e reinstala.

```bash
npm run sarak:check          # veredito sob demanda
npx sarak-ui check --notify  # modo AVISO: só fala se houver atualização; sai sempre com 0
```

O `check` funciona em **monorepo** (procura o lockfile subindo a árvore) e em **dependência local**
(`file:`/`link:`). Neste último não existe commit remoto para comparar: ele compara a assinatura de
build instalada com a do repositório em disco e diz se um rebuild da lib ainda não chegou ao
consumidor. Isso é o `check` — e é normal, não erro.

**O AVISO (`--notify`)** é o que o `init` liga como `predev`: em dia não imprime nada; havendo versão
nova, imprime as duas versões e **o comando do seu gerenciador**. Nunca derruba o `dev` (exit 0
sempre, silêncio se estiver offline). Se o projeto não veio do `init`, ou já tinha um `predev`,
encadeie à mão **no pacote que roda o `dev`** — que num monorepo raramente é o pacote que declara a
dependência.

**Por que NÃO usar `dist/BUILD_INFO.json` para "estou atualizado?":** o arquivo existe, mas **não
pode** conter o commit que o publica — o `dist/` é commitado DEPOIS de gerado, e gravar dentro dele o
próprio hash é auto-referência impossível. Por isso o campo se chama `baseCommit` (sempre um passo
atrás). Use `BUILD_INFO` só para `builtAt`/`libVersion`; para "estou atualizado?", `sarak:check`. No código e no teste do
importador, a versão da lib vem de `SARAK_BUILD_INFO.libVersion` (exportado do barril); o `package.json` do pacote não
está no `exports`.

**Qual build o navegador está executando:** no DevTools, leia o atributo
`data-sarak-build-info` de um elemento da lib. Ele contém JSON com `libVersion`, `baseCommitShort` e
`builtAt`. Compare esses três campos com `node_modules/@sarak/lib-ui-core/dist/BUILD_INFO.json`.
Se forem iguais, o navegador executa o build instalado; se diferirem, o pré-bundle do bundler ainda
serve um build anterior. Siga o procedimento abaixo para invalidá-lo.

**Ao atualizar, leia as migrações ANTES de investigar quebra de tipo** — mudanças de contrato público
ficam com antes/depois em `sarak-ui/docs/migracoes.md` se você copiou o kit, ou em
`node_modules/@sarak/lib-ui-core/sarak-ui/docs/migracoes.md` no modo apontar.

**Ao atualizar, confira também se o kit de verificação está ligado.** O `sarak-ui check` e o `sarak-ui update`
imprimem uma linha `[sarak:check:kit]` que diz se o importador liga o plugin, o `sarak-verify.json` ou um script
`sarak-ui verify`. Desligado, ligue-o pelo `GUIA-FRONTEND.md` §3.15 (e, se havia um gate local que fazia o mesmo,
troque-o pelo kit). A linha é aviso: não muda o código de saída. Ela não vê configuração fora do caminho entre o
pacote e a raiz do workspace — se o kit está ligado num lugar que ela não olha, confirme à mão.

**Desenvolvimento local (`file:`/`npm link`) — não incorporado ao `init`:** trocar a dependência por
`"@sarak/lib-ui-core": "file:../Sarak-Lib-UI-Core"` propaga mudanças sem reinstalar, na TEORIA.
**Trade-off:** NÃO reproduz o pacote publicado (aponta para o `dist/` local, sem passar pela allowlist
de `files`) — nunca use este modo para validar uma instalação real ou testar atualização.

### ⚠️ Rebuildou a lib e a tela não mudou — três camadas de cache

Há três caches entre o `dist/` reconstruído e a tela. Em consumo por `file:`, resolva cada um na
ordem abaixo; o selo `data-sarak-build-info` mostra o build que a página realmente executa.

**1. Store do gerenciador.** Com `pnpm`, `file:` é cópia para o store: rebuildar a lib não atualiza
a cópia instalada. Rode o comando a partir do pacote importador (o `package.json` que declara a lib):
```bash
pnpm install --force --filter <pacote-importador>
```
`npm` e `yarn` podem manter um link vivo para a fonte. Use `sarak-ui check` para saber se a
dependência instalada está `live`, `fresh` ou `stale`.

**2. Pré-bundle do bundler.** O Vite guarda dependências em `node_modules/.vite/deps/` e calcula
`?v=` a partir do lockfile, da configuração e dos caminhos das dependências — não do conteúdo. Um
rebuild de uma dependência local mantém esses valores; o pré-bundle pode continuar antigo.

**3. Cache HTTP do navegador.** O Vite serve o pré-bundle com `cache-control: max-age=31536000, immutable`.
Se o `?v=` não mudar, uma aba normal pode reutilizar o arquivo antigo por um ano. Uma
aba anônima começa sem esse cache e recebe a resposta atual; compare as duas depois de atualizar.

**Confira o selo em uma instância da lib e compare com o arquivo instalado:**
`node_modules/@sarak/lib-ui-core/dist/BUILD_INFO.json`. Se `data-sarak-build-info` divergir do
arquivo, a página ainda executa um pré-bundle ou uma resposta HTTP antiga. `sarak-ui check`
compara a instalação local; `BUILD_INFO.json` descreve o pacote instalado; o atributo mostra o
runtime da página.

O aviso `[sarak:check:cache]`, quando aparece, aponta referência antiga no pré-bundle Vite padrão.
Sua ausência não prova que o navegador descartou uma resposta HTTP `immutable`; confira o selo e compare
com uma aba anônima.

**Procedimento para `file:`, na ordem** (a ordem errada já produziu tela branca com
`504 Outdated Optimize Dep`):

1. Pare o servidor de desenvolvimento que executa o bundler.
2. Rode `sarak-ui check` no pacote que declara a lib. Se estiver `stale` e usar `pnpm`, rode
   `pnpm install --force --filter <pacote-importador>` para atualizar o store.
3. Apague `node_modules/.vite` no projeto que executa o Vite:
   ```bash
   rm -rf node_modules/.vite
   ```
   No PowerShell: `Remove-Item -Recurse -Force node_modules/.vite`.
4. Prove que a pasta sumiu: `Test-Path node_modules/.vite` deve responder `False` no PowerShell;
   em bash, `[ ! -d node_modules/.vite ]` deve retornar sucesso. Diferencie pasta ausente de arquivo
   em uso.
5. Suba o servidor Vite e leia `data-sarak-build-info` no DOM. Compare seu JSON com o
   `BUILD_INFO.json` instalado. Se a aba anônima mostrar o build novo e a normal não, limpe o cache
   HTTP da aba normal ou desabilite-o nas ferramentas do navegador.

Pular a prova da deleção pode manter a tela idêntica. Silêncio de `sarak-ui check` sobre cache não
confirma que todas as camadas estão atualizadas; o sinal automático cobre Vite com `.vite` padrão.

**Cada sinal responde a uma pergunta:**

| Pergunta | Quem responde |
|---|---|
| "A dependência local foi instalada?" | `sarak-ui check` |
| "Qual artefato está instalado?" | `dist/BUILD_INFO.json` |
| "Qual build a página executa?" | o atributo `data-sarak-build-info` |
| "A aba normal reteve uma resposta HTTP?" | compare com uma aba anônima após refazer o pré-bundle |

**Tamanho do bundle — o que resolve e o que NÃO resolve (medido):** quando o `dist/` do consumidor
parecer grande, **não** mexa em `manualChunks` — ele não reduz um byte, só decide em qual arquivo
cada byte cai, e uma regra ampla demais **funde de volta** os chunks lazy que a lib já divide.
- **Acesso dinâmico a barril de ícone é o vilão clássico.** `Icons[nomeEmRuntime]` impede
  tree-shaking e segura a biblioteca inteira (valeu 789 KB no chunk de boot da lib; com o mapa curado
  caiu para 56 KB). **No SEU código, use `<SarakIcon name="..." />`** com um nome do catálogo.
- **Peso de verdade fica atrás de `React.lazy` + `import()`.** É o que mantém gráfico/PDF/editor fora
  do boot. Componente pesado seu: faça o mesmo.
- **`export * from '@sarak/lib-ui-core'` no seu barril NÃO custa nada.** Medido byte a byte: saída
  idêntica a reexportar só o que se usa. A "porta única" de um monorepo é de graça.

## O que a lib já faz — não recrie

Antes de entregar ao importador uma tela com componente escrito à mão, confira a necessidade neste mapa (a versão
completa, com a razão de cada linha, é o `GUIA-FRONTEND.md` §6). Reconstruir o que a lib já faz tira a peça do tema,
do modo claro/escuro e do celular, e some na próxima atualização.

| Necessidade | Já existe | O que ensinar |
| --- | --- | --- |
| cartão de conteúdo | `SarakCard` (`.Header` · `.Body` · `.Footer`); contêiner próprio: classe `sarak-card` | raio, borda, sombra, textura e vidro vêm dos tokens `card*`; `div` com estilo próprio fica fora do tema |
| cartão de título, ação, busca, imagem | `SarakTitleCard` · `SarakActionCard` · `SarakSearchCard` · `SarakImageCard` | cada um lê a própria família de token |
| grade, catálogo, gestão agrupada | `SarakCardGrid` · `SarakCatalogGrid` · `SarakManagementGrid` | busca, filtros e os três estados de tela já vêm prontos |
| tabela | `SarakTable` (simples, vira cartões no celular) · `SarakDataTable` (virtualizada) | `tableDensity` só na primeira, `tableCellPadding` só na segunda |
| diálogo, gaveta, aviso, dica, menu de contexto | `SarakModal` · `SarakDrawer` · `useToast` · `SarakTooltip` · `SarakContextMenu` | foco, Escape, véu e camadas já resolvidos |
| carregar as fontes do tema | o Provider, com `options.fonts` (seção "Fontes" acima) | só a família em uso é baixada, sem rede de terceiros; fonte própria entra por `options.fonts.custom` |
| tipografia e cores da interface | `SarakTypography` · tokens `text*` e `color*` | família, escala, peso, espaçamento, halo e cores vêm do tema |
| ação principal ou botão de ícone | `SarakButton` · `SarakIconButton` | variantes, geometria e efeitos seguem os tokens de botão |
| campo, seleção ou alternância | `SarakInput` · `SarakSelect` · `SarakSwitch` | foco, fundo, borda, ícone, espaçamento e estilos do alternador acompanham o tema |
| gráfico de dados | `SarakChartEngine` | paleta, grade, dicas e acabamento das séries vêm dos tokens; `type` escolhe a forma adequada aos dados |
| conversa com mensagens e anexos | `SarakChatEngine` | bolhas, campo de envio, animação e larguras têm tokens |
| estado ou progresso | `SarakBadge` e componentes de progresso | variantes semânticas e cores de estado estão prontas para reutilizar |
| fundo (gradiente, textura, grão, vinheta, imagem) | tokens `bgGradient*`, `texture*`, `bgNoise*`, `vignette*`, `globalBackground*` | camadas atrás do conteúdo que seguem o modo; textura `none` apaga vinheta e filtros |
| vidro, material e sombra | `SarakCard`, classes `.sarak-glass` e `.shadow-theme` | `glass*`, `surfaceMaterial` e `shadow*` trocam com o tema; CSS escrito à mão não |
| rolagem, movimento, camadas | CSS da lib · `motion*`, `animEnabled`, `reducedMotion` · `zIndex*` | um ritmo e uma escada de camadas para tudo; `transition` e `z-index` fixos ficam fora |
| estado vazio, esqueleto, fluxo, matriz | `SarakEmptyState` · `SarakSkeleton` · `SarakFlowEngine` · `SarakExpandableMatrix` | geometria e desfoque têm tokens (`emptyState*`, `skeleton*`, `flow*`, `matrix*`) |
| navegação, cromo, slots e marca | `SarakAppChrome` (com `SarakShellNav` e os widgets) | lateral ou topo, barra do celular, recolher, cores, sombra, marca e posição de cada widget vêm de `sidebar*`, `topbar*`, `nav*`, `identity*`, `chrome*Position` |
| escolhas do usuário (modo, fonte, orientação, idioma) | widgets do cromo e `useSarakPreferences` | o tema decide se cada uma fica fixa, no menu ⚙ ou não é oferecida (`preference*Position`); a preferência vence o tema |
| idioma da lib | `language` no Provider e nos widgets de preferências | os textos internos acompanham a língua configurada; não replique mensagens |
| persistência local e no servidor | `localStorage` no Provider · `options.persistence.onSave`/`onLoad` | a aplicação controla a gravação remota e conserva o payload recebido |
| modo embarcado | `options={{ mode: 'embedded' }}` | o estilo da lib fica escopado à raiz do Provider |
| painel e exportação | `SarakCustomizationPanel` · Exportar → Exportar JSON | a central edita ao vivo; a aplicação salva ou envia o JSON exportado |
| salvar, duplicar e apagar temas do importador | o painel, com `options.theme.onSave` e `options.theme.onDelete` | Salvar substitui, Salvar como novo e Duplicar criam; embarcado nunca é sobrescrito; porta que falha **rejeita** (`GUIA-FRONTEND.md` §3.9, `docs/persistencia-de-tema.md`) |
| validar CPF e CNPJ, formatar CPF, CNPJ e CEP | `sarakIsValidCpf` · `sarakIsValidCnpj` · `sarakFormatDocument` | o dígito verificador e a máscara já estão feitos e testados |
| mensagem de erro de API, página com link real, documento para imprimir | `sarakErrorMessage` · `SarakPagination` (`getPageHref`) · `SarakDocumentFrame` + `sarakPrint` | cada uma tem a linha no `GUIA-FRONTEND.md` §6, com o que cobre |
| derivar tema para identidade do cliente | `sarakDeriveThemeFromReference` | parte de um preset completo, sobrescreve tokens de marca e mantém a contraparte |

**Armadilhas medidas (cartões):** a textura do cartão muda de cor no modo oposto porque a cor vem da `contraparte`;
a opacidade padrão da textura é quase invisível; vidro exige `cardSurfaceOpacity` abaixo de 1; os tokens de direção
e alinhamento não alcançam o `SarakCard` composto. Os efeitos de cartão (spotlight, traço luminoso, zoom da capa,
aperto do botão de ação) desenham e o que cada um faz está em `GUIA-FRONTEND.md` §6.4.

**Armadilhas medidas (fundo, movimento, camadas):** `textureOpacity`, `vignette*`, `bgNoiseAnimation`, `globalSaturation`
e `globalContrast` dependem de `texture` diferente de `none`; `bgGradientAngle` só gira o Linear; `shadowIntensity` muda
a opacidade do elemento `.shadow-theme`; `motionEaseIn` governa a saída do modal e da paleta de busca, e `matrixGap` o espaço entre os sub-itens da matriz (`GUIA-FRONTEND.md` §6.7).

**Armadilhas medidas (cromo e preferências):** a paleta só inverte pela preferência de modo do usuário (`mode` no tema
declara o nativo); a preferência vence o tema em `navigationStyle` e `bodySize`; `sidebar*` só valem com navegação
lateral e `topbar*` com a do topo; `searchPositionTopbar: center` centra a busca no espaço livre entre a navegação e o fim da barra
(`GUIA-FRONTEND.md` §6.8).

## Regras (SRP - Responsabilidade Única)
- **NÃO escreva arquivo de infraestrutura à mão** (`vite.config.ts`, deps/scripts do `package.json`) —
  é o que o `init` existe para eliminar. A única saída manual permitida é a Etapa 4 (ilha embarcada).
- **NÃO ensine a montar telas nesta skill.** Autoria de tela é o `GUIA-FRONTEND.md` do kit. Aqui é
  infraestrutura, integração de rotas e atualização.
- **NÃO responda "o que a lib tem" de memória.** Sempre `catalog.json`.
- **A identidade da página é do CONSUMIDOR.** `<title>`, favicon e marca vivem no projeto dele e a lib
  não os sobrescreve por padrão. Se ele quiser que a lib gerencie, é opt-in
  (`options.branding.initial.tabName` ou `config.systemName`). **Se a marca da biblioteca aparecer no
  produto do consumidor, é defeito da lib — reporte, não contorne.** Detalhes em
  `docs/identidade-do-host.md`.
- **Pergunte na integração: "o sistema é white label?"** (cada organização com nome e logo próprios). Se sim, o cromo
  **não** leva `brand` fixo: a marca vai em `options.branding.initial`/`onChange`, a organização em
  `options.persistence.tenantId`, o logo por `onMediaUpload`. Caminho: seção "White label" de `docs/identidade-do-host.md`.
- **Defeito da lib se corrige NA LIB.** Nunca oriente um patch no projeto do consumidor para contornar
  comportamento quebrado da base.

## Referências
**Artefatos do pacote (`node_modules/@sarak/lib-ui-core/`):**
- `sarak-ui/` — **o kit de uso**: START-HERE, `GUIA-FRONTEND.md`, `catalog.json`, `docs/migracoes.md`, `templates/`, `VERSION`.
- `bin/sarak-ui.mjs` (`npx sarak-ui init`) — o scaffolder oficial; Node puro, idempotente.
- `docs/component-catalog.md` / `.json` — catálogo gerado, com o TIPO completo de cada prop.
- `docs/identidade-do-host.md` — título da aba, favicon e marca são sempre do importador.
- `docs/extensibilidade-de-layout.md` — os 2 níveis de imagem/animação: fundo global por tema e slots do cromo.
- `docs/temas-cromo-e-multidispositivo.md` — temas completos, cromo e contrato de responsividade.

**Fluxo:** esta skill conduz a entrevista e roda o `init`; o handoff é o `GUIA-FRONTEND.md`.

**Ambiente (lição de instalação real):** portas ocupadas por processos node antigos fazem você testar
código velho — libere-as antes de subir o dev.
