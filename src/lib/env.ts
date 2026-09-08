/**
 * Typed access to Vite environment variables.
 * Every value has a safe default so the app runs with no .env at all (mock backend).
 */
export type ApiBackend = 'mock' | 'supabase';

function read(key: keyof ImportMetaEnv, fallback = ''): string {
  const value = import.meta.env[key];
  return typeof value === 'string' && value.length > 0 ? value : fallback;
}

export const env = {
  appName: read('VITE_APP_NAME', 'FundiConnect'),
  apiBackend: read('VITE_API_BACKEND', 'mock') as ApiBackend satisfies ApiBackend,
  supabaseUrl: read('VITE_SUPABASE_URL'),
  supabaseAnonKey: read('VITE_SUPABASE_ANON_KEY'),
  googleMapsApiKey: read('VITE_GOOGLE_MAPS_API_KEY'),
  sentryDsn: read('VITE_SENTRY_DSN'),
  supportWhatsApp: read('VITE_SUPPORT_WHATSAPP', '+254700000000'),
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const;
