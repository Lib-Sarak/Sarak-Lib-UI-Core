import { describe, expect, it } from 'vitest';
import { TokenCatalog } from '../../../../core/Design/catalog';
import type { SarakLibraryLanguage } from '../../../../core/i18n/catalog';
import { buildSearchableTokens } from '../../Main/hooks/searchableTokens';
import { searchPanelTokens } from '../searchSubjects';
import { buildCatalogMap, searchTokens } from '../token-search';

const catalogMap = buildCatalogMap(TokenCatalog);
const tokensFor = (language: SarakLibraryLanguage) => buildSearchableTokens(language, catalogMap);
const sheet = (query: string): string | undefined => searchTokens(query, tokensFor('pt'), catalogMap)[0]?.id;
const panel = (query: string, language: SarakLibraryLanguage = 'pt'): string | undefined =>
    searchPanelTokens(query, language, tokensFor(language), catalogMap)[0]?.id;

describe('regra: numa frase, o ajuste geral abre antes do específico', () => {
    it.each([
        ['arredondar as quinas', 'borderRadius'],
        ['velocidade do movimento', 'motionDurationNormal'],
        ['borda mais fina', 'borderWidth'],
        ['site no modo claro', 'mode'],
    ])('`%s` abre %s com e sem a busca por assunto', (query, expected) => {
        expect(sheet(query)).toBe(expected);
        expect(panel(query)).toBe(expected);
    });

    it.each([
        ['quero bordas mais grossas', 'borderWidth'],
        ['velocidade das animações', 'motionDurationNormal'],
        ['deixar os cantos mais retos', 'borderRadius'],
        ['como deixo o site escuro', 'mode'],
    ])('o painel abre %s para `%s`', (query, expected) => {
        expect(panel(query)).toBe(expected);
    });

    it.each([
        ['animation speed', 'motionDurationNormal'],
        ['dark site', 'mode'],
    ])('vale em outro idioma: `%s` abre %s', (query, expected) => {
        expect(panel(query, 'en')).toBe(expected);
    });

    it('consulta que só nomeia assuntos mantém a ordem por relevância', () => {
        expect(panel('cor de fundo')).toBe('colorBgBody');
        expect(panel('fundo da página')).toBe('colorBgBody');
    });

    it('uma palavra só não é frase: o específico com a palavra no nome segue primeiro', () => {
        expect(panel('fundo')).toBe('colorBgBody');
    });
});

describe('quem nomeia o componente (ou a área) continua no específico', () => {
    it.each([
        ['borda do botão', 'btnBorderRadius'],
        ['sombra do card', 'cardShadow'],
        ['largura da barra lateral', 'sidebarWidth'],
        ['cor da barra lateral', 'sidebarColor'],
        ['sombras mais fortes', 'shadowIntensity'],
        ['cor de fundo', 'colorBgBody'],
        ['fundo da página', 'colorBgBody'],
        ['velocidade da animação do botão', 'btnNeonPulseSpeed'],
    ])('`%s` abre %s na planilha e no painel', (query, expected) => {
        expect(sheet(query)).toBe(expected);
        expect(panel(query)).toBe(expected);
    });
});
