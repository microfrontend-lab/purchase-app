import { ApiError } from './http/ApiError';
import type { CreateCheckoutRequest, CreateCheckoutResponse, CheckoutStatus } from '@/types/payment';

// Unlike purchase.service.ts, this always calls the real payments-api — there
// is no mock variant of a Stripe checkout. Callers only reach this module
// when a payments backend is actually configured (SummaryStep's IS_LIVE
// gate), so no API_MODE branch is needed here.
const API_BASE_URL = process.env.API_BASE_URL ?? '';

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    const message = await response.text().catch(() => response.statusText);
    throw new ApiError(response.status, message || response.statusText);
  }

  return (await response.json()) as T;
}

export const paymentService = {
  createCheckout: (req: CreateCheckoutRequest) =>
    request<CreateCheckoutResponse>('POST', '/checkout', req),
  getCheckoutStatus: (sessionId: string) => request<CheckoutStatus>('GET', `/checkout/${sessionId}`),
} as const;
