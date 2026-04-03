/**
 * Trigger the AgentEconomy supply chain with real x402 payments.
 *
 * This simulates an external "customer" paying the Publisher,
 * which cascades payments: Customer -> Publisher -> Writer -> Researcher
 */
import { x402Client } from "@x402/core/client";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { wrapFetchWithPayment } from "@x402/fetch";
import { mnemonicToAccount } from "viem/accounts";
import dotenv from "dotenv";

dotenv.config();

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
const paidFetch = wrapFetchWithPayment(fetch, paymentClient);

const topic = process.argv[2] || "autonomous AI agent economies";

console.log(`🚀 Triggering economy with topic: "${topic}"\n`);
console.log("═".repeat(60));

// Step 1: Pay Researcher directly
console.log("\n📡 Step 1: Paying RESEARCHER for research ($0.02)...");
try {
  const researchRes = await paidFetch("http://localhost:4001/api/research", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic }),
  });
  const research = await researchRes.json();
  console.log(`   ✅ Status: ${researchRes.status}`);
  console.log(`   📄 Findings: ${(research as any).findings?.length || 0} insights`);
} catch (err: any) {
  console.log(`   ❌ Failed: ${err.message}`);
}

console.log("\n" + "─".repeat(60));

// Step 2: Pay Writer (who pays Researcher internally)
console.log("\n✍️  Step 2: Paying WRITER for article ($0.05)...");
console.log("   (Writer will auto-pay Researcher $0.02 from its wallet)");
try {
  const writeRes = await paidFetch("http://localhost:4002/api/write", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic, style: "blog" }),
  });
  console.log(`   ✅ Status: ${writeRes.status}`);
  if (writeRes.ok) {
    const article = await writeRes.json() as any;
    console.log(`   📝 Title: ${article?.title}`);
    console.log(`   📊 Words: ${article?.wordCount}`);
  } else {
    console.log(`   ⚠️ Non-OK response: ${writeRes.statusText}`);
  }
} catch (err: any) {
  console.log(`   ❌ Failed: ${err.message}`);
}

console.log("\n" + "─".repeat(60));

// Step 3: Pay Publisher (who pays Writer, who pays Researcher)
console.log("\n🎯 Step 3: Paying PUBLISHER ($0.10)...");
console.log("   (Full cascade: Publisher -> Writer $0.05 -> Researcher $0.02)");
try {
  const pubRes = await paidFetch("http://localhost:4003/api/publish", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic, channel: "blog" }),
  });
  console.log(`   ✅ Status: ${pubRes.status}`);
  if (pubRes.ok) {
    const published = await pubRes.json() as any;
    console.log(`   📰 Published: ${published?.title}`);
    console.log(`   🔗 URL: ${published?.url}`);
    if (published?.supplyChain) {
      console.log(`   💰 Supply chain cost: $${published.supplyChain.totalCost}`);
    }
  } else {
    console.log(`   ⚠️ Non-OK response: ${pubRes.statusText}`);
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
