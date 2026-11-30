// An API key from a wallet, with Sign in with Solana: no account to make first, no browser. The wallet's first key
// makes its account (its handle is the wallet's); a later one is another key of the same account.
//
//   1. GET  /api/auth/methods                  the chain the message names, and the statement a key takes
//   2. POST /api/auth/siws/nonce               {walletAddress} → the challenge: domain, URI, nonce, issued and expiry
//   3. the wallet signs the SIWS text of the challenge (the Wallet Standard's solana:signIn layout), its statement the
//      server's key statement (methods.solana.key_statement), so a sign-in relayed from another page never mints a key
//   4. POST /api/auth/solana/key               {walletAddress, message, signature (base58), name?, ref?, ga?}
//                                              → {key, expires_at, user}: the key, shown this once, good for 30 days
//
// Browser-safe: nothing is stored. On Node, mintAndStoreKey (./node.ts) stores the key where the makefun command line
// finds it.
//
// Every challenge is held to the site this client talks to before anything signs it (siwsSiteIssue, siteIssue): the
// challenge names the site it is for (its domain and URI), which is what lets a server answer a challenge another site
// issued. A client that signed one without reading those fields would turn its wallet into a signing oracle for that
// site — a proxy that relays the site's own POST /api/auth/siws/nonce answer gets a signature the site's verify route
// takes. One for another site is refused before the signature is made, as the site's own wallet sign-in refuses one.

import type { AuthMethodsResponse, SiwsChallenge } from './api-types/core.ts';
import type { ResponseOf } from './api-types/public.ts';
import { createClient, type ClientOptions, type MakefunClient } from './client.ts';
import { MakefunError } from './errors.ts';
import { signTextBase58, type Signer } from './signer.ts';

/** The statement a server from before key_statement takes: its sign-in statement. */
export const SIGN_IN_STATEMENT = 'Sign in to make.fun. No transaction, no fee.';
/** The longest key name the server takes. */
export const KEY_NAME_MAX = 32;
/** The longest referral code the key route reads. */
export const REF_MAX = 64;
/** The longest GA handoff the key route reads. */
export const GA_MAX = 256;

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
export function siwsMessage(challenge: SiwsChallenge, address: string, chainId: string, statement: string = SIGN_IN_STATEMENT): string {
  const fields = [`URI: ${challenge.uri}`, 'Version: 1', `Chain ID: ${chainId}`, `Nonce: ${challenge.nonce}`, `Issued At: ${challenge.issuedAt}`, `Expiration Time: ${challenge.expirationTime}`];
  return `${challenge.domain} wants you to sign in with your Solana account:\n${address}\n\n${statement}\n\n${fields.join('\n')}`;
}

/** The statement a key's message carries: the server's key statement, or the sign-in statement when it names none (a server from before it). */
export function keyStatementOf(methods: Pick<AuthMethodsResponse, 'solana'>): string {
  const named = methods.solana.key_statement;
  return typeof named === 'string' && named !== '' ? named : SIGN_IN_STATEMENT;
}

/** The site a server-composed proof names: its `<domain> wants you to …:` first line or its `Domain:` field, and its `URI:` line. */
export function namedSiteOf(text: string): { domain: string | null; uri: string | null } {
  const lines = text.replaceAll('\r\n', '\n').split('\n');
  const header = /^(.+) wants you to .+:$/.exec(lines[0]?.trim() ?? '');
  const field = lines.find((line) => line.startsWith('Domain: '));
  const uri = lines.find((line) => line.startsWith('URI: '));
  const domain = header?.[1]?.trim() ?? (field === undefined ? null : field.slice('Domain: '.length).trim());
  return { domain: domain === undefined ? null : domain, uri: uri === undefined ? null : uri.slice('URI: '.length).trim() };
}

/**
 * A site's comparison key: its host case-folded, a trailing dot and a leading `www.` dropped, and its port kept only
 * when it is no scheme's default (80, 443). Two proofs name the same site when their keys are equal, so `www.make.fun`,
 * `make.fun.`, `https://make.fun`, `http://make.fun` and `make.fun:443` are one site (a site's http origin redirects to
 * its https one, and www. is its twin), while `make.fun:8443`, `dev.make.fun` and `make.fun.other` are others.
 */
export function siteKey(host: string, port = ''): string {
  const h = host.trim().toLowerCase().replace(/\.+$/, '').replace(/^www\./, '');
  const p = port === '80' || port === '443' ? '' : port.trim();
  return `${h}${p === '' ? '' : `:${p}`}`;
}

/**
 * The site `raw` names — an origin (`https://make.fun`), a host with its port (`make.fun`, `make.fun:8443`, `make.fun.`,
 * an IPv6 literal as `[::1]:5180`) or a page (`https://make.fun/connect`) — as its comparison key (siteKey); null when it
 * is no http(s) site at all (an empty string, a look-alike's userinfo, a `javascript:` or `data:` URL, a bare path, a
 * malformed IPv6 literal).
 */
