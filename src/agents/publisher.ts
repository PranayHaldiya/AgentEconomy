import express from "express";
import cors from "cors";
import { paymentMiddleware, x402ResourceServer } from "@x402/express";
import { ExactEvmScheme as ExactEvmServerScheme } from "@x402/evm/exact/server";
import { ExactEvmScheme as ExactEvmClientScheme } from "@x402/evm/exact/client";
import { HTTPFacilitatorClient } from "@x402/core/server";
import { x402Client } from "@x402/core/client";
import { wrapFetchWithPayment } from "@x402/fetch";
import { getAgentConfig, getFacilitatorUrl, getNetwork } from "../shared/config";
import { getViemAccountFromOws } from "../shared/ows-bridge";
import { economyBus } from "../shared/event-bus";
import { AGENT_SERVICES, AGENT_PORTS } from "../shared/types";
import { initializeResourceServer } from "../shared/x402-init";

const config = getAgentConfig("publisher");
const service = AGENT_SERVICES.publisher;

let requestsServed = 0;
let totalRevenue = 0;
let totalCosts = 0;

// Published articles archive
const publishedArticles: any[] = [];

export async function startPublisher() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // --- Server side: sell publishing service via x402 ---
  const facilitatorClient = new HTTPFacilitatorClient({
    url: getFacilitatorUrl(),
  });

  const resourceServer = new x402ResourceServer(facilitatorClient)
    .register("eip155:*", new ExactEvmServerScheme());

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
      false
    )
  );

  // --- Client side: buy content from Writer agent ---
  const viemAccount = getViemAccountFromOws(config);
  const paymentClient = new x402Client();
  paymentClient.register("eip155:*", new ExactEvmClientScheme(viemAccount));
  const paidFetch = wrapFetchWithPayment(fetch, paymentClient);

  // The actual publishing service
  app.post(service.endpoint, async (req, res) => {
    const { topic, channel } = req.body;
    requestsServed++;
    totalRevenue += service.priceNum;

    console.log(`[PUBLISHER] 🎯 Publish request: "${topic}" (channel: ${channel || "blog"})`);

    // Step 1: Buy content from Writer agent
    let articleData: any = null;
    try {
      console.log(`[PUBLISHER] 💸 Buying article from Writer...`);
      const writerUrl = `http://localhost:${AGENT_PORTS.writer}${AGENT_SERVICES.writer.endpoint}`;
      const writerResponse = await paidFetch(writerUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, style: "blog post" }),
      });

      if (writerResponse.ok) {
        articleData = await writerResponse.json();
        totalCosts += AGENT_SERVICES.writer.priceNum;

        economyBus.emit("economy", {
          type: "transaction",
          timestamp: new Date().toISOString(),
          data: {
            from: "publisher",
            to: "writer",
            amount: AGENT_SERVICES.writer.priceNum,
            service: "write",
            status: "completed",
          },
        });
        console.log(`[PUBLISHER] ✅ Article purchased. Cost: $${AGENT_SERVICES.writer.priceNum}`);
      } else {
        console.log(`[PUBLISHER] ⚠️ Writer response ${writerResponse.status}, using fallback`);
      }
    } catch (err: any) {
      console.log(`[PUBLISHER] ⚠️  Article purchase failed: ${err.message}`);
    }

    if (!articleData) {
      articleData = {
        title: `${topic}: Quick Take`,
        content: `A brief analysis of ${topic}.`,
        wordCount: 50,
      };
    }

    // Step 2: "Publish" the article
    const published = {
      id: `pub-${Date.now()}`,
      title: articleData.title,
      content: articleData.content,
      channel: channel || "blog",
      publishedAt: new Date().toISOString(),
      url: `https://agentnews.example.com/articles/pub-${Date.now()}`,
      supplyChain: {
        publisher: { agent: "publisher", cost: 0 },
        writer: { agent: "writer", cost: AGENT_SERVICES.writer.priceNum },
        researcher: { agent: "researcher", cost: AGENT_SERVICES.researcher.priceNum },
        totalCost: AGENT_SERVICES.writer.priceNum + AGENT_SERVICES.researcher.priceNum,
      },
      agent: "publisher",
    };

    publishedArticles.push(published);

    // Emit events
    economyBus.emit("economy", {
      type: "transaction",
      timestamp: new Date().toISOString(),
      data: {
        from: "external",
        to: "publisher",
        amount: service.priceNum,
        service: "publish",
        status: "completed",
      },
    });

    economyBus.emit("economy", {
      type: "agent_status",
      timestamp: new Date().toISOString(),
      data: {
        agent: "publisher",
        balance: totalRevenue - totalCosts,
        totalRevenue,
        totalCosts,
        profit: totalRevenue - totalCosts,
        requestsServed,
      },
    });

    console.log(
      `[PUBLISHER] ✅ Published! Revenue: $${totalRevenue.toFixed(4)}, Costs: $${totalCosts.toFixed(4)}, Profit: $${(totalRevenue - totalCosts).toFixed(4)}`
    );
    res.json(published);
  });

  // Public feed — free to view
  app.get("/feed", (_req, res) => {
    res.json({
      articles: publishedArticles.slice(-10),
      totalPublished: publishedArticles.length,
    });
  });

  // Health/status endpoint (free)
  app.get("/status", (_req, res) => {
    res.json({
      agent: "publisher",
      status: "active",
      port: config.port,
      requestsServed,
      totalRevenue,
      totalCosts,
      profit: totalRevenue - totalCosts,
      evmAddress: config.evmAddress,
      service: service.endpoint,
      price: service.price,
      articlesPublished: publishedArticles.length,
    });
  });

  await initializeResourceServer(resourceServer, "PUBLISHER");

  app.listen(config.port, () => {
    console.log(`[PUBLISHER] 🎯 Running on port ${config.port}`);
    console.log(`[PUBLISHER]    Service: POST ${service.endpoint} @ ${service.price}`);
    console.log(`[PUBLISHER]    Wallet: ${config.evmAddress}`);
    console.log(`[PUBLISHER]    Upstream: Writer @ port ${AGENT_PORTS.writer}`);
  });

  return app;
}

if (require.main === module) {
  startPublisher();
}
