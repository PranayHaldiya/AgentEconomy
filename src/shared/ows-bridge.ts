import { mnemonicToAccount } from "viem/accounts";
import { AgentConfig } from "./types";

/**
 * Derive a viem account (signer) from an OWS wallet's mnemonic.
 * This bridges OWS (wallet management) with x402 (payment signing).
 *
 * OWS stores keys securely and manages policies.
 * We export the mnemonic to create a viem signer for x402 EIP-3009 signing.
 */
export function getViemAccountFromOws(config: AgentConfig) {
  return mnemonicToAccount(config.mnemonic);
}
