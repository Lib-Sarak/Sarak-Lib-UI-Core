import { describe, it, expect } from 'vitest';
import { TokenCatalog } from '../../../../core/Design/catalog';
import { buildCatalogMap } from '../token-search';
import { buildSearchableTokens } from '../../Main/hooks/searchableTokens';
import { searchPanelTokens } from '../searchSubjects';
import validation from './token-search.validation.json';

const TOP = 3;
const MIN_PHRASES = 40;
const HEAD_VALIDATION_MISSES: ReadonlySet<string> = new Set([
    'aumentar o espaço entre os itens',
    'deixar o menu mais estreito',
    'cor do texto do menu',
    'desligar os efeitos de movimento',
    'cor dos avisos de erro',
]);
const CURRENT_VALIDATION_MISSES: ReadonlySet<string> = new Set([
    'aumentar o espaço entre os itens',
    'deixar o menu mais estreito',
    'desligar os efeitos de movimento',
    'cor dos avisos de erro',
]);

const catalogMap = buildCatalogMap(TokenCatalog);
const catalogEntries = new Map(TokenCatalog.map((entry) => [entry.tokenId, entry]));
const allTokens = buildSearchableTokens('pt', catalogEntries);
const ids = (query: string): string[] => searchPanelTokens(query, 'pt', allTokens, catalogMap).map((token) => token.id);

/** Frases escritas como a pessoa fala, fora da lista de ouro: o que impede a busca de virar molde dela. */
describe('frases de validação da busca', () => {
    it(`tem ao menos ${MIN_PHRASES} frases e todo id esperado existe`, () => {
        const known = new Set(allTokens.map((token) => token.id));
        expect(validation.length).toBeGreaterThanOrEqual(MIN_PHRASES);
        validation.forEach((entry) => entry.expect.forEach((id) => expect(known.has(id), `${entry.q} → ${id}`).toBe(true)));
    });

    it('nenhuma frase fica sem resultado', () => {
        expect(validation.filter((entry) => ids(entry.q).length === 0).map((entry) => entry.q)).toEqual([]);
    });

    it(`as frases fora do top ${TOP} são exatamente os misses atuais já presentes no HEAD`, () => {
        const missed = validation.filter((entry) => !ids(entry.q).slice(0, TOP).some((id) => entry.expect.includes(id))).map((entry) => entry.q);
        expect(missed.sort()).toEqual([...CURRENT_VALIDATION_MISSES].sort());
        expect(missed.every((query) => HEAD_VALIDATION_MISSES.has(query))).toBe(true);
    });

    it('remove `cor do texto do menu` dos misses: ela já acerta pelo cruzamento de assunto', () => {
        const entry = validation.find((item) => item.q === 'cor do texto do menu');
        expect(entry).toBeDefined();
        expect(ids('cor do texto do menu').slice(0, TOP).some((id) => entry?.expect.includes(id))).toBe(true);
    });

    it('as frases do revisor que erravam: `fundo da página` começa no fundo do corpo', () => {
        expect(ids('fundo da página')[0]).toBe('colorBgBody');
        expect(ids('letras maiúsculas nos títulos').slice(0, TOP)).toContain('headingTransform');
    });

    it('põe o ajuste geral antes dos específicos e mantém o modo escuro no topo', () => {
        expect(ids('bordas mais grossas')[0]).toBe('borderWidth');
        expect(ids('modo escuro automático')[0]).toBe('mode');
        expect(ids('altura da barra de cima')[0]).toBe('topbarHeight');
        expect(ids('desfocar o fundo do modal')[0]).toBe('modalOverlayBlur');
    });

    it('sem casamento completo, o token que casa com mais termos vem antes do que casa com um', () => {
        const found = ids('cor de quando passa o mouse no menu');
        expect(found.length).toBeGreaterThan(0);
        expect(found.slice(0, TOP).some((id) => /Hover/.test(id))).toBe(true);
    });
});
