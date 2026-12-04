export interface Ranked<T> {
    token: T;
    order: number;
    matched: number;
    minTier: number;
    sumTier: number;
    verbHits: number;
    exact: boolean;
    hasImpact: boolean;
    general: boolean;
    generalPriority: boolean;
    generalImpact: boolean;
    importance: number;
    idWords: number;
    density: number;
    /** Algum termo da consulta nomeia o componente (ou a área) deste token. */
    namesComponent: boolean;
}

export const compareRanked = <T>(a: Ranked<T>, b: Ranked<T>): number =>
    Number(b.generalImpact) - Number(a.generalImpact)
    || b.matched - a.matched
    || b.verbHits - a.verbHits
    || Number(b.exact) - Number(a.exact)
    || b.minTier - a.minTier
    || b.sumTier - a.sumTier
    || Number(b.generalPriority) - Number(a.generalPriority)
    || b.importance - a.importance
    || Number(b.hasImpact) - Number(a.hasImpact)
    || Number(b.general) - Number(a.general)
    || a.idWords - b.idWords
    || b.density - a.density
    || a.order - b.order;

/**
 * Geral antes do específico: numa frase, quem não nomeia o componente quer o ajuste do sistema todo. Sobe ao primeiro
 * lugar só o geral mais bem colocado (o dado `general` do token) entre os que casam os mesmos termos e verbos do
 * primeiro, em palavra ou conceito (`minimumTier`), e não só em prefixo; o resto da ordem não muda.
 * O primeiro fica onde está quando o nome dele é a consulta, ou quando a frase nomeia o componente (ou a área) dele:
 * um termo, ou um membro do mesmo conceito, está no rótulo do schema de origem ou no prefixo do id (`namesComponent`).
 */
export const leadWithGeneral = <T>(ranked: Ranked<T>[], minimumTier: number): Ranked<T>[] => {
    const leader = ranked[0];
    if (!leader || leader.exact || leader.namesComponent) return ranked;
    const general = ranked.find((item) =>
        item.general && item.matched === leader.matched && item.verbHits === leader.verbHits && item.minTier >= minimumTier);
    return general ? [general, ...ranked.filter((item) => item !== general)] : ranked;
};
