import mongoose from "mongoose";
import { createApp } from "./server.js";
import { PORT, MONGO_URL } from ".//config/index.js";
import { MintAuthorityKeypair, VaultOwnerKeypair } from "./boot/keypairs.js";
import { getConnection, checkRpcHealth } from "../services/solana/connection.js";

async function start() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGO_URL, { dbName: undefined as any }); // uses full atlas connection string; dbName optional
    console.log("MongoDB connected.");

    // quick sanity checks
    const rpcOk = await checkRpcHealth();
    if (!rpcOk) {
      console.warn("Solana RPC health check failed — continuing but expect RPC errors.");
    } else {
      console.log("Solana RPC OK.");
    }

    console.log("Loaded keypairs:");
    console.log(" Mint authority:", MintAuthorityKeypair.publicKey.toBase58());
    console.log(" Vault owner:", VaultOwnerKeypair.publicKey.toBase58());

    const app = createApp();
    const port = PORT || 4000;
    app.listen(port, () => {
      console.log(`Server started on http://localhost:${port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();
