import "server-only";

/**
 * Payments are NOT built in Phase 1. This is the single place they will plug in
 * (Thawani or a bank gateway) for "pay to publish" in Phase 2.
 *
 * Plan: a `Payment` table (eventId, accountId, provider, amountBaisa, currency "OMR",
 * status, providerRef, createdAt), and publishing an event checks for a PAID payment.
 */
export type CheckoutRequest = {
  eventId: string;
  accountId: string;
  amountBaisa: number; // 1 OMR = 1000 baisa
  successUrl: string;
  cancelUrl: string;
};

export type CheckoutSession = { redirectUrl: string; providerRef: string };

export interface PaymentProvider {
  readonly id: "thawani" | "bank";
  createCheckout(req: CheckoutRequest): Promise<CheckoutSession>;
  /** Verify a webhook or return-URL callback and report the payment state. */
  verify(payload: unknown, headers: Headers): Promise<{ providerRef: string; status: "PAID" | "FAILED" | "PENDING" }>;
}

export function getPaymentProvider(): PaymentProvider | null {
  return null; // Phase 2
}
