export interface PricingRates {
    input: number;
    output: number;
    cache_write_5m: number;
    cache_write_1h: number;
    cache_read: number;
    audio: {
        input: number;
        output: number;
    } | null;
}
export interface PricingPeriod {
    effective_from: string | null;
    effective_to: string | null;
    base: PricingRates;
    long_context: {
        over_tokens: number;
        strict: boolean;
        rates: PricingRates;
    } | null;
}
export interface PricedModelRow {
    row: number;
    match: {
        source: string;
        flags: string;
    };
    examples: string[];
    periods: PricingPeriod[];
}
export interface PricingShorthand {
    family: string;
    model: string;
    row: number;
}
export interface PricingRevision {
    pricing_rev: string;
    current: boolean;
    replaced_by: string | null;
    rows: PricedModelRow[];
    shorthands: PricingShorthand[];
}
export interface PricingModelsResponse {
    rate_unit: 'micro_usd_per_mtok';
    matching: string;
    current: string;
    revisions: PricingRevision[];
}
export interface PricingRoutes {
    'GET /api/pricing/models': {
        response: PricingModelsResponse;
    };
}
//# sourceMappingURL=pricing.d.ts.map