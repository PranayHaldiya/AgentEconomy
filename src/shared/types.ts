export interface AgentConfig {
  name: string;
  walletName: string;
  evmAddress: string;
  mnemonic: string;
  apiKeyToken: string;
  port: number;
  dailyCap: number;
}

export interface EconomyEvent {
  type: "transaction" | "policy_violation" | "agent_status" | "economy_metric";
  timestamp: string;
  data: TransactionEvent | PolicyViolationEvent | AgentStatusEvent | EconomyMetricEvent;
}

export interface TransactionEvent {
  from: string;       // agent name
  to: string;         // agent name
  amount: number;     // USD
  service: string;    // e.g. "research", "write", "publish"
  txHash?: string;
  status: "pending" | "completed" | "failed";
}

export interface PolicyViolationEvent {
  agent: string;
  policy: string;
  reason: string;
  attemptedAmount: number;
}

export interface AgentStatusEvent {
  agent: string;
  balance: number;
  totalRevenue: number;
  totalCosts: number;
  profit: number;
  requestsServed: number;
}

export interface EconomyMetricEvent {
  gdp: number;             // total transaction volume
  velocity: number;        // transactions per minute
  totalAgents: number;
  totalTransactions: number;
  agentBalances: Record<string, number>;
}

export const AGENT_PORTS = {
  researcher: 4001,
  writer: 4002,
  publisher: 4003,
  dashboard: 4000,
} as const;

export const AGENT_SERVICES = {
  researcher: {
    endpoint: "/api/research",
    price: "$0.02",
    priceNum: 0.02,
    description: "Web research and data gathering",
  },
  writer: {
    endpoint: "/api/write",
    price: "$0.05",
    priceNum: 0.05,
    description: "AI-powered content writing",
  },
  publisher: {
    endpoint: "/api/publish",
    price: "$0.10",
    priceNum: 0.10,
    description: "Article publishing and distribution",
  },
} as const;
