import "dotenv/config";
import { PublicKey } from "@solana/web3.js";
import fs from "fs";
import path from "path";


function required(name: string, value?: string) {
  if (!value) throw new Error(`Missing required env var ${name}`);
  return value;
}

export const RPC_URL = required("RPC_URL", process.env.RPC_URL);
export const CLUSTER = process.env.CLUSTER || "devnet";
export const TOKEN_MINT_PUBKEY = new PublicKey(required("TOKEN_MINT_PUBKEY", process.env.TOKEN_MINT_PUBKEY));
export const VAULT_ATA = new PublicKey(required("VAULT_ATA", process.env.VAULT_ATA));
export const MINT_AUTH_KEYPAIR_PATH = process.env.MINT_AUTH_KEYPAIR_PATH || "C:\\Users\\A\\Documents\\answer-chain\\Backend\\backend\\mint-authority-keypair.json";
export const VAULT_OWNER_KEYPAIR_PATH = process.env.VAULT_OWNER_KEYPAIR_PATH || "C:\\Users\\A\\Documents\\answer-chain\\Backend\\backend\\platform-vault-keypair.json";
export const MONGO_URL = required("MONGO_URL", process.env.MONGO_URL);
// export const MONGO_DB = process.env.MONGO_DB || "answerchain";
export const PORT = parseInt(process.env.PORT || "4000", 10);

// Anchor (optional)
export const ANCHOR_PROGRAM_ID = process.env.ANCHOR_PROGRAM_ID || "";

export function loadKeypairFromFile(kpPath: string) {
  const p = path.resolve(kpPath);
  if (!fs.existsSync(p)) throw new Error(`Keypair file not found: ${p}`);
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  // file is expected to be an array of numbers (solana-keygen format)
  return Uint8Array.from(raw);
}
