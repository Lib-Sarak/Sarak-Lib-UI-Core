---
tipo: "plan"
titulo: "Frase vaga volta a abrir o token geral"
objetivo: "Corrigir a regressão da busca por assunto: as frases vagas de `token-search.geral.test.ts` voltam a abrir o ajuste geral do grupo (borderWidth, motionDurationNormal, borderRadius, mode), sem perder o que a busca por assunto entrega"
dominio: "Painel / Design Engine"
status: "🔴 Pendente"
prioridade: "Alta"
tags: ["plan", "painel", "busca", "regressao", "release"]
relacionados: ["[[06-painel-de-customizacao-e-preview]]"]
depende_de: ""
retida_por: ""
destino_sintese: "06-painel-de-customizacao-e-preview"
---

# 1. Objetivo

- As quatro frases que reprovam em `src/features/DesignEngine/utils/__tests__/token-search.geral.test.ts` voltam a abrir o ajuste geral:

  | Frase | Esperado | Hoje |
  |---|---|---|
  | quero bordas mais grossas | `borderWidth` | `chartThickness` |
  | velocidade das animações | `motionDurationNormal` | `chatAnimationSpeed` |
  | deixar os cantos mais retos | `borderRadius` | `btnBorderRadius` |
  | como deixo o site escuro | `mode` | `bgGradientMode` |

- A busca por assunto continua igual: completude e exclusividade por assunto, plural, os seis idiomas e o clique que sai da busca.
- **Esta plan segura a `9.0.0-rc.2`.** O `npm version` reprova no `preversion` por estes 4 testes.

# 2. Contexto

Em 2026-12-03, o `npm version prerelease --preid=rc` reprovou no `gates:full`: 4 de 7.688 testes falharam, todos neste arquivo.

O revisor rodou o arquivo em cópias fora do repositório:

| Commit | Resultado |
|---|---|
| `72e8558d` (antes da busca por assunto) | 6 de 6 verdes |
| `ac9adff8` (a busca por assunto) | 4 de 6 reprovam, os mesmos de hoje |

Nada mexeu na busca depois de `ac9adff8`. A regressão entrou com a busca por assunto. A spec 06 §2.2 promete as duas coisas: o assunto devolve os membros dele, e a frase vaga abre o geral antes do específico.

Os 2 casos que continuam verdes ("arredondamento da tabela" → `tableBorderRadius` e "velocidade de digitação do chat" → `chatAnimationSpeed`) também ficam verdes ao fim.

# 3. Escopo

## 3.1 Dentro
- `src/features/DesignEngine/utils/token-search.ts`, `token-index.ts`, `token-typo.ts`, `searchGroups.ts` e o leitor do catálogo de assuntos na mesma pasta.
- `src/features/DesignEngine/config/token-search-concepts.json` e o catálogo de assuntos em `src/features/DesignEngine/config/`.
- Testes novos ou ajustados em `src/features/DesignEngine/utils/__tests__/`, **exceto** `token-search.geral.test.ts`, que é a trava e não muda.

## 3.2 Fora
- Rótulo, descrição, `tags` e `categories` de token, o schema e o catálogo de tokens (`src/core/Design/`), presets, temas e `config/design-decisions.json`. Se a correção só fechar mexendo num deles, pare e relate.
- `dist/`, `sarak-ui/`, `sarak-dev/` e os dois `buildInfo.ts`: quem os regenera é o `npm version`. **Não rode build.**
- O item #7 do backlog (os sinônimos "hint" e "profundidade") não entra, salvo pedido do dono.

# 4. Referências obrigatórias

| Tipo | Referência | Por quê |
|---|---|---|
| Contexto | `specs/00-contexto.md` | sempre |
| Spec fixa | `specs/specs/06-painel-de-customizacao-e-preview.md` §2.2 | a ordem prometida: assunto, geral antes do específico |
| Código | `src/features/DesignEngine/utils/token-search.ts` | onde o assunto e a ordem se encontram |
| Teste | `src/features/DesignEngine/utils/__tests__/token-search.geral.test.ts` | a trava que reprova hoje |
| Teste | os testes de assunto, de ouro (`token-search.golden.json`) e de validação (`token-search.validation.json`) | continuam verdes |
| Skill | `padrao-escrita` + `padrao-typescript` · `test-unitario` | sempre |

# 5. Instruções de execução

1. **Diagnóstico.** Para cada uma das 4 frases, mostre no resumo:
   - qual assunto ou conceito a frase casa hoje;
   - a lista de candidatos e a pontuação dos 5 primeiros;
   - por que o específico vence o geral.
2. **Correção na causa.** O critério "geral antes do específico" vale também dentro do resultado de um assunto e de uma frase que combina assunto e resto. Se o dado do token não basta para dizer qual é o geral, use o que a busca por assunto já usa para isso, e escreva a regra no cabeçalho da função.
   - Não use lista de ids na busca, nem caso especial por frase.
3. **Prova.**
   - `token-search.geral.test.ts` verde, sem mudar uma linha dele.
   - Um caso novo, com frase diferente das quatro, que reprove antes da correção, para a regra e não só para estas frases.
   - A mutação que desfaz a correção reprova o arquivo da trava.
4. **Verificação do executor:**
   - `npx vitest run src/features/DesignEngine` **inteiro**, com o cwd em `C:/` maiúsculo e `--reporter=json`. Cole no resumo o número de arquivos e de testes, e confirme que `token-search.geral.test.ts` está entre os arquivos rodados.
   - `npm run verify -- --tier=quick`.

# 6. Critérios de aceite

- [ ] As 4 frases da §1 abrem o token geral, e os 2 casos do específico seguem verdes.
- [ ] Os testes de assunto, ouro e validação seguem verdes.
- [ ] O caso novo da regra reprova sem a correção e passa com ela.
- [ ] Nenhum arquivo fora da §3.1 mudou, e `dist/` não foi regenerado.

# 7. Como verificar (uso do revisor)

**Gate:** `token-search.geral.test.ts`, que já existe e reprova hoje.

O revisor não repete os comandos do executor. Ele confere:
- o diff e o diagnóstico do passo 1;
- a busca real, para 3 assuntos da busca por assunto e para as 4 frases, num idioma além do português;
- **mutação, em cópia fora do repositório:** desfazer a correção reprova a trava e o caso novo.

Depois do 🟢, o dono faz o commit e roda de novo o `npm version prerelease --preid=rc`.
