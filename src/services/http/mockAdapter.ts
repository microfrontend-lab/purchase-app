import plansFixture from '@/resources/plans.json';
import addonsFixture from '@/resources/addons.json';
import type { Plan } from '@/types/plan';
import type { Addon } from '@/types/addon';
import { ApiError } from './ApiError';

const LATENCY_MS = 200;

// SCAFFOLD §6: a fixture that doesn't typecheck against the domain type it
// serves is a bug. Typing these at the module boundary, not just at the
// call site, is what actually enforces that.
const plans: Plan[] = plansFixture as Plan[];
const addons: Addon[] = addonsFixture as Addon[];

function delay(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
}

export async function mockRequest<T>(method: string, path: string, _body?: unknown): Promise<T> {
  await delay();

  if (method === 'GET' && path === '/plans') {
    return structuredClone(plans) as T;
  }

  if (method === 'GET' && path === '/addons') {
    return structuredClone(addons) as T;
  }

  throw new ApiError(501, `No mock for ${method} ${path}`);
}
