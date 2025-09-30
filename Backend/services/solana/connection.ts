import { Connection } from "@solana/web3.js";
import { RPC_URL } from "../../src/config/index.js";

let _connection: Connection | null = null;

/**
 * Returns a singleton Solana Connection configured from config.
 */
export function getConnection(): Connection {
  if (_connection) return _connection;
  _connection = new Connection(RPC_URL, {
    commitment: "confirmed",
    confirmTransactionInitialTimeout: 60_000,
  });
  return _connection;
}

/**
 * Simple health check of JSON-RPC. Returns true if RPC reachable.
 */
export async function checkRpcHealth(): Promise<boolean> {
  try {
    const conn = getConnection();
    // get the recent blockhash — cheap liveness check
    await conn.getLatestBlockhash("confirmed");
    return true;
  } catch (err) {
    console.error("RPC health check failed:", err);
    return false;
  }
}
