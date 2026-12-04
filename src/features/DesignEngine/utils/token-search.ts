import type { SarakDesignToken } from '../../../core/Design/types';
import { correctTerms } from './token-typo';
import { buildTokenVocabulary, indexOf, normalizeText, tokenizeText, wordVariants, wordsMatch, type CatalogSearchEntry, type SearchableToken, type TokenIndex } from './token-index';
import { compareRanked, leadWithGeneral, type Ranked } from './token-search-ranking';

export { normalizeText, tokenizeText, type CatalogSearchEntry, type SearchableToken };
import ConceptGroups from '../config/token-search-concepts.json';

export type GroupedStructure = Record<string, Record<string, SarakDesignToken[]>>;

/** Verbos de ação: com outro termo na consulta, só sobem quem os tem; sozinhos, buscam como qualquer palavra. */
const ACTION_VERBS = new Set(
    'esconder ocultar mostrar exibir aumentar diminuir ativar desativar ligar desligar remover tirar sumir escurecer clarear'.split(' '),
);

const SCORE_TITLE_WORD = 3;
const SCORE_TITLE_CONCEPT = 2;
const SCORE_OTHER = 1;
const SCORE_PREFIX_TITLE = 0.5;
const SCORE_PREFIX_OTHER = 0.25;
const STRONG_CONCEPT_HITS = 3;
const MIN_PHRASE_TERMS = 2;
const DENSITY_BONUS = 0.1;
const MAX_DENSITY_HITS = 9;
const MIN_PREFIX_LENGTH = 2;
const PATH_SEPARATOR = ' › ';

const synonymsByTerm = new Map<string, Set<string>>();
Object.values(ConceptGroups).forEach((group) => {
    const expandedGroup = new Set(group.flatMap((term) => [...wordVariants(term)]));
    expandedGroup.forEach((term) => synonymsByTerm.set(term, new Set([...(synonymsByTerm.get(term) ?? []), ...expandedGroup])));
});

export const buildCatalogMap = (entries: readonly (CatalogSearchEntry & { tokenId: string })[]): Map<string, CatalogSearchEntry> => {
    const map = new Map<string, CatalogSearchEntry>();
    entries.forEach((entry) => map.set(entry.tokenId, entry));
    return map;
};

const hasAny = (words: Set<string>, candidates: Set<string>): boolean => [...candidates].some((word) => words.has(word));

const synonymsOf = (term: string): Set<string> =>
    new Set([...wordVariants(term)].flatMap((variant) => [...(synonymsByTerm.get(variant) ?? new Set([variant]))]));

const countConceptHits = (index: TokenIndex, synonyms: Set<string>): number => {
    const concepts: string[] = [];
    [...synonyms].sort().forEach((word) => {
        if (!concepts.some((concept) => wordsMatch(concept, word))) concepts.push(word);
    });
    return concepts.filter((word) => {
        const variants = wordVariants(word);
        return [...index.title, ...index.other, ...index.category].some((indexedWord) => variants.has(indexedWord));
    }).length;
};

const prefixScore = (index: TokenIndex, term: string): number | null => {
    if ([...index.title].some((word) => word.startsWith(term))) return SCORE_PREFIX_TITLE;
    return [...index.other, ...index.category].some((word) => word.startsWith(term)) ? SCORE_PREFIX_OTHER : null;
};

const CATEGORY_STEM_LENGTH = 3;

/** A palavra, ou uma forma dela do mesmo grupo (plural, flexão), está nas categorias do catálogo. */
const inCategory = (index: TokenIndex, term: string, synonyms: Set<string>): boolean =>
    [...wordVariants(term)].some((variant) => index.category.has(variant))
    || [...index.category].some((word) => synonyms.has(word) && word.slice(0, CATEGORY_STEM_LENGTH) === term.slice(0, CATEGORY_STEM_LENGTH));

const baseScore = (term: string, isLast: boolean, index: TokenIndex, synonyms: Set<string>, byCategory: boolean): number | null => {
    if (hasAny(index.title, wordVariants(term)) || (byCategory && inCategory(index, term, synonyms))) return SCORE_TITLE_WORD;
    if (hasAny(index.title, synonyms)) return SCORE_TITLE_CONCEPT;
    if (index.other.has(term) || hasAny(index.other, synonyms) || hasAny(index.category, synonyms)) return SCORE_OTHER;
    return isLast && term.length >= MIN_PREFIX_LENGTH ? prefixScore(index, term) : null;
};