export function siteKeyOf(raw: string): string | null {
  const text = raw.trim();
  if (text === '') return null;
  const bare = /^(?:[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.?)(?::\d{1,5})?$/.exec(text);
  if (bare !== null) {
    const at = text.lastIndexOf(':');
    return at === -1 ? siteKey(text) : siteKey(text.slice(0, at), text.slice(at + 1));
  }
  // An IPv6 literal, its address in brackets (as URL's hostname gives it) with an optional port.
  const literal = /^(\[[0-9A-Fa-f:.]+\])(?::(\d{1,5}))?$/.exec(text);
  if (literal !== null) return siteKey(literal[1]!, literal[2] ?? '');
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  return siteKey(url.hostname, url.port);
}

/**
 * Why a proof naming the site `named` is for another site than `site` (the site this client signs for), or null when it
 * is that site's: its domain, and its URI's page, are held to `site` as sites (siteKey: scheme, a default port, a
 * trailing dot and a `www.` twin are not a difference; any other host or port is). A field left out checks nothing; the
 * caller refuses a proof that names no site at all. `said` names `site` in the refusal: the origin this client talks to,
 * or the variable that named it.
 */
export function siteIssue(named: { domain?: string | null; uri?: string | null }, site: string, said = 'the site this client talks to'): string | null {
  const want = siteKeyOf(site);
  if (want === null) return `so it cannot be held to ${JSON.stringify(site)}, which is not a site`;
  const domain = (named.domain ?? '').trim();
  if (domain !== '') {
    const got = siteKeyOf(domain);
    if (got === null) return `names ${JSON.stringify(domain)}, which is not a site`;
    if (got !== want) return `names ${domain}, not ${site} (${said})`;
  }
  const uri = (named.uri ?? '').trim();
  if (uri !== '') {
    let page: URL;
    try {
      page = new URL(uri);
    } catch {
      return `names the page ${JSON.stringify(uri)}, which is not a URL`;
    }
    if (page.protocol !== 'http:' && page.protocol !== 'https:') return `names the page ${JSON.stringify(uri)}, which is not a web page`;
    if (siteKey(page.hostname, page.port) !== want) return `names ${page.protocol}//${page.host}, not ${site} (${said})`;
  }
  return null;
}

/**
 * Why a Sign in with Solana challenge is for another site than `site`, or null when it is that site's: siwsSiteIssue
 * reads the challenge's own domain and URI (siteIssue), and refuses one that names no site at all (it could be replayed
 * anywhere, and every server this client talks to names both).
 */
export function siwsSiteIssue(challenge: Partial<Pick<SiwsChallenge, 'domain' | 'uri'>>, site: string, said?: string): string | null {
  // Trimmed first: a challenge whose domain and URI are only whitespace names no site, and is refused as one.
  if ((challenge.domain ?? '').trim() === '' && (challenge.uri ?? '').trim() === '') return 'names no site';
  return siteIssue(challenge, site, said);
}

/** The site a proof names as the address to sign for: its URI's origin when it names one (an http(s) one), else its domain under https. */
export function namedOriginOf(named: { domain?: string | null; uri?: string | null }): string | null {
  const uri = (named.uri ?? '').trim();
  if (uri !== '') {
    try {
      const page = new URL(uri);
      if (page.protocol === 'http:' || page.protocol === 'https:') return page.origin;
    } catch {
      // no page: the domain below
    }
  }
  const domain = (named.domain ?? '').trim().replace(/\.+$/, '');
  return domain === '' ? null : `https://${domain}`;
}

function bounded(what: string, value: string | undefined, max: number): string | undefined {
  if (value === undefined) return undefined;
  const v = value.trim();
  if (v === '' || v.length > max) throw new TypeError(`${what}: 1 to ${max} characters`);
  return v;
}

/**
 * Mint an API key for `signer`'s wallet (see the header): `{key, expires_at, user}`. Throws MakefunError for a server
 * that offers no Sign in with Solana or refuses the proof, and TypeError for a name, ref or ga out of bounds.
 */
export async function mintWithWallet(signer: Pick<Signer, 'address' | 'signMessage'>, options: MintOptions = {}): Promise<MintedApiKey> {
  const name = bounded('name', options.name, KEY_NAME_MAX);
  const ref = bounded('ref', options.ref, REF_MAX);
  const ga = bounded('ga', options.ga, GA_MAX);
  const client =
    options.client ??
    createClient({
      ...(options.origin === undefined ? {} : { origin: options.origin }),
      ...(options.fetch === undefined ? {} : { fetch: options.fetch }),
      ...(options.userAgent === undefined ? {} : { userAgent: options.userAgent }),
      ...(options.timeoutMs === undefined ? {} : { timeoutMs: options.timeoutMs }),
    });
  // No API key goes along: these routes take none, and an expired one would only be refused.
  const call = { apiKey: null, ...(options.signal === undefined ? {} : { signal: options.signal }) };
  const methods = await client.request('GET /api/auth/methods', call);
  if (!methods.methods.includes('solana')) {
    throw new MakefunError(`${client.origin} does not offer Sign in with Solana (it offers ${methods.methods.join(', ') || 'nothing'})`, { status: null, body: methods });
  }
  const challenge = await client.json<SiwsChallenge>('POST', '/api/auth/siws/nonce', { ...call, body: { walletAddress: signer.address } });
  const issue = siwsSiteIssue(challenge, client.origin, 'the origin this client talks to');
  if (issue !== null) throw new MakefunError(`POST /api/auth/siws/nonce answered a challenge that ${issue}: nothing was signed (create the client with the origin that challenge names: ${namedOriginOf(challenge) ?? 'the site’s own'})`, { status: null, body: challenge });
  const message = siwsMessage(challenge, signer.address, methods.solana.chain_id, keyStatementOf(methods));
  const signature = await signTextBase58(signer, message);
  const minted = await client.request('POST /api/auth/solana/key', {
    ...call,
    body: { walletAddress: signer.address, message, signature, ...(name === undefined ? {} : { name }), ...(ref === undefined ? {} : { ref }), ...(ga === undefined ? {} : { ga }) },
  });
  if (typeof minted?.key !== 'string' || !minted.key.startsWith('af_')) throw new MakefunError(`${client.origin} answered no af_ key`, { status: null, body: minted });
  return minted;
}
