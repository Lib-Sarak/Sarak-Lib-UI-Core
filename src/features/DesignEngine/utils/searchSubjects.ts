import type { SarakLibraryLanguage } from '../../../core/i18n/catalog';
import SearchSubjectConfig from '../config/search-subjects.json';
import { narrowsTarget, searchTokens, tokenizeText } from './token-search';
import { wordVariants, wordsMatch, type CatalogSearchEntry, type SearchableToken } from './token-index';

interface SubjectRule {
    prefixes?: readonly string[];
    includes?: readonly string[];
    excludeIncludes?: readonly string[];
    exact?: readonly string[];
    patterns?: readonly string[];
    categories?: readonly string[];
    excludeExact?: readonly string[];
}

interface SearchSubject {
    id: string;
    resolutionPriority?: number;
    terms: Record<SarakLibraryLanguage, readonly string[]>;
    tokenRules: readonly SubjectRule[];
    groups: readonly string[];
    composes?: readonly string[];
}

const SUBJECTS: readonly SearchSubject[] = SearchSubjectConfig.subjects;
const SUBJECTS_BY_ID = new Map(SUBJECTS.map((subject) => [subject.id, subject]));
const SUBJECT_CONNECTOR_WORDS = new Set(['da', 'das', 'de', 'do', 'dos', 'la', 'del']);

export interface SearchSubjectMatch {
    subjectId?: string;
    subjectIds: readonly string[];
    query: string;
    remainingQuery: string;
}

interface AliasMatch {
    subjectId: string;
    priority: number;
    start: number;
    length: number;
}

const phraseMatches = (queryWords: readonly string[], start: number, phrase: readonly string[]): boolean =>
    phrase.every((word, index) => wordsMatch(queryWords[start + index], word));

const findAliasMatches = (queryWords: readonly string[], language: SarakLibraryLanguage): AliasMatch[] =>
    SUBJECTS.flatMap((subject) => subject.terms[language].flatMap((term) => {
        const phrase = tokenizeText(term);
        if (!phrase.length || phrase.length > queryWords.length) return [];
        return queryWords.flatMap((_, start) => start + phrase.length <= queryWords.length && phraseMatches(queryWords, start, phrase)
            ? [{ subjectId: subject.id, priority: subject.resolutionPriority ?? 0, start, length: phrase.length }]
            : []);
    }));

const aliasesOverlap = (left: AliasMatch, right: AliasMatch): boolean =>
    left.start < right.start + right.length && right.start < left.start + left.length;

const pickUnambiguousAliases = (matches: readonly AliasMatch[]): AliasMatch[] | undefined => {
    if (matches.length === 0) return [];
    const bestBySubject = new Map<string, AliasMatch>();
    matches.forEach((match) => {
        const current = bestBySubject.get(match.subjectId);
        if (!current || match.length > current.length || (match.length === current.length && match.start < current.start)) {
            bestBySubject.set(match.subjectId, match);
        }
    });
    const ordered = [...bestBySubject.values()].sort((left, right) => right.priority - left.priority || left.start - right.start);
    const selected: AliasMatch[] = [];
    for (const candidate of ordered) {
        const overlaps = selected.filter((match) => aliasesOverlap(match, candidate));
        if (overlaps.some((match) => match.priority > candidate.priority)) continue;
        if (overlaps.length > 0) return undefined;
        selected.push(candidate);
    }
    return selected.sort((left, right) => left.start - right.start);
};

export const resolveSearchSubject = (query: string, language: SarakLibraryLanguage): SearchSubjectMatch | null => {
    const queryWords = tokenizeText(query);
    const matches = pickUnambiguousAliases(findAliasMatches(queryWords, language));
    if (!matches?.length) return null;
    const matchedIndexes = new Set(matches.flatMap((match) =>
        Array.from({ length: match.length }, (_, index) => match.start + index)));
    const subjectIds = [...new Set(matches.map((match) => match.subjectId))];
    const remaining = queryWords.filter((word, index) => !matchedIndexes.has(index) && !SUBJECT_CONNECTOR_WORDS.has(word));
    return {
        ...(subjectIds.length === 1 ? { subjectId: subjectIds[0] } : {}),
        subjectIds,
        query,
        remainingQuery: remaining.join(' '),
    };
};

const tokenMatchesRule = (token: SearchableToken, entry: CatalogSearchEntry | undefined, rule: SubjectRule): boolean => {
    if (rule.excludeExact?.includes(token.id)) return false;
    if (rule.excludeIncludes?.some((part) => token.id.includes(part))) return false;
    if (rule.exact?.includes(token.id)) return true;
    if (rule.prefixes?.some((prefix) => token.id.startsWith(prefix))) return true;
    if (rule.includes?.some((part) => token.id.includes(part))) return true;
    if (rule.patterns?.some((pattern) => new RegExp(pattern).test(token.id))) return true;
    return rule.categories?.some((category) => entry?.categories?.includes(category)) ?? false;
};

const ownSubjectTokens = (
    subject: SearchSubject,
    tokens: readonly SearchableToken[],
    catalogMap: ReadonlyMap<string, CatalogSearchEntry>,
): SearchableToken[] => tokens.filter((token) => subject.tokenRules.some((rule) => tokenMatchesRule(token, catalogMap.get(token.id), rule)));

const uniqueTokens = (tokens: readonly SearchableToken[]): SearchableToken[] =>
    [...new Map(tokens.map((token) => [token.id, token])).values()];

