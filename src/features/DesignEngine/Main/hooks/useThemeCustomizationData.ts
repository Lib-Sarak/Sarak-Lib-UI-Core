import { useMemo } from 'react';
import { MASTER_DESIGN_MAP } from '../../../../core/Design/master-map';
import { TokenCatalog } from '../../../../core/Design/catalog';
import { buildCatalogMap } from '../../utils/token-search';
import { useLibraryLanguage } from '../../../../core/i18n/useLibraryText';
import { buildSearchableTokens } from './searchableTokens';
import { searchPanelTokens } from '../../utils/searchSubjects';
import { buildDecisionContext } from '../../utils/decisionContext';
import { buildTokenIndex, decisionTokenIds, DECISIONS, type DecisionId } from '../../utils/decisions';

interface CatalogMetadataEntry {
    tokenId: string;
    name?: string;
    description?: string;
    importance?: number;
    visualImpact?: string;
    categories?: string[];
}

const CATALOG_ENTRIES: readonly CatalogMetadataEntry[] = TokenCatalog;

export function useThemeCustomizationData(searchQuery: string) {
    const language = useLibraryLanguage();
    const globalComponent = useMemo(() => MASTER_DESIGN_MAP?.components?.find(c => c.id === 'global'), []);

    // Os dados que a coluna consome: folksonomia por pilar, metadados do catálogo e o bloco global.
    const decisionContext = useMemo(() => buildDecisionContext(), []);
    const tokenIndex = useMemo(() => buildTokenIndex(decisionContext), [decisionContext]);
    const decisionIds = useMemo(
        () => new Map<DecisionId, Set<string>>(DECISIONS.map((decision) => [decision.id, decisionTokenIds(decision, decisionContext)])),
        [decisionContext],
    );

    const catalogMap = useMemo(() => {
        const map = new Map<string, CatalogMetadataEntry>();
        CATALOG_ENTRIES.forEach((entry) => map.set(entry.tokenId, entry));
        return map;
    }, []);

    const searchCatalog = useMemo(() => buildCatalogMap(TokenCatalog), []);

    const filteredResults = useMemo(() => {
        if (!searchQuery) return null;
        const searchableTokens = buildSearchableTokens(language, catalogMap);
        return searchPanelTokens(searchQuery, language, searchableTokens, searchCatalog);
    }, [searchQuery, searchCatalog, language, catalogMap]);

    return {
        globalComponent,
        decisionContext,
        tokenIndex,
        decisionIds,
        catalogMap,
        filteredResults
    };
}
