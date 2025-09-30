import type { Request, Response } from "express";
import { UserModel } from "../models/user.model.js";
import { TransactionModel } from "../models/transaction.model.js";
import { getConnection } from "../services/solana/connection.js";
import { getOrCreateATA } from "../services/solana/ata.service.js";
import { mintTo, getMintInfo } from "../services/solana/token.service.js";
import { MintAuthorityKeypair } from "../src/boot/keypairs.js";
import { TOKEN_MINT_PUBKEY } from "../src/config/index.js";
import { PublicKey } from "@solana/web3.js";

/**
 * POST /api/claim-airdrop
 * body: { wallet: "<pubkey>" }
 */
export async function claimAirdrop(req: Request, res: Response) {
  try {
    const { wallet } = req.body;
    if (!wallet) return res.status(400).json({ error: "Missing wallet" });
    let user = await UserModel.findOne({ wallet }).exec();
    if (user && user.hasClaimedAirdrop) {
      return res.status(400).json({ error: "Airdrop already claimed for this wallet" });
    }

    // create user record if not exists (optimistic)
    if (!user) {
      user = new UserModel({ wallet, hasClaimedAirdrop: false });
      await user.save();
    }

    const connection = getConnection();

    // Derive or create the user's ATA (backend will pay)
    const ownerPubkey = new PublicKey(wallet);
    const ataResult = await getOrCreateATA(connection, MintAuthorityKeypair, TOKEN_MINT_PUBKEY, ownerPubkey);

    // Double-check if user already has token balance (prevent double-mint even if DB missing)
    const balance = await (async () => {
      try {
        // use token.service.getTokenAccountBalance if you exported it; quick way: ataResult.amount
        // ataResult from getOrCreate returns object with amount
        // But to be safe, fetch account via token service
        const mintInfo = await getMintInfo(connection, TOKEN_MINT_PUBKEY);
        // we'll just use ataResult.amount if available:
        // ataResult.amount is string or number via spl-token helper (it contains amount)
        // For simplicity, check using ataResult.amount if present:
        // The getOrCreateAssociatedTokenAccount returns TokenAccount object with amount property (string)
        // @ts-ignore
        if (ataResult && ataResult.amount != null) {
          // amount may be string or bigint-like; normalize
          // @ts-ignore
          const amt = BigInt(ataResult.amount?.toString?.() ?? ataResult.amount ?? 0);
          return amt;
        }
      } catch (e) {
        // ignore, we'll continue and proceed to mint
      }
      return BigInt(0);
    })();

    if (balance > BigInt(0)) {
      // user already holds tokens -> mark claimed and bail out
      user.hasClaimedAirdrop = true;
      await user.save();
      return res.status(400).json({ error: "Wallet already holds tokens; airdrop not issued" });
    }

    // Mint 100 tokens (account for decimals: assume decimals = 0 for your mint)
    const amountToMint = 100; // change if decimals > 0 (use smallest unit)
    const destAta = ataResult.address; // object.address
    // Call mintTo
    const txsig = await mintTo(getConnection(), MintAuthorityKeypair, TOKEN_MINT_PUBKEY, destAta, MintAuthorityKeypair, amountToMint);

    // record tx
    await TransactionModel.create({
      type: "airdrop",
      to: wallet,
      amount: amountToMint,
      mint: TOKEN_MINT_PUBKEY.toBase58(),
      txsig,
      meta: { ata: destAta.toBase58() },
    });

    // update user
    user.hasClaimedAirdrop = true;
    await user.save();

    return res.json({ success: true, txsig });
  } catch (err: any) {
    console.error("claimAirdrop error:", err);
    return res.status(500).json({ error: err?.message ?? String(err) });
  }
}
