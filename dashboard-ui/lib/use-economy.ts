"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { EconomyEvent, TransactionEvent, AgentStatus } from "./types";

const WS_URL = typeof window !== "undefined"
  ? `ws://${window.location.hostname}:4000`
  : "ws://localhost:4000";

const API_URL = typeof window !== "undefined"
  ? `http://${window.location.hostname}:4000`
  : "http://localhost:4000";

export function useEconomy() {
  const [connected, setConnected] = useState(false);
  const [transactions, setTransactions] = useState<TransactionEvent[]>([]);
  const [agentStatuses, setAgentStatuses] = useState<Record<string, AgentStatus>>({});
  const [totalVolume, setTotalVolume] = useState(0);
  const [activeAgents, setActiveAgents] = useState(0);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<ReturnType<typeof setTimeout>>();

  const handleEvent = useCallback((event: EconomyEvent) => {
    if (event.type === "transaction") {
      setTransactions((prev) => [event, ...prev].slice(0, 100));
      setTotalVolume((prev) => prev + event.data.amount);
    } else if (event.type === "agent_status") {
      setAgentStatuses((prev) => ({ ...prev, [event.data.agent]: event.data }));
    }
  }, []);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      clearTimeout(reconnectRef.current);
    };

    ws.onclose = () => {
      setConnected(false);
      reconnectRef.current = setTimeout(connect, 3000);
    };

    ws.onerror = () => ws.close();

    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (data.type === "history") {
        data.events.forEach(handleEvent);
      } else {
        handleEvent(data);
      }
    };
  }, [handleEvent]);

  // Fetch summary on mount
  useEffect(() => {
    fetch(`${API_URL}/api/summary`)
      .then((r) => r.json())
      .then((data) => {
        if (data.agents) {
          const statusMap: Record<string, AgentStatus> = {};
          let count = 0;
          data.agents.forEach((a: AgentStatus) => {
            statusMap[a.agent] = a;
            if (a.status === "active") count++;
          });
          setAgentStatuses(statusMap);
          setActiveAgents(count);
        }
        if (data.economy) {
          setTotalVolume(data.economy.totalVolume);
        }
      })
      .catch(() => {});
  }, []);

  // WebSocket connection
  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectRef.current);
      wsRef.current?.close();
    };
  }, [connect]);

  // Periodic summary refresh
  useEffect(() => {
    const interval = setInterval(() => {
      fetch(`${API_URL}/api/summary`)
        .then((r) => r.json())
        .then((data) => {
          if (data.agents) {
            const statusMap: Record<string, AgentStatus> = {};
            let count = 0;
            data.agents.forEach((a: AgentStatus) => {
              statusMap[a.agent] = a;
              if (a.status === "active") count++;
            });
            setAgentStatuses(statusMap);
            setActiveAgents(count);
          }
        })
        .catch(() => {});
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const trigger = useCallback(async (topic: string) => {
    const res = await fetch(`${API_URL}/api/trigger`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic }),
    });
    return res.json();
  }, []);

  const velocity =
    transactions.length > 1
      ? transactions.length /
        ((Date.now() - new Date(transactions[transactions.length - 1].timestamp).getTime()) /
          60000 || 1)
      : 0;

  return {
    connected,
    transactions,
    agentStatuses,
    totalVolume,
    activeAgents,
    velocity,
    trigger,
  };
}
