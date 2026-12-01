import { describe, expect, it } from 'vitest';
import { MASTER_DESIGN_MAP } from '../../../../core/Design/master-map';
import { TokenCatalog } from '../../../../core/Design/catalog';
import { PRESET_GROUPS } from '../../../../core/Design/presets/components/registry';
import type { SarakLibraryLanguage } from '../../../../core/i18n/catalog';
import { buildSearchableTokens } from '../../Main/hooks/searchableTokens';
import { buildCatalogMap, searchTokens } from '../token-search';
import { wordVariants, wordsMatch } from '../token-index';
import {
    getSearchSubjects, resolveSearchSubject, resolveSearchSubjectGroups, searchPanelTokens, searchSubjectTokens,
} from '../searchSubjects';

const LANGUAGES: readonly SarakLibraryLanguage[] = ['pt', 'en', 'es', 'fr', 'de', 'it'];
const CATALOG_MAP = new Map(TokenCatalog.map((entry) => [entry.tokenId, entry]));
const SEARCH_CATALOG = buildCatalogMap(TokenCatalog);
const ALL_TOKEN_IDS = MASTER_DESIGN_MAP.components.flatMap((component) => component.tokens.map((token) => token.id));
const EXPECTED_GROUPS_BY_SUBJECT: Readonly<Record<string, readonly string[]>> = {
    scrollbar: ['scroll', 'scrollTone'],
    sidebar: ['sidebar', 'barTone'],
    topbar: ['topbar', 'barTone'],
    bars: ['sidebar', 'barTone', 'topbar'],
    cards: ['cards', 'cardTextures'],
    fonts: ['fontPairs', 'typeScale', 'fonts'],
    borders: ['border'],
    shadows: ['shadow', 'shadowDirection'],
    corners: ['corners'],
    colors: ['charts', 'badge', 'barTone'],
    background: ['atmosphere', 'gradient', 'textures'],
    atmosphere: ['atmosphere', 'gradient', 'material', 'glass', 'shadow', 'shadowDirection', 'border', 'textures'],
    buttons: ['buttons', 'buttonStyles'],
    fields: ['inputs'],
    tables: ['tables'],
    modals: ['modal'],
    icons: ['icons'],
    movement: ['motion', 'pageTransition'],
    density: ['density', 'contentWidth'],
    glass: ['glass', 'material'],
    texture: ['textures', 'cardTextures', 'atmosphere'],
    personality: ['personalities'],
    charts: ['charts'],
    controls: ['switch'],
    states: ['badge', 'emptyState'],
    notifications: ['notice'],
    layout: ['contentWidth', 'density'],
};

const tokensFor = (language: SarakLibraryLanguage) => buildSearchableTokens(language, CATALOG_MAP);
const idsFor = (subjectId: string, language: SarakLibraryLanguage): Set<string> => {
    const terms = getSearchSubjects().find((subject) => subject.id === subjectId)?.terms[language] ?? [];
    const match = resolveSearchSubject(terms[0] ?? '', language);
    return new Set(match ? searchSubjectTokens(match, tokensFor(language), SEARCH_CATALOG).map((token) => token.id) : []);
};

