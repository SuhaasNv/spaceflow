/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CLERK_PUBLISHABLE_KEY: string;
  readonly VITE_AUTH_API_BASE_URL: string;
  readonly VITE_ANALYTICS_API_BASE_URL: string;
  readonly VITE_AI_ENGINE_API_BASE_URL: string;
  readonly VITE_BOOKING_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
