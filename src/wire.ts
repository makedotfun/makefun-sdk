// The few pieces of Solana's wire format and address derivation the SDK's pre-sign checks read, by hand and on WebCrypto
// alone (no @solana/kit): a transaction's signatures and message, decoded to the last byte; a program derived address
// (and an associated token account, one of them); an Ed25519 signature verified. A check signs nothing it has not
// decoded, so these never trust a length or an index they read: every read is bounds-checked, and bytes that are not
// exactly one transaction decode to null.

import { decodeBase58, encodeBase58, isAddress } from './base58.ts';

/** The programs the checks name. */
export const SYSTEM_PROGRAM = '11111111111111111111111111111111';
export const COMPUTE_BUDGET_PROGRAM = 'ComputeBudget111111111111111111111111111111';
export const TOKEN_PROGRAM = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
export const ASSOCIATED_TOKEN_PROGRAM = 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL';

/** The compute budget program's SetComputeUnitLimit (its tag, then a u32) and SetComputeUnitPrice (its tag, then a u64). */
export const SET_COMPUTE_UNIT_LIMIT = 2;
export const SET_COMPUTE_UNIT_PRICE = 3;

/** What a program derived address's hash ends with. */
const PDA_MARKER = new TextEncoder().encode('ProgramDerivedAddress');

export interface WireInstruction {
  /** The program it calls, or undefined for an index past the message's own keys. */
  program: string | undefined;
  accounts: readonly number[];
  data: Uint8Array;
}

/** A transaction's wire bytes as far as the checks read them. */
export interface WireTransaction {
  /** Each signature slot's 64 bytes, in the order of `accounts`' first ones. */
  signatures: readonly Uint8Array[];
  /** How many of `accounts`' first keys sign (the message header's num_required_signatures). */
  signerCount: number;
  /** The header's read-only signed and read-only unsigned counts. */
  readonlySigned: number;
  readonlyUnsigned: number;
  /** The message's own keys, base58: the fee payer first. */
  accounts: readonly string[];
  instructions: readonly WireInstruction[];
  /** The address lookup tables a v0 message loads (a legacy message: 0). */
  lookups: number;
  version: 'legacy' | 0;
  /** The message's bytes: what each signature signs. */
  message: Uint8Array;
}

/** A bounds-checked reader over `bytes`: each read throws a RangeError past the end. */
export function byteReader(bytes: Uint8Array): { u8(): number; take(n: number): Uint8Array; shortVec(): number; u16(): number; u32(): number; u64(): bigint; i64(): bigint; at(): number; done(): boolean } {
  let at = 0;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const need = (n: number): number => {
    if (at + n > bytes.length) throw new RangeError('past the end');
    const from = at;
    at += n;
    return from;
  };
  return {
    u8: () => bytes[need(1)] as number,
    take: (n) => bytes.slice(need(n), at),
    shortVec() {
      // compact-u16: 7 bits a byte, low first, at most 3 bytes.
      let value = 0;
      for (let i = 0; i < 3; i++) {
        const b = bytes[need(1)] as number;
        value |= (b & 0x7f) << (7 * i);
        if ((b & 0x80) === 0) return value;
      }
      throw new RangeError('a compact-u16 longer than 3 bytes');
    },
    u16: () => view.getUint16(need(2), true),
    u32: () => view.getUint32(need(4), true),
    u64: () => view.getBigUint64(need(8), true),
    i64: () => view.getBigInt64(need(8), true),
    at: () => at,
    done: () => at === bytes.length,
  };
}

/** `bytes` as a legacy or v0 transaction (the signatures, then the message), or null when they are not exactly one. */
export function decodeWire(bytes: Uint8Array): WireTransaction | null {
  try {
    const r = byteReader(bytes);
    const signatures = Array.from({ length: r.shortVec() }, () => r.take(64));
    const messageAt = r.at();
    let version: 'legacy' | 0 = 'legacy';
    let first = r.u8();
    if ((first & 0x80) !== 0) {
      if ((first & 0x7f) !== 0) return null; // only v0 exists
      version = 0;
      first = r.u8();
    }
    const signerCount = first;
    const readonlySigned = r.u8();
    const readonlyUnsigned = r.u8();
    const accounts = Array.from({ length: r.shortVec() }, () => encodeBase58(r.take(32)));
    r.take(32); // the blockhash
    const instructions = Array.from({ length: r.shortVec() }, (): WireInstruction => {
      const program = accounts[r.u8()];
      const indices = Array.from({ length: r.shortVec() }, () => r.u8());
      return { program, accounts: indices, data: r.take(r.shortVec()) };
    });
    let lookups = 0;
    if (version === 0) {
      lookups = r.shortVec();
      for (let i = 0; i < lookups; i++) {
        r.take(32);
        r.take(r.shortVec());
        r.take(r.shortVec());
      }
    }
    if (!r.done() || signerCount !== signatures.length || signerCount === 0 || signerCount > accounts.length) return null;
    if (readonlySigned >= signerCount || readonlyUnsigned > accounts.length - signerCount) return null;
    return { signatures, signerCount, readonlySigned, readonlyUnsigned, accounts, instructions, lookups, version, message: bytes.slice(messageAt) };
  } catch {
    return null;
  }
}

