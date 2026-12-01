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
