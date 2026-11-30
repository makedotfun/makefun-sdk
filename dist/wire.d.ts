/** The programs the checks name. */
export declare const SYSTEM_PROGRAM = "11111111111111111111111111111111";
export declare const COMPUTE_BUDGET_PROGRAM = "ComputeBudget111111111111111111111111111111";
export declare const TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
export declare const ASSOCIATED_TOKEN_PROGRAM = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
/** The compute budget program's SetComputeUnitLimit (its tag, then a u32) and SetComputeUnitPrice (its tag, then a u64). */
export declare const SET_COMPUTE_UNIT_LIMIT = 2;
export declare const SET_COMPUTE_UNIT_PRICE = 3;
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
export declare function byteReader(bytes: Uint8Array): {
    u8(): number;
    take(n: number): Uint8Array;
    shortVec(): number;
    u16(): number;
    u32(): number;
    u64(): bigint;
    i64(): bigint;
    at(): number;
    done(): boolean;
};
/** `bytes` as a legacy or v0 transaction (the signatures, then the message), or null when they are not exactly one. */
export declare function decodeWire(bytes: Uint8Array): WireTransaction | null;
/**
 * Whether 32 bytes are a compressed Ed25519 point (@solana/kit's compressedPointBytesAreOnCurve, RFC 8032 5.1.3): y
 * the little-endian bytes with the sign bit cleared, and x² = (y² - 1) / (d·y² + 1) a square mod p (u/v is one exactly
 * when u·v is, v never 0), x = 0 taking no sign bit.
 */
export declare function isOnCurve(bytes: Uint8Array): boolean;
/**
 * The program derived address of `seeds` under `program` (findProgramAddressSync): the first bump from 255 down whose
 * sha256(seeds, bump, program, 'ProgramDerivedAddress') is off the curve. Null when `program` is not an address, a seed
 * is over 32 bytes or there are more than 15 of them.
 */
export declare function findProgramAddress(seeds: readonly Uint8Array[], program: string): Promise<string | null>;
/** `owner`'s associated token account of `mint` under the Token program (findAssociatedTokenPda), or null when either is not an address. */
export declare function associatedTokenAccount(owner: string, mint: string): Promise<string | null>;
/** Whether `signature` (64 bytes) is `address`'s Ed25519 signature of `message`, on WebCrypto; false for anything that is not one. */
export declare function verifyEd25519(address: string, signature: Uint8Array, message: Uint8Array): Promise<boolean>;
/** Bytes as lowercase hex. */
export declare const toHex: (bytes: Uint8Array) => string;
//# sourceMappingURL=wire.d.ts.map