import { env } from '@/lib/env';
import type { Api } from './api';
import { createMockApi } from './mockApi';

/**
 * Single backend instance for the app. Selection is driven by VITE_API_BACKEND.
 * The Supabase implementation lands in Phase 1; until then it throws early so a
 * misconfigured deploy fails loudly instead of silently using mock data.
 */
function createApi(): Api {
  switch (env.apiBackend) {
    case 'mock':
      return createMockApi();
    case 'supabase':
      throw new Error(
        'VITE_API_BACKEND=supabase is not implemented yet. See docs/ARCHITECTURE.md for the plan.'
      );
    default:
      throw new Error(`Unknown VITE_API_BACKEND "${env.apiBackend as string}"`);
  }
}

export const api: Api = createApi();
export { ApiError } from './api';
export type { Api } from './api';
