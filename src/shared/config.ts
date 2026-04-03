import * as dotenv from "dotenv";
import * as path from "path";
import { AgentConfig } from "./types";

dotenv.config({ path: path.join(__dirname, "../../.env") });

export function getAgentConfig(agentName: string): AgentConfig {
  const prefix = agentName.toUpperCase();
  return {
    name: agentName,
    walletName: env(`${prefix}_WALLET_NAME`),
    evmAddress: env(`${prefix}_EVM_ADDRESS`),
    mnemonic: env(`${prefix}_MNEMONIC`),
    apiKeyToken: env(`${prefix}_API_KEY_TOKEN`),
    port: parseInt(env(`${prefix}_PORT`), 10),
    dailyCap: parseFloat(env(`${prefix}_DAILY_CAP`)),
  };
}

export function getVaultPath(): string {
  return env("OWS_VAULT_PATH");
}

export function getFacilitatorUrl(): string {
  return process.env.X402_FACILITATOR_URL || "https://x402.org/facilitator";
}

export function getNetwork(): string {
  return process.env.X402_NETWORK || "eip155:84532";
}

function env(key: string): string {
  const val = process.env[key];
  if (!val) {
    throw new Error(`Missing env var: ${key}. Run 'npm run setup' first.`);
  }
  return val;
}