// Ed25519's field (2^255 - 19) and curve constant d, for the off-curve test a program derived address passes.
const P = 2n ** 255n - 19n;
const D = 37095705934669439343138083508754565189542113879843219016388785533085940283555n;

function powMod(base: bigint, exponent: bigint): bigint {
  let result = 1n;
  let b = ((base % P) + P) % P;
  for (let e = exponent; e > 0n; e >>= 1n) {
    if ((e & 1n) === 1n) result = (result * b) % P;
    b = (b * b) % P;
  }
  return result;
}

/**
 * Whether 32 bytes are a compressed Ed25519 point (@solana/kit's compressedPointBytesAreOnCurve, RFC 8032 5.1.3): y
 * the little-endian bytes with the sign bit cleared, and x² = (y² - 1) / (d·y² + 1) a square mod p (u/v is one exactly
 * when u·v is, v never 0), x = 0 taking no sign bit.
 */
export function isOnCurve(bytes: Uint8Array): boolean {
  let y = 0n;
  for (let i = 31; i >= 0; i--) y = (y << 8n) | BigInt(i === 31 ? (bytes[i] as number) & 0x7f : (bytes[i] as number));
  const y2 = (y * y) % P;
  const u = (y2 - 1n + P) % P;
  const v = (D * y2 + 1n) % P;
  if (u === 0n) return ((bytes[31] as number) & 0x80) === 0;
  return powMod(u * v, (P - 1n) / 2n) === 1n;
}

/**
 * The program derived address of `seeds` under `program` (findProgramAddressSync): the first bump from 255 down whose
 * sha256(seeds, bump, program, 'ProgramDerivedAddress') is off the curve. Null when `program` is not an address, a seed
 * is over 32 bytes or there are more than 15 of them.
 */
export async function findProgramAddress(seeds: readonly Uint8Array[], program: string): Promise<string | null> {
  if (!isAddress(program) || seeds.length > 15 || seeds.some((s) => s.length > 32)) return null;
  const programBytes = decodeBase58(program);
  const seedLength = seeds.reduce((n, s) => n + s.length, 0);
  const preimage = new Uint8Array(seedLength + 1 + 32 + PDA_MARKER.length);
  let at = 0;
  for (const s of seeds) {
    preimage.set(s, at);
    at += s.length;
  }
  preimage.set(programBytes, seedLength + 1);
  preimage.set(PDA_MARKER, seedLength + 1 + 32);
  for (let bump = 255; bump >= 0; bump--) {
    preimage[seedLength] = bump;
    const hash = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', preimage));
    if (!isOnCurve(hash)) return encodeBase58(hash);
  }
  return null;
}

/** `owner`'s associated token account of `mint` under the Token program (findAssociatedTokenPda), or null when either is not an address. */
export async function associatedTokenAccount(owner: string, mint: string): Promise<string | null> {
  if (!isAddress(owner) || !isAddress(mint)) return null;
  return findProgramAddress([decodeBase58(owner), decodeBase58(TOKEN_PROGRAM), decodeBase58(mint)], ASSOCIATED_TOKEN_PROGRAM);
}

/** Whether `signature` (64 bytes) is `address`'s Ed25519 signature of `message`, on WebCrypto; false for anything that is not one. */
export async function verifyEd25519(address: string, signature: Uint8Array, message: Uint8Array): Promise<boolean> {
  if (!isAddress(address) || signature.length !== 64) return false;
  const subtle = globalThis.crypto?.subtle;
  if (subtle === undefined) return false;
  try {
    const key = await subtle.importKey('raw', decodeBase58(address), { name: 'Ed25519' }, false, ['verify']);
    return await subtle.verify('Ed25519', key, Uint8Array.from(signature), Uint8Array.from(message));
  } catch {
    return false;
  }
}

/** Bytes as lowercase hex. */
export const toHex = (bytes: Uint8Array): string => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
