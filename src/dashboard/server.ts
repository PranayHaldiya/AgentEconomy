import express from "express";
import cors from "cors";
import { WebSocketServer, WebSocket } from "ws";
import * as http from "http";
import { economyBus } from "../shared/event-bus";
import { AGENT_PORTS } from "../shared/types";

export function startDashboardServer() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const server = http.createServer(app);

  // WebSocket server for real-time events
  const wss = new WebSocketServer({ server });

  const clients = new Set<WebSocket>();

  wss.on("connection", (ws) => {
    clients.add(ws);
    console.log("[DASHBOARD] 🔌 Client connected");

    // Send event history to new clients
    const history = economyBus.getHistory();
    ws.send(JSON.stringify({ type: "history", events: history }));

    ws.on("close", () => {
      clients.delete(ws);
      console.log("[DASHBOARD] 🔌 Client disconnected");
    });
  });

  // Broadcast all economy events to connected dashboard clients
  economyBus.on("economy", (event) => {
    const msg = JSON.stringify(event);
    for (const ws of clients) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(msg);
      }
    }
  });

  // REST endpoints for dashboard
  app.get("/api/events", (_req, res) => {
    res.json(economyBus.getHistory());
  });

  app.get("/api/transactions", (_req, res) => {
    res.json(economyBus.getTransactions());
  });

  app.get("/api/violations", (_req, res) => {
    res.json(economyBus.getPolicyViolations());
  });

  // Economy summary
  app.get("/api/summary", async (_req, res) => {
    const statuses: any[] = [];
    for (const [name, port] of Object.entries(AGENT_PORTS)) {
      if (name === "dashboard") continue;
      try {
        const resp = await fetch(`http://localhost:${port}/status`);
        statuses.push(await resp.json());
      } catch {
        statuses.push({ agent: name, status: "offline" });
      }
    }

    const transactions = economyBus.getTransactions();
    const totalVolume = transactions.reduce(
      (sum, t) => sum + (t.data as any).amount,
      0
    );

    res.json({
      agents: statuses,
      economy: {
        totalTransactions: transactions.length,
        totalVolume,
        velocity:
          transactions.length > 0
            ? transactions.length /
              ((Date.now() -
                new Date(transactions[0].timestamp).getTime()) /
                60000 || 1)
            : 0,
        violations: economyBus.getPolicyViolations().length,
      },
    });
  });

  // Dashboard trigger: proxy to publisher's internal endpoint
  app.post("/api/trigger", async (req, res) => {
    const { topic } = req.body;
    try {
      const resp = await fetch(`http://localhost:${AGENT_PORTS.publisher}/internal/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic || "AI agent economies", from: "dashboard" }),
      });
      const data = await resp.json();
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Published articles feed
  app.get("/api/feed", async (_req, res) => {
    try {
      const resp = await fetch(`http://localhost:${AGENT_PORTS.publisher}/feed`);
      const data = await resp.json();
      res.json(data);
    } catch {
      res.json({ articles: [], totalPublished: 0 });
    }
  });

  server.listen(AGENT_PORTS.dashboard, () => {
    console.log(`[DASHBOARD] 📊 Running on port ${AGENT_PORTS.dashboard}`);
    console.log(`[DASHBOARD]    WebSocket: ws://localhost:${AGENT_PORTS.dashboard}`);
    console.log(`[DASHBOARD]    API: http://localhost:${AGENT_PORTS.dashboard}/api/summary`);
  });

  return server;
}

if (require.main === module) {
  startDashboardServer();
}
