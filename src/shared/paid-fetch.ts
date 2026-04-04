/**
 * Reliable x402 payment fetch — replaces wrapFetchWithPayment which has
 * Node.js Request.clone() body-stream issues on consecutive calls.
 *
 * Approach: parse 402 → sign payment → retry with fresh fetch(url, init).
 * Proven working via manual testing against all 3 agent endpoints.
 */
import { x402Client, x402HTTPClient } from "@x402/core/client";

/**
 * Make a fetch call that automatically handles x402 payments.
 * If the server returns 402, it signs a payment and retries once.
 */
export async function paidFetch(
  url: string,
  init: RequestInit,
  client: x402Client
): Promise<Response> {
  // Step 1: Initial request
  const res1 = await fetch(url, init);
  if (res1.status !== 402) return res1;

  // Step 2: Parse payment-required header
  const paymentRequiredHeader = res1.headers.get("payment-required");
  if (!paymentRequiredHeader) {
    throw new Error(`402 response but no payment-required header from ${url}`);
  }

  let body: Record<string, unknown> | undefined;
  try {
    const text = await res1.text();
    if (text) body = JSON.parse(text);
  } catch {
    // body might be empty or non-JSON, that's fine
  }

  // Step 3: Parse requirements and create payment
  const httpClient = new x402HTTPClient(client);
  const paymentRequired = httpClient.getPaymentRequiredResponse(
    (name: string) => res1.headers.get(name) ?? undefined,
    body
  );

  const paymentPayload = await client.createPaymentPayload(paymentRequired);
  const paymentHeaders = httpClient.encodePaymentSignatureHeader(paymentPayload);

  // Step 4: Retry with payment headers (fresh fetch call, no Request objects)
  const retryHeaders: Record<string, string> = {};

  // Copy original headers
  if (init.headers) {
    if (init.headers instanceof Headers) {
      init.headers.forEach((v, k) => { retryHeaders[k] = v; });
    } else if (Array.isArray(init.headers)) {
      init.headers.forEach(([k, v]) => { retryHeaders[k] = v; });
    } else {
      Object.assign(retryHeaders, init.headers);
    }
  }

  // Add payment headers
  Object.assign(retryHeaders, paymentHeaders);
  retryHeaders["Access-Control-Expose-Headers"] = "PAYMENT-RESPONSE,X-PAYMENT-RESPONSE";

  const res2 = await fetch(url, {
    ...init,
    headers: retryHeaders,
  });

  return res2;
}
