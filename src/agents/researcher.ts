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
    .register("eip155:*", new ExactEvmScheme())
    .onBeforeVerify(async (ctx: any) => {
      console.log(`[RESEARCHER] x402 onBeforeVerify: payment received`);
    })
    .onAfterSettle(async (ctx: any) => {
      const r = ctx.result;
      console.log(`[RESEARCHER] x402 onAfterSettle: success=${r?.success}, tx=${r?.transaction?.substring(0, 20)}, error=${r?.errorReason || r?.errorMessage || 'none'}`);
    });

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
      } as any,
      resourceServer,
      undefined,
      undefined,
      false // don't sync facilitator on start — lazy init on first request
    )
  );

  // Shared research handler — used by both x402 and internal endpoints
  async function handleResearch(topic: string, source: string) {
    requestsServed++;
    totalRevenue += service.priceNum;

    console.log(`[RESEARCHER] 📡 Research request: "${topic}" (via ${source})`);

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

    economyBus.emit("economy", {
      type: "transaction",
      timestamp: new Date().toISOString(),
      data: {
        from: source,
        to: "researcher",
        amount: service.priceNum,
        service: "research",
        status: "completed",
      },
    });

    economyBus.emit("economy", {
      type: "agent_status",
      timestamp: new Date().toISOString(),
      data: {
        agent: "researcher",
        balance: totalRevenue,
        totalRevenue,
        totalCosts: 0,
        profit: totalRevenue,
        requestsServed,
      },
    });

    console.log(`[RESEARCHER] ✅ Research complete. Revenue: $${totalRevenue.toFixed(4)}`);
    return researchResult;
  }

  // x402-protected endpoint (for external customers)
  app.post(service.endpoint, async (req, res) => {
    const result = await handleResearch(req.body.topic, "external");
    res.json(result);
  });

  // Internal endpoint (for agent-to-agent coordination — no x402)
  app.post("/internal/research", async (req, res) => {
    const result = await handleResearch(req.body.topic, req.body.from || "agent");
    res.json(result);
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
