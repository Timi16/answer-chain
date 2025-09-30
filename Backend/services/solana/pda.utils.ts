import { PublicKey } from "@solana/web3.js";
import { ANCHOR_PROGRAM_ID } from "../../src/config/index.js";

/**
 * Canonical seed constants. Keep these stable — Anchor program should use same seeds.
 */
export const PLATFORM_SEED = "answer_chain_platform";
export const USER_SEED = "user";
export const POST_SEED = "post";
export const BOUNTY_SEED = "bounty";
export const VAULT_SEED = "vault";

/**
 * Derive a PDA for the platform config using programId from environment or passed programId.
 */
export async function platformConfigPda(programId?: PublicKey): Promise<[PublicKey, number]> {
  const prog = programId ?? (ANCHOR_PROGRAM_ID ? new PublicKey(ANCHOR_PROGRAM_ID) : undefined);
  if (!prog) throw new Error("programId is not provided. Set ANCHOR_PROGRAM_ID in .env or pass programId");
  return await PublicKey.findProgramAddress([Buffer.from(PLATFORM_SEED)], prog);
}

export async function userProfilePda(userPubkey: PublicKey, programId?: PublicKey): Promise<[PublicKey, number]> {
  const prog = programId ?? (ANCHOR_PROGRAM_ID ? new PublicKey(ANCHOR_PROGRAM_ID) : undefined);
  if (!prog) throw new Error("programId is not provided. Set ANCHOR_PROGRAM_ID in .env or pass programId");
  return await PublicKey.findProgramAddress([Buffer.from(USER_SEED), userPubkey.toBuffer()], prog);
}

export async function postPda(postId: string, programId?: PublicKey): Promise<[PublicKey, number]> {
  const prog = programId ?? (ANCHOR_PROGRAM_ID ? new PublicKey(ANCHOR_PROGRAM_ID) : undefined);
  if (!prog) throw new Error("programId is not provided. Set ANCHOR_PROGRAM_ID in .env or pass programId");
  return await PublicKey.findProgramAddress([Buffer.from(POST_SEED), Buffer.from(postId)], prog);
}

export async function bountyPda(bountyId: string, programId?: PublicKey): Promise<[PublicKey, number]> {
  const prog = programId ?? (ANCHOR_PROGRAM_ID ? new PublicKey(ANCHOR_PROGRAM_ID) : undefined);
  if (!prog) throw new Error("programId is not provided. Set ANCHOR_PROGRAM_ID in .env or pass programId");
  return await PublicKey.findProgramAddress([Buffer.from(BOUNTY_SEED), Buffer.from(bountyId)], prog);
}

export async function vaultPda(programId?: PublicKey): Promise<[PublicKey, number]> {
  const prog = programId ?? (ANCHOR_PROGRAM_ID ? new PublicKey(ANCHOR_PROGRAM_ID) : undefined);
  if (!prog) throw new Error("programId is not provided. Set ANCHOR_PROGRAM_ID in .env or pass programId");
  return await PublicKey.findProgramAddress([Buffer.from(VAULT_SEED)], prog);
}
