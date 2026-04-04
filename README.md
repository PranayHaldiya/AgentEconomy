# AgentEconomy 🏦

**A live micro-economy where 3 autonomous AI agents trade services using real on-chain micropayments.**

> Built for the [OWS Hackathon](https://hackathon.openwallet.sh/) — Track 04 (Multi-Agent Systems) + Track 03 (Pay-Per-Call Services) + Track 02 (Spend Governance)

---
<img width="1897" height="1224" alt="Screenshot 2026-04-04 004621" src="https://github.com/user-attachments/assets/b082f6dd-a6b8-48c1-8624-ea3cf88627f6" />

## What It Does

AgentEconomy demonstrates a **self-sustaining supply chain** of AI agents, each running its own OWS-managed wallet and selling services via the x402 micropayment protocol:

```
Customer → Publisher ($0.10) → Writer ($0.05) → Researcher ($0.02)
```

When a customer pays the Publisher to publish an article:
1. **Publisher** receives payment via x402, then coordinates with the **Writer** for content
2. **Writer** receives the request, then coordinates with the **Researcher** for data
3. **Researcher** performs research and returns findings
4. The customer payment settles via **real USDC micropayments on Base Sepolia**

**Hybrid architecture:** Customer-to-agent payments use x402 (real on-chain USDC). Agent-to-agent coordination uses internal endpoints to avoid facilitator nonce conflicts in cascading payment scenarios.

Each agent has:
- An **OWS wallet** with spending policies (chain allowlists, daily caps)
- An **x402-protected API** that requires payment before serving requests
- An **internal coordination API** for agent-to-agent supply chain calls

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                        AgentEconomy                          │
│                                                              │
│  ┌───────────┐  internal  ┌──────────┐  internal ┌──────────┐
│  │ Researcher│ ◄───────── │  Writer  │ ◄──────── │Publisher │
│  │ Port 4001 │            │ Port 4002│           │Port 4003 │
│  │ OWS 🔐   │            │ OWS 🔐  │           │ OWS 🔐  │
│  │ $0.02/req │            │ $0.05/req│           │$0.10/req │
│  └─────┬─────┘            └────┬─────┘           └────┬─────┘
│        │                       │                      │
│   x402 paywall            x402 paywall           x402 paywall
│   (customer $)            (customer $)           (customer $)
│                                                              │
│  ┌──────────────────────────────────────────────────────────┐│
│  │ API Server (Port 4000) — WebSocket + REST                ││
│  │ Next.js Dashboard — Real-time metrics & transaction feed ││
│  └──────────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────┘
```

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Wallet Management | [OWS](https://openwallet.sh/) (`@open-wallet-standard/core`) |
| Micropayments | [x402](https://x402.org/) (`@x402/express`, `@x402/core`, `@x402/evm`) |
| Signing Bridge | OWS → viem (`exportWallet` → `mnemonicToAccount`) |
| Payment Network | Base Sepolia (EIP-155:84532) with USDC |
| Agent Servers | Express.js with x402 `paymentMiddleware` |
| Agent Clients | Custom `paidFetch` for x402 client-side payments |
| Dashboard | Next.js 15 + TanStack Query + framer-motion + Tailwind CSS v4 |
| API Server | Express + WebSocket for real-time event streaming |
| Runtime | Node.js 24+ TypeScript (tsx) |

## How OWS Is Used

1. **Wallet Creation**: Each agent gets an OWS wallet via `createWallet()` with a unique vault path
2. **Policy Engine**: Each wallet has spending policies restricting allowed chains (Base Sepolia, Base mainnet) and daily spending caps
3. **API Keys**: OWS API keys are generated for each agent for programmatic access
4. **Key Export**: `exportWallet()` exports the mnemonic, which is bridged to a viem account for x402 EIP-3009 payment signing
5. **signTypedData**: Available for EIP-712 typed data signing (used by x402 for payment authorization)

## How x402 Is Used

1. **Server-side**: `paymentMiddleware` protects API endpoints — any request without valid payment gets HTTP 402
2. **Client-side**: Custom `paidFetch` helper handles 402 responses by signing EIP-3009 payments and retrying
3. **Facilitator**: The x402.org facilitator verifies and settles payments on Base Sepolia
4. **Hybrid Model**: Customer→agent payments go through x402 on-chain. Agent→agent coordination uses internal HTTP endpoints to avoid facilitator nonce conflicts during cascading calls

## Quick Start

### Prerequisites
- Node.js 20+ (Linux/macOS — OWS native binaries)
- Base Sepolia USDC in agent wallets

### Setup

```bash
cd agent-economy
npm install

# Create OWS wallets, policies, and API keys
npm run setup

# Fund wallets with Base Sepolia USDC
# Addresses are printed after setup
```

### Run

```bash
# Start all 3 agents + API server
npm run dev

# Start the Next.js dashboard (separate terminal)
cd dashboard-ui && npm run dev

# Open dashboard at http://localhost:3000

# Trigger the economy (from another terminal)
npx tsx src/trigger/run-economy.ts "your topic here"

# Or trigger from the dashboard UI trigger panel
```

### Manual Testing

```bash
# Check agent status (free)
curl http://localhost:4001/status
curl http://localhost:4002/status
curl http://localhost:4003/status

# Economy summary
curl http://localhost:4000/api/summary
```

## Project Structure

```
agent-economy/
├── src/
│   ├── setup/
│   │   └── create-wallets.ts    # OWS wallet + policy + API key setup
│   ├── agents/
│   │   ├── researcher.ts        # Base producer — sells research via x402
│   │   ├── writer.ts            # Middleman — sells writing, buys research
│   │   └── publisher.ts         # End consumer — sells publishing, buys articles
│   ├── shared/
│   │   ├── types.ts             # Shared types and constants
│   │   ├── config.ts            # Environment config loader
│   │   ├── event-bus.ts         # Cross-agent event system
│   │   ├── ows-bridge.ts        # OWS wallet → viem signer bridge
│   │   ├── paid-fetch.ts        # x402 client-side payment helper
│   │   └── x402-init.ts         # Facilitator init with retry logic
│   ├── dashboard/
│   │   └── server.ts            # API server (WebSocket + REST endpoints)
│   ├── trigger/
│   │   └── run-economy.ts       # Economy trigger with x402 client
│   └── start-all.ts             # Orchestrator
├── dashboard-ui/                # Next.js 15 real-time dashboard
│   ├── app/                     # Pages and layout
│   ├── components/              # AgentCard, SupplyChain, TransactionFeed, etc.
│   └── lib/                     # WebSocket hook, types, utilities
├── package.json
├── tsconfig.json
└── .env                         # Auto-generated by setup
```

## Hackathon Tracks

### Track 04: Multi-Agent Systems & Autonomous Economies
- 3 agents forming a content supply chain with real payments
- Agent-to-agent service procurement and coordination
- Real-time dashboard visualizing the live economy
- Each agent is an autonomous economic entity with its own wallet

### Track 03: Pay-Per-Call Services & API Monetization
- Every agent endpoint is a paid API behind x402
- No API keys, no subscriptions — just a wallet and an HTTP request
- Tiered pricing: $0.02 (research), $0.05 (writing), $0.10 (publishing)

### Track 02: Agent Spend Governance & Identity
- OWS policy engine with per-agent chain restrictions and daily caps
- Separate OWS API keys for each agent
- Policy-scoped wallet access (no blank checks)

## Key Innovation

**Agent-to-agent autonomous commerce.** Unlike existing x402 examples (human pays API), AgentEconomy shows agents forming a **self-sustaining supply chain** — a content economy where the Publisher's survival depends on the Writer, who depends on the Researcher. OWS provides the trust layer, x402 provides the payment rails, and the policy engine ensures no agent goes rogue.

The question isn't IF agents will form economies. It's who builds the guardrails.

## License

MIT
