# AgentEconomy 🏦

**A live micro-economy where 3 autonomous AI agents trade services using real on-chain micropayments.**

> Built for the [OWS Hackathon](https://hackathon.openwallet.sh/) — Track 01 (Best x402 Project) + Track 05 (Most Creative Use of OWS)

---
<img width="1897" height="1224" alt="Screenshot 2026-04-04 004621" src="https://github.com/user-attachments/assets/b082f6dd-a6b8-48c1-8624-ea3cf88627f6" />

## What It Does

AgentEconomy demonstrates a **self-sustaining supply chain** of AI agents, each running its own OWS-managed wallet and selling services via the x402 micropayment protocol:

```
Customer → Publisher ($0.03) → Writer ($0.05) → Researcher ($0.02)
```

When a customer pays the Publisher to publish an article:
1. **Publisher** receives payment via x402, then pays the **Writer** for content
2. **Writer** receives payment, then pays the **Researcher** for data
3. **Researcher** performs research and returns findings
4. The entire supply chain settles via **real USDC micropayments on Base Sepolia**

Each agent has:
- An **OWS wallet** with spending policies (chain allowlists, daily caps)
- An **x402-protected API** that requires payment before serving requests
- A **payment client** that autonomously pays upstream agents from its own wallet

## Architecture

```
┌──────────────────────────────────────────────────────┐
│                    AgentEconomy                       │
│                                                      │
│  ┌─────────┐   $0.02   ┌────────┐   $0.05   ┌────────────┐
│  │Researcher│ ◄──────── │ Writer │ ◄──────── │ Publisher  │
│  │ Port 4001│           │Port 4002│           │ Port 4003  │
│  │ OWS 🔐  │           │ OWS 🔐 │           │  OWS 🔐   │
│  └─────────┘           └────────┘           └────────────┘
│       │                     │                     │
│       └─────────────────────┴─────────────────────┘
│                    x402 Micropayments                │
│                    Base Sepolia USDC                  │
│                                                      │
│  ┌──────────────────────────────────────────────────┐│
│  │          Dashboard (Port 4000)                   ││
│  │  Real-time WebSocket • Transaction Feed          ││
│  │  Agent Stats • Economy Metrics                   ││
│  └──────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────┘
```

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Wallet Management | [OWS](https://openwallet.sh/) (`@open-wallet-standard/core`) |
| Micropayments | [x402](https://x402.org/) (`@x402/express`, `@x402/fetch`, `@x402/evm`) |
| Signing Bridge | OWS → viem (`exportWallet` → `mnemonicToAccount`) |
| Payment Network | Base Sepolia (EIP-155:84532) with USDC |
| Agent Servers | Express.js with x402 `paymentMiddleware` |
| Agent Clients | x402 `wrapFetchWithPayment` for autonomous payments |
| Dashboard | Real-time WebSocket + vanilla HTML/CSS/JS |
| Runtime | Node.js + TypeScript (tsx) |

## How OWS Is Used

1. **Wallet Creation**: Each agent gets an OWS wallet via `createWallet()` with a unique vault path
2. **Policy Engine**: Each wallet has spending policies restricting allowed chains (Base Sepolia, Base mainnet) and daily spending caps
3. **API Keys**: OWS API keys are generated for each agent for programmatic access
4. **Key Export**: `exportWallet()` exports the mnemonic, which is bridged to a viem account for x402 EIP-3009 payment signing
5. **signTypedData**: Available for EIP-712 typed data signing (used by x402 for payment authorization)

## How x402 Is Used

1. **Server-side**: `paymentMiddleware` protects API endpoints — any request without valid payment gets HTTP 402
2. **Client-side**: `wrapFetchWithPayment` automatically handles 402 responses by signing payments and retrying
3. **Facilitator**: The x402.org facilitator verifies and settles payments on Base Sepolia
4. **Cascading Payments**: When Writer receives a paid request, it autonomously pays Researcher from its own wallet — true agent-to-agent commerce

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
# Start all 3 agents + dashboard
npm run dev

# Open dashboard
open http://localhost:4000

# Trigger the economy (from another terminal)
npx tsx src/trigger/run-economy.ts "your topic here"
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
│   │   └── x402-init.ts         # Facilitator init with retry logic
│   ├── dashboard/
│   │   ├── server.ts            # Dashboard API + WebSocket server
│   │   └── public/index.html    # Real-time dashboard UI
│   ├── trigger/
│   │   └── run-economy.ts       # Economy trigger with x402 client
│   └── start-all.ts             # Orchestrator
├── package.json
├── tsconfig.json
└── .env                         # Auto-generated by setup
```

## Hackathon Tracks

### Track 01: Best x402 Project
- Full x402 server + client implementation
- Real on-chain micropayments (not mocked)
- Cascading agent-to-agent payment flows
- Payment middleware on every agent endpoint

### Track 05: Most Creative Use of OWS
- 3 autonomous agents, each with their own OWS wallet
- Policy engine with chain restrictions and daily caps
- OWS → viem bridge for payment signing
- Demonstrates OWS as infrastructure for agent economies

## Key Innovation

**Agent-to-agent autonomous commerce.** Unlike existing x402 examples (human pays API), AgentEconomy shows agents paying OTHER agents autonomously — creating a self-sustaining micro-economy with real money flowing through a supply chain.

## License

MIT
