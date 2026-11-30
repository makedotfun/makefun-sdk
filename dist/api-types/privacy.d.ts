export type PrivacyChoiceSource = 'gpc' | 'page' | 'email' | 'merge';
export interface PrivacyChoicesWire {
    record: boolean;
    gpc: boolean;
    optOut: {
        on: boolean;
        source: PrivacyChoiceSource | null;
    };
    limitSensitive: {
        on: boolean;
        source: PrivacyChoiceSource | null;
    };
    saleConsent: {
        on: boolean;
        at: string | null;
    };
    sensitiveConsent: {
        on: boolean;
        at: string | null;
    };
    priorDataConsent: {
        on: boolean;
        at: string | null;
    };
    hasPriorData: boolean;
    residence: {
        country: string | null;
        region: string | null;
        declared: boolean;
    };
    policyVersion: string;
}
export interface PrivacyChoicesBody {
    optOut?: boolean;
    limitSensitive?: boolean;
    saleConsent?: boolean;
    sensitiveConsent?: boolean;
    priorDataConsent?: boolean;
    residence?: {
        country: string;
        region?: string | null;
    } | null;
}
export type PrivacyChoicesErrorCode = 'invalid_json' | 'invalid_body' | 'invalid_residence';
export interface PrivacyRoutes {
    'GET /api/privacy/choices': {
        response: PrivacyChoicesWire;
    };
    'PUT /api/privacy/choices': {
        body: PrivacyChoicesBody;
        response: PrivacyChoicesWire;
    };
}
//# sourceMappingURL=privacy.d.ts.map