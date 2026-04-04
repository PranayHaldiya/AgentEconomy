/**
 * Trigger the AgentEconomy supply chain with real x402 payments.
 *
 * Architecture:
 *   - Customer makes x402 payments to agents (real on-chain USDC via EIP-3009)
 *   - Agents coordinate internally (no x402) to avoid facilitator nonce conflicts
 *
 * Demo flow:
 *   1. Customer → Publisher ($0.10) — Publisher auto-calls Writer → Researcher internally
 *   2. Customer → Researcher ($0.02) — Direct standalone payment
 *   3. Customer → Writer ($0.05) — Writer auto-calls Researcher internally
 */
import { x402Client } from "@x402/core/client";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { mnemonicToAccount } from "viem/accounts";
import { paidFetch } from "../shared/paid-fetch";
import dotenv from "dotenv";

dotenv.config();

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

async function main() {
// Use a dedicated CUSTOMER wallet — separate from any agent
const customerMnemonic = process.env.CUSTOMER_MNEMONIC!;
if (!customerMnemonic) {
  console.error("❌ CUSTOMER_MNEMONIC not found. Run 'npm run setup' first.");
  process.exit(1);
}
const customerAccount = mnemonicToAccount(customerMnemonic);

console.log(`\n🏦 Customer wallet: ${customerAccount.address}`);
console.log(`   Network: Base Sepolia (eip155:84532)\n`);

// Set up x402 payment client
const paymentClient = new x402Client();
paymentClient.register("eip155:*", new ExactEvmScheme(customerAccount));

const topic = process.argv[2] || "autonomous AI agent economies";

console.log(`🚀 Triggering economy with topic: "${topic}"\n`);
console.log("═".repeat(60));

// === PRIMARY DEMO: Full Supply Chain Cascade ===
console.log("\n🎯 FULL CASCADE: Customer → Publisher → Writer → Researcher");
console.log("   Customer pays Publisher $0.10 via x402 (on-chain USDC)");
console.log("   Publisher auto-coordinates Writer & Researcher internally\n");

try {
  const pubRes = await paidFetch(
    "http://localhost:4003/api/publish",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, channel: "blog" }),
    },
    paymentClient
  );

  if (pubRes.ok) {
    const published = await pubRes.json() as any;
    console.log(`   ✅ Published: "${published?.title}"`);
    console.log(`   🔗 URL: ${published?.url}`);
    console.log(`   💰 Supply chain: $${published?.supplyChain?.totalCost?.toFixed(2)}`);
    console.log(`   📊 Content: ${published?.content?.substring(0, 100)}...`);
  } else {
    console.log(`   ⚠️ Status ${pubRes.status}: ${pubRes.statusText}`);
  }
} catch (err: any) {
  console.log(`   ❌ Failed: ${err.message}`);
}

console.log("\n" + "─".repeat(60));

// Wait for on-chain settlement to confirm before next payment
console.log("\n⏳ Waiting for on-chain settlement (5s)...");
await wait(5000);

// === SECOND DEMO: Direct Agent Payments ===
console.log("\n📡 DIRECT: Customer → Researcher ($0.02)");
try {
  const researchRes = await paidFetch(
    "http://localhost:4001/api/research",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic }),
    },
    paymentClient
  );
  if (researchRes.ok) {
    const research = await researchRes.json() as any;
    console.log(`   ✅ Findings: ${research.findings?.length || 0} insights`);
  } else {
    console.log(`   ⚠️ Status ${researchRes.status}`);
  }
} catch (err: any) {
  console.log(`   ❌ Failed: ${err.message}`);
}

await wait(5000);

console.log("\n✍️  DIRECT: Customer → Writer ($0.05)");
console.log("   (Writer auto-pays Researcher $0.02 from its own wallet)");
try {
  const writeRes = await paidFetch(
    "http://localhost:4002/api/write",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, style: "blog" }),
    },
    paymentClient
  );
  if (writeRes.ok) {
    const article = await writeRes.json() as any;
    console.log(`   ✅ Title: "${article?.title}"`);
    console.log(`   📊 Words: ${article?.wordCount}`);
  } else {
    console.log(`   ⚠️ Status ${writeRes.status}`);
  }
} catch (err: any) {
  console.log(`   ❌ Failed: ${err.message}`);
}

console.log("\n" + "═".repeat(60));

// Final: Check economy status
console.log("\n📊 Economy Status After Transactions:\n");
for (const [name, port] of [["Researcher", 4001], ["Writer", 4002], ["Publisher", 4003]] as const) {
  try {
    const res = await fetch(`http://localhost:${port}/status`);
    const d: any = await res.json();
    console.log(
      `   ${name.padEnd(12)} | Revenue: $${d.totalRevenue?.toFixed(4)} | Costs: $${(d.totalCosts || 0).toFixed(4)} | Profit: $${(d.profit || d.totalRevenue || 0).toFixed(4)} | Served: ${d.requestsServed}`
    );
  } catch {
    console.log(`   ${name.padEnd(12)} | OFFLINE`);
  }
}

// Check dashboard summary
try {
  const summaryRes = await fetch("http://localhost:4000/api/summary");
  const summary: any = await summaryRes.json();
  console.log(`\n   Economy Volume: $${summary.economy?.totalVolume?.toFixed(4) || 0}`);
  console.log(`   Transactions: ${summary.economy?.totalTransactions || 0}`);
} catch {}

console.log("\n✨ Done!\n");
}

main().catch((err) => {
  console.error("❌ Fatal:", err.message);
  process.exit(1);
});
