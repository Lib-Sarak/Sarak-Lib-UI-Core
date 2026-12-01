import type { SarakDesignToken } from '../../../core/Design/types';
import type { DecisionId, TokenLocation } from './decisions';
import { matchesText } from './token-search';
import { PERSONALITIES } from '../../../core/Design/presets/components/personalities';
import { PRESET_GROUPS } from '../../../core/Design/presets/components/registry';
import type { ComponentPreset } from '../../../core/Design/presets/components/cards';

export interface LocatedResult {
    token: SarakDesignToken;
    location: TokenLocation;
}

export interface ResultGroup {
    decisionId: DecisionId;
    items: LocatedResult[];
}

export interface OptionEntry {
    decisionId: DecisionId;
    layer: TokenLocation['layer'];
    /** Vazio quando a consulta aponta para a decisão inteira, não para uma seção dela. */
    section: string;
}

/** Quantos resultados cada grupo mostra antes do "Ver todos". */
export const MAX_PER_GROUP = 5;
/** Acima disto a busca abre primeiro as áreas, não a lista. */
export const AREAS_FIRST_THRESHOLD = 20;
const MAX_OPTION_ENTRIES = 5;

/** Agrupa por decisão, na ordem em que a primeira de cada uma aparece: a decisão do melhor resultado vem primeiro. */
export const groupByDecision = (located: readonly LocatedResult[]): ResultGroup[] => {
    const groups = new Map<DecisionId, LocatedResult[]>();
    located.forEach((item) => groups.set(item.location.decisionId, [...(groups.get(item.location.decisionId) ?? []), item]));
    return [...groups].map(([decisionId, items]) => ({ decisionId, items }));
};

/**
 * Além do token, a busca acha o lugar onde as opções moram: a decisão ou a seção cujo nome casa com a consulta
 * (`Forma › Cantos`). Vale para toda seção que o índice da coluna conhece, inclusive as que um preset novo trouxer.
 */
export const findOptionEntries = (
    query: string,
    tokenIndex: ReadonlyMap<string, TokenLocation>,
    decisionLabel: (id: DecisionId) => string,
    sectionLabel: (location: TokenLocation) => string = (location) => location.section ?? '',
): OptionEntry[] => {
    const seen = new Set<string>();
    const entries: OptionEntry[] = [];
    tokenIndex.forEach((location) => {
        const section = sectionLabel(location);
        const rawSection = location.section ?? '';
        const matched = section || rawSection
            ? matchesText(query, section) || matchesText(query, rawSection)
            : matchesText(query, decisionLabel(location.decisionId));
        const key = `${location.decisionId}|${section || rawSection}`;
        if (!matched || seen.has(key)) return;
        seen.add(key);
        entries.push({ decisionId: location.decisionId, layer: location.layer, section: location.section ?? '' });
    });
    return entries.slice(0, MAX_OPTION_ENTRIES);
};

export interface PresetHit {
    presetId: string;
    groupId: string;
    decisionId: DecisionId;
    name: string;
}

export interface PresetGroupHit {
    groupId: string;
    decisionId: DecisionId;
    name: string;
}

interface SearchablePresetGroup {
    id: string;
    decisionId: DecisionId;
}

const SEARCHABLE_PRESET_GROUPS: readonly SearchablePresetGroup[] = [
    { id: 'personalities', decisionId: 'theme' },
    ...PRESET_GROUPS.map((group) => ({ id: group.id, decisionId: group.decision as DecisionId })),
];

export const findPresetGroupHitsByIds = (
    groupIds: readonly string[],
    resolveName: (groupId: string) => string,
): PresetGroupHit[] => SEARCHABLE_PRESET_GROUPS.flatMap((group) => groupIds.includes(group.id)
    ? [{ groupId: group.id, decisionId: group.decisionId, name: resolveName(group.id) }]
    : []);

export const findPresetGroupHits = (
    query: string,
    resolveName: (groupId: string) => string,
): PresetGroupHit[] => SEARCHABLE_PRESET_GROUPS.flatMap((group) => {
    const name = resolveName(group.id);
    return matchesText(query, name) ? [{ groupId: group.id, decisionId: group.decisionId, name }] : [];
});

const MAX_PRESET_HITS = 8;

/**
 * Os presets que a consulta acha: pelo nome no idioma que vale ou por um sinônimo (`keywords`). O resultado leva à
 * decisão do grupo do preset. Os grupos por opção de um token só (texturas, fontes) ficam de fora quando a consulta
 * casaria com dezenas deles: a busca devolve o grupo, não as quarenta texturas.
 */
export const findPresetHits = (
    query: string,
    resolveName: (preset: ComponentPreset) => string,
    limit = MAX_PRESET_HITS,
    excludedGroupIds: ReadonlySet<string> = new Set(),
): PresetHit[] => {
    const hits: PresetHit[] = [];
    const searchable = [
        { id: 'personalities', decision: 'theme' as DecisionId, presets: PERSONALITIES as readonly ComponentPreset[] },
        ...PRESET_GROUPS.map((group) => ({ id: group.id, decision: group.decision as DecisionId, presets: group.presets })),
    ];
    searchable.filter((group) => !excludedGroupIds.has(group.id)).forEach((group) => group.presets.forEach((preset) => {
        const name = resolveName(preset);
        const matched = matchesText(query, name) || (preset.keywords ?? []).some((word) => matchesText(query, word));
        if (matched && !hits.some((hit) => hit.presetId === preset.id)) hits.push({ presetId: preset.id, groupId: group.id, decisionId: group.decision, name });
    }));
    return hits.slice(0, limit);
};
