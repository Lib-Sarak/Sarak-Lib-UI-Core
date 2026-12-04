import type { SarakDesignToken } from '../../../core/Design/types';

export interface SearchableToken extends SarakDesignToken {
    componentLabel?: string;
    /** O nome que o painel mostra no idioma em uso, quando difere do português do schema: a busca o acha pelo que a tela diz. */
    localizedLabel?: string;
    /** Os rótulos das opções no idioma em uso. */
    localizedOptions?: string[];
    /** O ajuste vale para o sistema todo (schema geral), não para um componente: numa frase vaga ele vem antes do específico. */
    general?: boolean;
}

/** Os schemas de alcance geral: o ajuste de um deles muda o sistema inteiro, e não um componente. */
const GENERAL_SCHEMA_IDS: ReadonlySet<string> = new Set(['global', 'system', 'colors', 'motion', 'typography']);

export const isGeneralSchema = (schemaId: string): boolean => GENERAL_SCHEMA_IDS.has(schemaId);

export interface CatalogSearchEntry {
    name?: string;
    description?: string;
    tags?: string[];
    categories?: string[];
    importance?: number;
    visualImpact?: string;
}

export interface TokenIndex {
    title: Set<string>;
    /** As palavras de cada nome do token (o do schema e o do catálogo), para saber se a consulta é o nome inteiro. */
    names: Set<string>[];
    /** Categorias do catálogo: classificação curada; numa consulta de vários termos, a palavra (ou seu plural) nela vale como no nome. */
    category: Set<string>;
    /** Configured option labels used to rank action requests. */
    options: Set<string>;
    /** Token identifiers, kept separate so action words in IDs rank predictably. */
    identifier: Set<string>;
    /** As palavras que nomeiam o componente (ou a área) do token: o rótulo do schema de origem e o prefixo do id. */
    component: Set<string>;
    other: Set<string>;
}

/** Palavras de ligação e de pedido ("mudar a largura"): não dizem o que mudar, então nunca filtram. */
const STOP_WORDS = new Set(
    'de do da dos das o a os as e em no na nos nas para com um uma ao aos sem mudar trocar alterar deixar deixo como colocar ajustar quero mais menos muito pouco quando abrir fechar passa seletor'.split(' '),
);

export const normalizeText = (text: string): string =>
    text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const tokenizeText = (text: string): string[] =>
    normalizeText(text)
        .split(/[^a-z0-9]+/)
        .filter((word) => word.length > 1 && !STOP_WORDS.has(word));

const PLURAL_SUFFIXES: readonly { suffix: string; replacements: readonly string[] }[] = [
    { suffix: 'ies', replacements: ['y'] },
    { suffix: 'eaux', replacements: ['eau'] },
    { suffix: 'aux', replacements: ['al'] },
    { suffix: 'ais', replacements: ['al'] },
    { suffix: 'eis', replacements: ['el'] },
    { suffix: 'ois', replacements: ['ol'] },
    { suffix: 'oes', replacements: ['ao'] },
    { suffix: 'aes', replacements: ['ao'] },
    { suffix: 'ens', replacements: ['em'] },
    { suffix: 'ces', replacements: ['z'] },
    { suffix: 'ten', replacements: ['t'] },
    { suffix: 'en', replacements: ['e'] },
    { suffix: 'es', replacements: [''] },
    { suffix: 's', replacements: [''] },
    { suffix: 'i', replacements: ['o', 'e'] },
    { suffix: 'e', replacements: ['', 'a', 'o'] },
];

/**
 * Mantém a palavra original e acrescenta radicais de plurais regulares em PT, EN, ES, FR, DE e IT.
 * Cobre terminações previsíveis (incluindo -ens→-em e -ais→-al em português); plurais irregulares e
 * mudanças internas específicas de idioma continuam dependendo dos termos explícitos do catálogo.
 */
export const wordVariants = (word: string): Set<string> => {
    const normalized = normalizeText(word);
    const variants = new Set([normalized]);
    PLURAL_SUFFIXES.filter(({ suffix }) => normalized.length > suffix.length && normalized.endsWith(suffix)).forEach((rule) =>
        rule.replacements.forEach((replacement) => variants.add(normalized.slice(0, -rule.suffix.length) + replacement)));
    return variants;
};

export const wordsMatch = (left: string, right: string): boolean => {
    const rightVariants = wordVariants(right);
    return [...wordVariants(left)].some((variant) => rightVariants.has(variant));
};

const indexedWords = (text: string): string[] => tokenizeText(text).flatMap((word) => [...wordVariants(word)]);

const buildIndex = (token: SearchableToken, entry: CatalogSearchEntry | undefined): TokenIndex => {
    const idWords = token.id.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
    const optionLabels = (token.options ?? token.constraints?.options ?? []).map((option) => option.label ?? '');
    const otherTexts = [
        idWords, ...(entry?.tags ?? []), ...optionLabels, ...(token.localizedOptions ?? []),
        entry?.description ?? '', token.description ?? '', token.componentLabel ?? ''
    ];
    const names = [token.label, entry?.name ?? '', token.localizedLabel ?? ''].map((name) => new Set(tokenizeText(name)));
    return {
        title: new Set(names.flatMap((name) => [...name].flatMap((word) => [...wordVariants(word)]))),
        names,
        category: new Set((entry?.categories ?? []).flatMap(indexedWords)),
        options: new Set([...optionLabels, ...(token.localizedOptions ?? [])].flatMap(indexedWords)),
        identifier: new Set(indexedWords(idWords)),
        component: new Set(indexedWords(`${token.componentLabel ?? ''} ${idWords.split(' ')[0]}`)),
        other: new Set([normalizeText(token.id), ...otherTexts.flatMap(indexedWords)])
    };
};

interface CachedIndex {
    label: string;
    localized: string;
    entry: CatalogSearchEntry | undefined;
    index: TokenIndex;
}

/** A tela reconstrói os tokens a cada consulta; o índice só muda quando o rótulo ou a entrada do catálogo mudam. */
const indexCache = new Map<string, CachedIndex>();

export const indexOf = (token: SearchableToken, entry: CatalogSearchEntry | undefined): TokenIndex => {
    const cached = indexCache.get(token.id);
    const localized = `${token.localizedLabel ?? ''}|${(token.localizedOptions ?? []).join('|')}`;
    if (cached && cached.label === token.label && cached.localized === localized && cached.entry === entry) return cached.index;
    const index = buildIndex(token, entry);
    indexCache.set(token.id, { label: token.label, localized, entry, index });
    return index;
};

export const buildTokenVocabulary = <T extends SearchableToken>(
    tokens: readonly T[],
    catalogMap: ReadonlyMap<string, CatalogSearchEntry>,
    initialWords: Iterable<string> = [],
): Set<string> => {
    const vocabulary = new Set(initialWords);
    tokens.forEach((token) => {
        const index = indexOf(token, catalogMap.get(token.id));
        [index.title, index.other, index.category].forEach((words) => words.forEach((word) => vocabulary.add(word)));
    });
    return vocabulary;
};