const searchWithPanelRanking = (
    query: string,
    tokens: readonly SearchableToken[],
    catalogMap: ReadonlyMap<string, CatalogSearchEntry>,
    options: { preferGeneral?: boolean; phraseLeadsWithGeneral?: boolean } = {},
): SearchableToken[] => searchTokens(query, tokens, catalogMap, { preferHighImpactGeneral: true, ...options });

const hasSingleGeneralMatch = (tokens: readonly SearchableToken[]): boolean =>
    tokens.filter((token) => token.general === true).length === 1;

// Priority only disambiguates a general set that fits the panel's visible top three.
const MAX_GENERAL_MATCHES_FOR_PRIORITY = 3;

const shouldPrioritizeGeneral = (
    query: string,
    tokens: readonly SearchableToken[],
    catalogMap: ReadonlyMap<string, CatalogSearchEntry>,
): boolean => {
    const generalMatches = searchTokens(query, tokens, catalogMap).filter((token) => token.general === true).length;
    return generalMatches > 0 && generalMatches <= MAX_GENERAL_MATCHES_FOR_PRIORITY;
};

/** Consulta que só nomeia o assunto lista os membros; com um resto que restringe o alvo, é frase e o geral abre. */
const rankSubjectMembers = (
    match: SearchSubjectMatch,
    members: readonly SearchableToken[],
    catalogMap: ReadonlyMap<string, CatalogSearchEntry>,
    preferGeneral = hasSingleGeneralMatch(searchTokens(match.query, members, catalogMap)),
): SearchableToken[] => {
    const ranked = searchWithPanelRanking(match.query, members, catalogMap,
        { preferGeneral, phraseLeadsWithGeneral: narrowsTarget(match.remainingQuery) });
    const rankedIds = new Set(ranked.map((token) => token.id));
    return [...ranked, ...members.filter((token) => !rankedIds.has(token.id))];
};

const resolveSubjectTokens = (
    subject: SearchSubject,
    tokens: readonly SearchableToken[],
    catalogMap: ReadonlyMap<string, CatalogSearchEntry>,
    seen: ReadonlySet<string> = new Set(),
): SearchableToken[] => {
    if (seen.has(subject.id)) return [];
    const nextSeen = new Set([...seen, subject.id]);
    const composed = (subject.composes ?? []).flatMap((id) => {
        const child = SUBJECTS_BY_ID.get(id);
        return child ? resolveSubjectTokens(child, tokens, catalogMap, nextSeen) : [];
    });
    return uniqueTokens([...ownSubjectTokens(subject, tokens, catalogMap), ...composed]);
};

const subjectHasTokenRules = (subject: SearchSubject, seen: ReadonlySet<string> = new Set()): boolean => {
    if (seen.has(subject.id)) return false;
    if (subject.tokenRules.length > 0) return true;
    const nextSeen = new Set([...seen, subject.id]);
    return (subject.composes ?? []).some((id) => {
        const child = SUBJECTS_BY_ID.get(id);
        return child ? subjectHasTokenRules(child, nextSeen) : false;
    });
};

export const searchSubjectTokens = (
    match: SearchSubjectMatch,
    tokens: readonly SearchableToken[],
    catalogMap: ReadonlyMap<string, CatalogSearchEntry>,
): SearchableToken[] => {
    const subjectIds = match.subjectIds.length > 0 ? match.subjectIds : match.subjectId ? [match.subjectId] : [];
    const memberLists = subjectIds.flatMap((subjectId) => {
        const subject = SUBJECTS_BY_ID.get(subjectId);
        return subject ? [resolveSubjectTokens(subject, tokens, catalogMap)] : [];
    });
    if (memberLists.length === 0) return [];
    const otherMemberIds = memberLists.slice(1).map((members) => new Set(members.map((token) => token.id)));
    const members = memberLists[0].filter((token) => otherMemberIds.every((memberIds) => memberIds.has(token.id)));
    if (subjectIds.length > 1 && members.length === 0) return searchWithPanelRanking(match.query, tokens, catalogMap);
    if (match.remainingQuery) {
        const refined = searchTokens(match.remainingQuery, members, catalogMap, { allowFallback: false });
        if (refined.length === 0) {
            return rankSubjectMembers(match, members, catalogMap, shouldPrioritizeGeneral(match.query, members, catalogMap));
        }
        return rankSubjectMembers(match, refined, catalogMap, hasSingleGeneralMatch(refined));
    }
    return rankSubjectMembers(match, members, catalogMap);
};

export const searchPanelTokens = (
    query: string,
    language: SarakLibraryLanguage,
    tokens: readonly SearchableToken[],
    catalogMap: ReadonlyMap<string, CatalogSearchEntry>,
): SearchableToken[] => {
    const subjectMatch = resolveSearchSubject(query, language);
    if (!subjectMatch) return searchWithPanelRanking(query, tokens, catalogMap);
    return searchSubjectTokens(subjectMatch, tokens, catalogMap);
};

export const resolveSearchSubjectGroups = (subjectId: string): string[] => {
    const subject = SUBJECTS_BY_ID.get(subjectId);
    if (!subject) return [];
    const groupIds = [...subject.groups];
    (subject.composes ?? []).forEach((id) => groupIds.push(...resolveSearchSubjectGroups(id)));
    return [...new Set(groupIds)];
};

export const searchSubjectHasTokenTargets = (subjectId: string): boolean => {
    const subject = SUBJECTS_BY_ID.get(subjectId);
    return subject ? subjectHasTokenRules(subject) : false;
};

export const getSearchSubjects = (): readonly SearchSubject[] => SUBJECTS;
