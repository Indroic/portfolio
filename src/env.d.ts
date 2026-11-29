/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Clave pública de Cloudflare Turnstile (opcional). */
  readonly PUBLIC_TURNSTILE_SITEKEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