interface TermHit {
    tier: number;
    density: number;
}

const scoreTerm = (term: string, isLast: boolean, index: TokenIndex, byCategory = false): TermHit | null => {
    const synonyms = synonymsOf(term);
    const base = baseScore(term, isLast, index, synonyms, byCategory);
    if (base === null) return null;
    const hits = countConceptHits(index, synonyms);
    const strong = base === SCORE_TITLE_CONCEPT && hits >= STRONG_CONCEPT_HITS;
    return { tier: strong ? SCORE_TITLE_WORD : base, density: Math.min(hits, MAX_DENSITY_HITS) * DENSITY_BONUS };
};

const hasActionMatch = (verb: string, index: TokenIndex): boolean => {
    const hit = scoreTerm(verb, false, index);
    if ((hit?.tier ?? 0) >= SCORE_TITLE_CONCEPT) return true;
    const synonyms = synonymsOf(verb);
    return hasAny(index.options, synonyms) || hasAny(index.identifier, synonyms);
};

interface QueryTerms {
    hard: string[];
    /** Os termos sem os verbos, com as palavras de escopo: o nome inteiro de um ajuste ainda os pode conter. */
    named: string[];
    soft: string[];
}

/** Palavras de ligação não restringem o alvo; escopo segue no sistema todo quando há outro termo. */
const NON_FILTER_WORDS = new Set(['pagina', 'paginas', 'site', 'sites', 'da', 'das', 'de', 'do', 'dos']);

/** Verdadeiro se o texto tem ao menos um termo que restringe o alvo, e não só ligação ou escopo. */
export const narrowsTarget = (text: string): boolean => tokenizeText(text).some((term) => !NON_FILTER_WORDS.has(term));

/** Com algum termo que não é verbo, os verbos viram desempate; só verbos, e eles buscam como qualquer palavra. */
const splitTerms = (terms: string[]): QueryTerms => {
    const named = terms.filter((term) => !NON_FILTER_WORDS.has(term));
    const content = named.length > 0 ? named : terms;
    const hard = content.filter((term) => !ACTION_VERBS.has(term));
    const nonVerbs = terms.filter((term) => !ACTION_VERBS.has(term));
    return hard.length > 0
        ? { hard, named: nonVerbs, soft: content.filter((term) => ACTION_VERBS.has(term)) }
        : { hard: content, named: content, soft: [] };
};

interface TokenScore {
    matched: number;
    minTier: number;
    sumTier: number;
    verbHits: number;
    exact: boolean;
    density: number;
}

/** `partial`: o token que casa só com parte dos termos ainda entra (o de mais termos vem antes); sem nenhum, não entra. */
const scoreTokenIndex = (query: QueryTerms, index: TokenIndex, partial = false): TokenScore | null => {
    let matched = 0;
    let minTier = Infinity;
    let sumTier = 0;
    let density = 0;
    for (let i = 0; i < query.hard.length; i += 1) {
        const hit = scoreTerm(query.hard[i], i === query.hard.length - 1, index, query.hard.length > 1);
        if (hit === null) {
            if (partial) continue;
            return null;
        }
        matched += 1;
        minTier = Math.min(minTier, hit.tier);
        sumTier += hit.tier;
        density = Math.round((density + hit.density) * 10) / 10;
    }
    if (matched === 0) return null;
    const verbHits = query.soft.filter((verb) => hasActionMatch(verb, index)).length;
    const isName = (terms: string[]) => index.names.some((name) => name.size === new Set(terms).size && terms.every((term) => hasAny(name, wordVariants(term))));
    const exact = isName(query.hard) || isName(query.named);
    return { matched, minTier, sumTier, verbHits, exact, density };
};

const conceptVocabulary = (): Set<string> => new Set([...synonymsByTerm.keys()]);

