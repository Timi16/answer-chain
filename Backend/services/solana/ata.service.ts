import { Connection, Keypair, PublicKey, type Signer } from "@solana/web3.js";
import { getAssociatedTokenAddress, getOrCreateAssociatedTokenAccount } from "@solana/spl-token";

/**
 * Derive the associated token account address (ATA) for a given mint and owner.
 * Does NOT create the account on-chain.
 */
export async function deriveAtaAddress(mint: PublicKey, owner: PublicKey, allowOwnerOffCurve = false): Promise<PublicKey> {
  return await getAssociatedTokenAddress(mint, owner, allowOwnerOffCurve);
}

/**
 * Get or create the associated token account for owner+mint.
 * - connection: Solana Connection
 * - payer: Keypair that will pay for ATA creation (must sign). Usually platform backend keypair.
 * - mint: token mint public key
 * - owner: wallet that will own the ATA
 *
 * Returns the ATA public key and the token account object returned by spl-token helper.
 */
export async function getOrCreateATA(
  connection: Connection,
  payer: Keypair | Signer,
  mint: PublicKey,
  owner: PublicKey
) {
  // getOrCreateAssociatedTokenAccount returns the token account object with `.address`
  const ataAccount = await getOrCreateAssociatedTokenAccount(
    connection,
    payer as Keypair, // payer/signature to create ATA
    mint,
    owner
  );
  return ataAccount; // object has address, amount, etc.
}
