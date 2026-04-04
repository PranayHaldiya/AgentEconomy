export interface AgentStatus {
  agent: string;
  status: string;
  port: number;
  requestsServed: number;
  totalRevenue: number;
  totalCosts?: number;
  profit?: number;
  evmAddress: string;
  service: string;
  price: string;
  articlesPublished?: number;
}

export interface EconomySummary {
  agents: AgentStatus[];
  economy: {
    totalTransactions: number;
    totalVolume: number;
    velocity: number;
    violations: number;
  };
}

export interface TransactionEvent {
  type: "transaction";
  timestamp: string;
  data: {
    from: string;
    to: string;
    amount: number;
    service: string;
    status: string;
  };
}

export interface AgentStatusEvent {
  type: "agent_status";
  timestamp: string;
  data: AgentStatus;
}

export type EconomyEvent = TransactionEvent | AgentStatusEvent;

export interface PublishedArticle {
  id: string;
  title: string;
  content: string;
  channel: string;
  publishedAt: string;
  url: string;
  supplyChain: {
    publisher: { agent: string; cost: number };
    writer: { agent: string; cost: number };
    researcher: { agent: string; cost: number };
    totalCost: number;
  };
}
