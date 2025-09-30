// scripts/test-claim.js
// Run with: node scripts/test-claim.js <WALLET_PUBKEY>
const fetch = require("node-fetch");

async function main() {
  const wallet = process.argv[2];
  if (!wallet) {
    console.error("Usage: node scripts/test-claim.js <WALLET_PUBKEY>");
    process.exit(1);
  }
  const res = await fetch("http://localhost:4000/api/claim-airdrop", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ wallet }),
  });
  const data = await res.json();
  console.log("Status:", res.status);
  console.log("Response:", data);
}

main().catch(console.error);