const rankTokens = <T extends SearchableToken>(
    terms: string[],
    tokens: readonly T[],
    catalogMap: ReadonlyMap<string, CatalogSearchEntry>,
    partial = false,
    preferHighImpactGeneral = false,
    preferGeneral = false,
    phraseLeadsWithGeneral = true,
): Ranked<T>[] => {
    const query = splitTerms(terms);
    const ranked: Ranked<T>[] = [];
    tokens.forEach((token, order) => {
        const entry = catalogMap.get(token.id);
        const index = indexOf(token, entry);
        const score = scoreTokenIndex(query, index, partial);
        if (score === null) return;
        ranked.push({
            token, order, ...score,
            namesComponent: query.hard.some((term) => hasAny(index.component, synonymsOf(term))),
            hasImpact: Boolean(entry?.visualImpact),
            general: token.general === true,
            generalPriority: preferGeneral && token.general === true,
            generalImpact: preferHighImpactGeneral && terms.length === 3 && query.soft.length === 0 && score.minTier <= SCORE_OTHER && token.general === true && Boolean(entry?.visualImpact),
            importance: entry?.importance ?? 0,
            idWords: token.id.split(/(?=[A-Z0-9])/).length,
        });
    });
    ranked.sort(compareRanked);
    const isPhrase = phraseLeadsWithGeneral && !partial && terms.length >= MIN_PHRASE_TERMS;
    return isPhrase ? leadWithGeneral(ranked, SCORE_OTHER) : ranked;
};

/**
 * Devolve os tokens que casam com TODOS os termos da consulta (verbos de ação só desempatam). A ordem respeita
 * o nível de casamento antes de importância, efeito visual, ajuste geral e especificidade do componente; numa
 * consulta de duas palavras ou mais que não nomeia o componente do primeiro, um ajuste geral abre a lista (`leadWithGeneral`).
 * Sem nenhum resultado, tenta de novo com cada palavra trocada pela mais próxima do vocabulário (um erro de digitação)
 * e, ainda sem nenhum, cai para o melhor casamento parcial: a frase longa nunca zera por uma palavra sem par.
 */
export const searchTokens = <T extends SearchableToken>(
    query: string,
    tokens: readonly T[],
    catalogMap: ReadonlyMap<string, CatalogSearchEntry>,
    options: { preferHighImpactGeneral?: boolean; preferGeneral?: boolean; allowFallback?: boolean; phraseLeadsWithGeneral?: boolean } = {},
): T[] => {
    const terms = tokenizeText(query);
    if (terms.length === 0) return [];
    const rank = (words: string[], partial = false) => rankTokens(words, tokens, catalogMap, partial,
        options.preferHighImpactGeneral, options.preferGeneral, options.phraseLeadsWithGeneral);
    const found = rank(terms);
    if (found.length > 0 || options.allowFallback === false) return found.map((item) => item.token);
    const corrected = correctTerms(terms, buildTokenVocabulary(tokens, catalogMap, conceptVocabulary()), 1);
    const retry = corrected ? rank(corrected) : [];
    if (retry.length > 0) return retry.map((item) => item.token);
    return rank(corrected ?? terms, true).map((item) => item.token);
};

/** A consulta com as palavras desconhecidas trocadas pelas mais próximas do catálogo (até dois erros); `null` se nada se aproxima. */
export const suggestQuery = (query: string, catalogMap: ReadonlyMap<string, CatalogSearchEntry>): string | null => {
    const terms = tokenizeText(query);
    const vocabulary = conceptVocabulary();
    catalogMap.forEach((entry) => [entry.name ?? '', ...(entry.tags ?? [])].flatMap(tokenizeText).forEach((word) => vocabulary.add(word)));
    return correctTerms(terms, vocabulary, 2)?.join(' ') ?? null;
};

/** Verdadeiro se todos os termos da consulta casam com o texto (palavra inteira, conceito ou prefixo no último termo). */
export const matchesText = (query: string, text: string): boolean => {
    const terms = tokenizeText(query);
    if (terms.length === 0) return false;
    const words = new Set(tokenizeText(text).flatMap((word) => [...wordVariants(word)]));
    return scoreTokenIndex(splitTerms(terms), { title: words, names: [words], category: new Set(), options: new Set(), identifier: new Set(), component: new Set(), other: new Set() }) !== null;
};

/** `Pilar › Seção` onde o token mora no modo Completo; `null` se nenhum grupo o contém. */
export const locateToken = (
    tokenId: string,
    groupedStructure: GroupedStructure,
    pillars: readonly { id: string; title: string }[],
): string | null => {
    for (const pillar of pillars) {
        const sections = groupedStructure[pillar.id] ?? {};
        const section = Object.keys(sections).find((name) => sections[name].some((t) => t.id === tokenId));
        if (section) return `${pillar.title.replace(/^\d+\.\s*/, '')}${PATH_SEPARATOR}${section}`;
    }
    return null;
};
