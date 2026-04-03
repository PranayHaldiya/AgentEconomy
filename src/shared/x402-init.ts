import { x402ResourceServer } from "@x402/express";

/**
 * Initialize x402ResourceServer with retry logic.
 * The facilitator can be slow to respond on first contact from WSL.
 */
export async function initializeResourceServer(
  server: x402ResourceServer,
  label: string,
  maxRetries = 5,
  delayMs = 2000
): Promise<void> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await (server as any).initialize();
      console.log(`[${label}] ✅ Facilitator synced (attempt ${attempt})`);
      return;
    } catch (err: any) {
      console.log(
        `[${label}] ⚠️  Facilitator sync attempt ${attempt}/${maxRetries} failed: ${err.cause?.cause?.code || err.message}`
      );
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }
  throw new Error(`[${label}] Failed to sync with facilitator after ${maxRetries} attempts`);
}