describe('searchSubjects', () => {
    it.each(LANGUAGES)('%s: cada termo exato retorna o conjunto completo e exclusivo do assunto', (language) => {
        const searchableTokens = tokensFor(language);
        getSearchSubjects().forEach((subject) => {
            const canonicalIds = idsFor(subject.id, language);
            if (subject.id === 'personality') expect(canonicalIds.size).toBe(0);
            else expect(canonicalIds.size, subject.id).toBeGreaterThan(0);
            subject.terms[language].forEach((term) => {
                const match = resolveSearchSubject(term, language);
                expect(match?.subjectId, `${language}/${subject.id}/${term}`).toBe(subject.id);
                expect(match?.remainingQuery, `${language}/${subject.id}/${term}`).toBe('');
                expect(new Set(searchSubjectTokens(match!, searchableTokens, SEARCH_CATALOG).map((token) => token.id))).toEqual(canonicalIds);
            });
        });
    });

    it('atribui cada grupo de preset a um assunto e compõe barras com lateral e topo', () => {
        const assigned = new Set(getSearchSubjects().flatMap((subject) => resolveSearchSubjectGroups(subject.id)));
        const registered = new Set([...PRESET_GROUPS.map((group) => group.id), 'personalities']);
        const chromeIds = TokenCatalog.filter((entry) => entry.categories?.includes('chrome-composition')).map((entry) => entry.tokenId);
        expect(assigned).toEqual(registered);
        expect(idsFor('bars', 'pt')).toEqual(new Set([...idsFor('sidebar', 'pt'), ...idsFor('topbar', 'pt'), ...chromeIds]));
    });

    it('cada assunto declara exatamente os grupos esperados, sem derivá-los das regras do catálogo', () => {
        expect(getSearchSubjects().map((subject) => subject.id).sort()).toEqual(Object.keys(EXPECTED_GROUPS_BY_SUBJECT).sort());
        Object.entries(EXPECTED_GROUPS_BY_SUBJECT).forEach(([subjectId, expectedGroups]) => {
            expect(resolveSearchSubjectGroups(subjectId).sort(), subjectId).toEqual([...expectedGroups].sort());
        });
    });

    it('mantém famílias protegidas dentro do seu assunto e separa fontes de cores de texto', () => {
        const scrollIds = idsFor('scrollbar', 'pt');
        const sidebarIds = idsFor('sidebar', 'pt');
        const topbarIds = idsFor('topbar', 'pt');
        const shadowIds = idsFor('shadows', 'pt');
        const borderIds = idsFor('borders', 'pt');
        const chartIds = idsFor('charts', 'pt');
        const fontIds = idsFor('fonts', 'pt');
        const notificationIds = idsFor('notifications', 'pt');
        const ids = new Set(ALL_TOKEN_IDS);

        expect([...ids].filter((id) => id.startsWith('scroll')).every((id) => scrollIds.has(id))).toBe(true);
        expect([...ids].filter((id) => id.startsWith('topbar')).some((id) => sidebarIds.has(id))).toBe(false);
        expect([...ids].filter((id) => id.startsWith('sidebar')).some((id) => topbarIds.has(id))).toBe(false);
        expect([...ids].filter((id) => id.includes('Shadow')).every((id) => shadowIds.has(id))).toBe(true);
        expect([...ids].filter((id) => id.includes('Font')).every((id) => fontIds.has(id))).toBe(true);
        expect([...ids].filter((id) => id.endsWith('Radius')).some((id) => borderIds.has(id))).toBe(false);
        expect([...ids].filter((id) => id.endsWith('Radius')).every((id) => idsFor('corners', 'pt').has(id))).toBe(true);
        expect(borderIds.has('chartThickness')).toBe(false);
        expect(chartIds.has('chartThickness')).toBe(true);
        expect(sidebarIds.has('isNavHidden')).toBe(true);
        expect([...ids].filter((id) => id.startsWith('tooltip')).some((id) => notificationIds.has(id))).toBe(false);
        expect(['textColorMaster', 'titleColor', 'cardTitleColor'].some((id) => fontIds.has(id))).toBe(false);
    });

    it('usa prioridade só quando aliases de assuntos diferentes se sobrepõem', () => {
        expect(resolveSearchSubject('cor do botão', 'pt')?.subjectIds).toEqual(['colors', 'buttons']);
        expect(resolveSearchSubject('cor do texto do menu', 'pt')?.subjectIds).toEqual(['colors', 'bars']);
        expect(resolveSearchSubject('posição do campo de busca', 'pt')?.subjectId).toBe('bars');
        expect(resolveSearchSubject('sidebar topbar', 'en')?.subjectIds).toEqual(['sidebar', 'topbar']);
    });

    it.each([
        ['cor da barra de topo', 'pt', 'topbar'],
        ['top bar color', 'en', 'topbar'],
        ['color de la barra superior', 'es', 'topbar'],
        ['cor da barra lateral', 'pt', 'sidebar'],
        ['cor da sidebar', 'pt', 'sidebar'],
        ['color de la barra lateral', 'es', 'sidebar'],
    ] as const)('intersecta cores e objeto, incluindo o assunto de menor prioridade, em `%s` (%s)', (query, language, objectSubjectId) => {
        const searchableTokens = tokensFor(language);
        const objectIds = idsFor(objectSubjectId, language);
        const expected = new Set([...idsFor('colors', language)].filter((id) => objectIds.has(id)));
        const actual = new Set(searchPanelTokens(query, language, searchableTokens, SEARCH_CATALOG).map((token) => token.id));
        expect(actual).toEqual(expected);
    });

    it.each([
        ['bordas mais grossas', 'pt', 'borderWidth'],
        ['cantos mais redondos', 'pt', 'borderRadius'],
        ['cantos arredondados', 'pt', 'borderRadius'],
        ['rounder corners', 'en', 'borderRadius'],
    ] as const)('prioriza o ajuste geral pelo dado do token em `%s` (%s)', (query, language, expectedId) => {
        expect(searchPanelTokens(query, language, tokensFor(language), SEARCH_CATALOG)[0]?.id).toBe(expectedId);
    });

    it.each([
        ['thicker borders', 'en'],
        ['bordes más gruesos', 'es'],
    ] as const)('mantém o fallback dentro do assunto em `%s` (%s)', (query, language) => {
        const searchableTokens = tokensFor(language);
        const match = resolveSearchSubject(query, language);
        const borderIds = idsFor('borders', language);
        const borderMembers = searchableTokens.filter((token) => borderIds.has(token.id));
        const ids = searchPanelTokens(query, language, searchableTokens, SEARCH_CATALOG).map((token) => token.id);

        expect(match?.subjectId).toBe('borders');
        expect(searchTokens(match!.remainingQuery, borderMembers, SEARCH_CATALOG, { allowFallback: false })).toEqual([]);
        expect(ids.slice(0, 3)).toContain('borderWidth');
        expect(ids.every((id) => borderIds.has(id))).toBe(true);
        expect(ids.some((id) => id.endsWith('Radius'))).toBe(false);
    });

    it('intersecta dois assuntos e volta à busca semântica se não compartilharem membros', () => {
        const query = 'sidebar cards';
        const searchableTokens = tokensFor('en');
        const match = resolveSearchSubject(query, 'en');
        expect(match?.subjectIds).toEqual(['sidebar', 'cards']);
        const semantic = searchTokens(query, searchableTokens, SEARCH_CATALOG).map((token) => token.id);
        const results = searchPanelTokens(query, 'en', searchableTokens, SEARCH_CATALOG).map((token) => token.id);
        expect(results).toEqual(semantic);
    });

    it.each([
        'largura do modal',
        'barra de progresso',
        'mostrar notificações na barra',
        'tirar sombra',
    ])('preserva a busca sem escopo quando assunto e restante não se cruzam: `%s`', (query) => {
        expect(searchPanelTokens(query, 'pt', tokensFor('pt'), SEARCH_CATALOG).length).toBeGreaterThan(0);
    });

    it('filtra termos adicionais somente dentro dos membros do assunto', () => {
        const searchableTokens = tokensFor('pt');
        const match = resolveSearchSubject('barra lateral colorida', 'pt');
        const members = idsFor('sidebar', 'pt');
        const results = match ? searchSubjectTokens(match, searchableTokens, SEARCH_CATALOG) : [];
        expect(results.length).toBeGreaterThan(0);
        expect(results.every((token) => members.has(token.id))).toBe(true);
    });

    it('normaliza plurais regulares nas seis línguas sem retirar a forma original', () => {
        expect(wordsMatch('laterais', 'lateral')).toBe(true);
        expect(wordsMatch('contornos', 'contorno')).toBe(true);
        expect(wordsMatch('rolagens', 'rolagem')).toBe(true);
        expect(wordVariants('shadows')).toContain('shadow');
    });
});
