/**
 * Test ONLY Writer payment to see settle error details
 */
import { x402Client } from "@x402/core/client";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { mnemonicToAccount } from "viem/accounts";
import { paidFetch } from "../shared/paid-fetch";
import dotenv from "dotenv";
dotenv.config();

const account = mnemonicToAccount(process.env.CUSTOMER_MNEMONIC!);
const client = new x402Client();
client.register("eip155:*", new ExactEvmScheme(account));

async function main() {
  console.log("Testing Writer payment...");
  const res = await paidFetch(
    "http://localhost:4002/api/write",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: "test", style: "blog" }),
    },
    client
  );
  console.log("Status:", res.status);
  const body = await res.text();
  console.log("Body:", body.substring(0, 500));
}

main().catch(console.error);
