import dotenv from "dotenv";
dotenv.config();

import { startResearcher } from "./agents/researcher";
import { startWriter } from "./agents/writer";
import { startPublisher } from "./agents/publisher";
import { startDashboardServer } from "./dashboard/server";

async function main() {
  console.log("╔══════════════════════════════════════════╗");
  console.log("║     AgentEconomy — Live Micro-Economy    ║");
  console.log("║     OWS Wallets + x402 Micropayments     ║");
  console.log("╚══════════════════════════════════════════╝");
  console.log("");

  // Start dashboard first (no facilitator dependency)
  startDashboardServer();

  // Start agents in order (base producer first), each syncs with facilitator
  console.log("\n⏳ Syncing agents with x402 facilitator...\n");
  await startResearcher();
  await startWriter();
  await startPublisher();

  console.log("\n🌐 All agents running.");
  console.log("   API server:  http://localhost:4000 (WebSocket + REST)");
  console.log("   Dashboard:   cd dashboard-ui && npm run dev");
  console.log("   Trigger:     POST http://localhost:4000/api/trigger");
}

main().catch((err) => {
  console.error("❌ Fatal:", err.message);
  process.exit(1);
});
