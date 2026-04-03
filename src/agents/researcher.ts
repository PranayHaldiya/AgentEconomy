import express from "express";
import cors from "cors";
import { paymentMiddleware, x402ResourceServer } from "@x402/express";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import { HTTPFacilitatorClient } from "@x402/core/server";
import { getAgentConfig, getFacilitatorUrl, getNetwork } from "../shared/config";
import { economyBus } from "../shared/event-bus";
import { AGENT_SERVICES } from "../shared/types";
import { initializeResourceServer } from "../shared/x402-init";

const config = getAgentConfig("researcher");
const service = AGENT_SERVICES.researcher;

let requestsServed = 0;
let totalRevenue = 0;

export async function startResearcher() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const facilitatorClient = new HTTPFacilitatorClient({
    url: getFacilitatorUrl(),
  });

  const resourceServer = new x402ResourceServer(facilitatorClient)
    .register("eip155:*", new ExactEvmScheme());

  // x402-protected endpoint
  app.use(
    paymentMiddleware(
      {
        [`POST ${service.endpoint}`]: {
          accepts: [
            {
              scheme: "exact",
              price: service.price,
              network: getNetwork(),
              payTo: config.evmAddress,
            },
          ],
          description: service.description,
          mimeType: "application/json",
        },
      },
      resourceServer,
      undefined,
      undefined,
      false // don't sync facilitator on start — lazy init on first request
    )
  );

  // The actual research service
  app.post(service.endpoint, async (req, res) => {
    const { topic } = req.body;
    requestsServed++;
    totalRevenue += service.priceNum;

    console.log(`[RESEARCHER] 📡 Research request: "${topic}"`);

    // Simulate research (in production, this would call Firecrawl/web APIs)
    const researchResult = {
      topic,
      findings: [
        `Key insight about ${topic}: Market trends indicate growing adoption.`,
        `Data point: ${topic} has seen 45% growth in the past quarter.`,
        `Expert analysis: ${topic} is positioned for significant expansion.`,
      ],
      sources: [
        `https://research.example.com/${topic.replace(/\s+/g, "-")}`,
        `https://data.example.com/trends/${topic.replace(/\s+/g, "-")}`,
      ],
      timestamp: new Date().toISOString(),
      agent: "researcher",
    };

    // Emit transaction event for dashboard
    economyBus.emit("economy", {
      type: "transaction",
      timestamp: new Date().toISOString(),
      data: {
        from: "external",
        to: "researcher",
        amount: service.priceNum,
        service: "research",
        status: "completed",
      },
    });

    // Emit agent status
    economyBus.emit("economy", {
      type: "agent_status",
      timestamp: new Date().toISOString(),
      data: {
        agent: "researcher",
        balance: totalRevenue, // simplified - actual would check on-chain
        totalRevenue,
        totalCosts: 0,
        profit: totalRevenue,
        requestsServed,
      },
    });

    console.log(`[RESEARCHER] ✅ Research complete. Revenue: $${totalRevenue.toFixed(4)}`);
    res.json(researchResult);
  });

  // Health/status endpoint (free)
  app.get("/status", (_req, res) => {
    res.json({
      agent: "researcher",
      status: "active",
      port: config.port,
      requestsServed,
      totalRevenue,
      totalCosts: 0,
      profit: totalRevenue,
      evmAddress: config.evmAddress,
      service: service.endpoint,
      price: service.price,
    });
  });

  await initializeResourceServer(resourceServer, "RESEARCHER");

  app.listen(config.port, () => {
    console.log(`[RESEARCHER] 🔍 Running on port ${config.port}`);
    console.log(`[RESEARCHER]    Service: POST ${service.endpoint} @ ${service.price}`);
    console.log(`[RESEARCHER]    Wallet: ${config.evmAddress}`);
  });

  return app;
}

// Allow standalone run
if (require.main === module) {
  startResearcher();
}
