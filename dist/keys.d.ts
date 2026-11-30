import type { AuthMethodsResponse, SiwsChallenge } from './api-types/core.js';
import type { ResponseOf } from './api-types/public.js';
import { type ClientOptions, type MakefunClient } from './client.js';
import { type Signer } from './signer.js';
/** The statement a server from before key_statement takes: its sign-in statement. */
export declare const SIGN_IN_STATEMENT = "Sign in to make.fun. No transaction, no fee.";
/** The longest key name the server takes. */
export declare const KEY_NAME_MAX = 32;
/** The longest referral code the key route reads. */
export declare const REF_MAX = 64;
/** The longest GA handoff the key route reads. */
export declare const GA_MAX = 256;
/** POST /api/auth/solana/key's answer: the key, when it stops working, and the account it acts as. */
export type MintedApiKey = ResponseOf<'POST /api/auth/solana/key'>;
export interface MintOptions extends Pick<ClientOptions, 'origin' | 'fetch' | 'userAgent' | 'timeoutMs'> {
    /** The client to mint through (its origin and fetch); default one made from `origin` and `fetch`. */
    client?: MakefunClient;
    /** The key's name (1 to 32 characters; the server's default names the wallet). */
    name?: string;
    /** A referral code: an account this call makes is credited to its holder. */
    ref?: string;
    /** The browser handoff a guide was fetched with (`/skill.md?ga=…`), crediting the sign-up to that visit. */
    ga?: string;
    signal?: AbortSignal;
}
/**
 * The Sign in with Solana text a wallet signs for `challenge`: its fields untouched, the statement, Version 1 and the
 * chain, as the Wallet Standard's solana:signIn writes it.
 */
export declare function siwsMessage(challenge: SiwsChallenge, address: string, chainId: string, statement?: string): string;
/** The statement a key's message carries: the server's key statement, or the sign-in statement when it names none (a server from before it). */
export declare function keyStatementOf(methods: Pick<AuthMethodsResponse, 'solana'>): string;
/** The site a server-composed proof names: its `<domain> wants you to …:` first line or its `Domain:` field, and its `URI:` line. */
export declare function namedSiteOf(text: string): {
    domain: string | null;
    uri: string | null;
};
/**
 * A site's comparison key: its host case-folded, a trailing dot and a leading `www.` dropped, and its port kept only
 * when it is no scheme's default (80, 443). Two proofs name the same site when their keys are equal, so `www.make.fun`,
 * `make.fun.`, `https://make.fun`, `http://make.fun` and `make.fun:443` are one site (a site's http origin redirects to
 * its https one, and www. is its twin), while `make.fun:8443`, `dev.make.fun` and `make.fun.other` are others.
 */
export declare function siteKey(host: string, port?: string): string;
/**
 * The site `raw` names — an origin (`https://make.fun`), a host with its port (`make.fun`, `make.fun:8443`, `make.fun.`,
 * an IPv6 literal as `[::1]:5180`) or a page (`https://make.fun/connect`) — as its comparison key (siteKey); null when it
 * is no http(s) site at all (an empty string, a look-alike's userinfo, a `javascript:` or `data:` URL, a bare path, a
 * malformed IPv6 literal).
 */
export declare function siteKeyOf(raw: string): string | null;
/**
 * Why a proof naming the site `named` is for another site than `site` (the site this client signs for), or null when it
 * is that site's: its domain, and its URI's page, are held to `site` as sites (siteKey: scheme, a default port, a
 * trailing dot and a `www.` twin are not a difference; any other host or port is). A field left out checks nothing; the
 * caller refuses a proof that names no site at all. `said` names `site` in the refusal: the origin this client talks to,
 * or the variable that named it.
 */
export declare function siteIssue(named: {
    domain?: string | null;
    uri?: string | null;
}, site: string, said?: string): string | null;
/**
 * Why a Sign in with Solana challenge is for another site than `site`, or null when it is that site's: siwsSiteIssue
 * reads the challenge's own domain and URI (siteIssue), and refuses one that names no site at all (it could be replayed
 * anywhere, and every server this client talks to names both).
 */
export declare function siwsSiteIssue(challenge: Partial<Pick<SiwsChallenge, 'domain' | 'uri'>>, site: string, said?: string): string | null;
/** The site a proof names as the address to sign for: its URI's origin when it names one (an http(s) one), else its domain under https. */
export declare function namedOriginOf(named: {
    domain?: string | null;
    uri?: string | null;
}): string | null;
/**
 * Mint an API key for `signer`'s wallet (see the header): `{key, expires_at, user}`. Throws MakefunError for a server
 * that offers no Sign in with Solana or refuses the proof, and TypeError for a name, ref or ga out of bounds.
 */
export declare function mintWithWallet(signer: Pick<Signer, 'address' | 'signMessage'>, options?: MintOptions): Promise<MintedApiKey>;
//# sourceMappingURL=keys.d.ts.map