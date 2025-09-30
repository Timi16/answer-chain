import {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  sendAndConfirmTransaction,
  type Signer,
} from "@solana/web3.js";
import {
  createMint,
  getMint,
  getAccount,
  mintTo as splMintTo,
  createTransferCheckedInstruction,
  getAssociatedTokenAddress,
} from "@solana/spl-token";

/**
 * Create a new mint. This is a setup-only utility.
 * - payer: pays rent for mint account creation
 * - mintAuthority: Pubkey that will be set as mint authority
 */
export async function createTokenMint(
  connection: Connection,
  payer: Keypair,
  mintAuthority: PublicKey,
  decimals = 0
): Promise<PublicKey> {
  const mint = await createMint(connection, payer, mintAuthority, null, decimals);
  return mint;
}

/**
 * Get mint info
 */
export async function getMintInfo(connection: Connection, mint: PublicKey) {
  return await getMint(connection, mint);
}

/**
 * Mint tokens to a destination ATA.
 * - connection
 * - payer: signer that will pay transaction fees (and sign if required)
 * - mint: mint public key
 * - destAta: destination token account public key
 * - authority: Keypair that is the mint authority (must sign)
 * - amount: integer amount in smallest units (respect decimals)
 *
 * Returns tx signature (string).
 */
export async function mintTo(
  connection: Connection,
  payer: Keypair,
  mint: PublicKey,
  destAta: PublicKey,
  authority: Keypair,
  amount: number | bigint
): Promise<string> {
  // splMintTo helper will construct and send the tx for us
  const sig = await splMintTo(connection, payer, mint, destAta, authority, Number(amount));
  return sig;
}

/**
 * Transfer tokens (checked) from source ATA to destination ATA.
 * - owner: Keypair that owns the source ATA and will sign
 * - decimals: token decimals (important for checked instruction)
 */
export async function transferTokens(
  connection: Connection,
  payer: Keypair, // pays tx fee
  sourceAta: PublicKey,
  destinationAta: PublicKey,
  owner: Keypair,
  mint: PublicKey,
  amount: number | bigint,
  decimals = 0
): Promise<string> {
  // Build transferChecked instruction
  const ix = createTransferCheckedInstruction(sourceAta, mint, destinationAta, owner.publicKey, BigInt(amount), decimals);
  const tx = new Transaction().add(ix);
  tx.feePayer = payer.publicKey;
  const { blockhash } = await connection.getLatestBlockhash("confirmed");
  tx.recentBlockhash = blockhash;
  // Signers: owner (owner must sign). If payer !== owner, payer must sign too if paying fees.
  const signers: Signer[] = [];
  if (payer.publicKey.equals(owner.publicKey)) {
    signers.push(owner);
  } else {
    // both must sign
    signers.push(owner);
    signers.push(payer);
  }
  const sig = await sendAndConfirmTransaction(connection, tx, signers, { commitment: "confirmed" });
  return sig;
}

/**
 * Get token account balance for a token account (ATA). Returns number of smallest units.
 */
export async function getTokenAccountBalance(connection: Connection, tokenAccount: PublicKey): Promise<bigint> {
  const info = await getAccount(connection, tokenAccount);
  return BigInt(info.amount.toString());
}
