import { Keypair } from "@solana/web3.js";
import path from "path";
import { loadKeypairFromFile, MINT_AUTH_KEYPAIR_PATH, VAULT_OWNER_KEYPAIR_PATH } from "../config/index.js";

/**
 * Load keypair JSON files (array format produced by solana-keygen) and produce Keypair objects.
 * Throws if files missing.
 */

function toKeypairFromFile(p: string): Keypair {
  const u8 = loadKeypairFromFile(p); // returns Uint8Array-like
  return Keypair.fromSecretKey(Uint8Array.from(u8));
}

export const MintAuthorityKeypair = toKeypairFromFile(path.resolve(MINT_AUTH_KEYPAIR_PATH));
export const VaultOwnerKeypair = toKeypairFromFile(path.resolve(VAULT_OWNER_KEYPAIR_PATH));
