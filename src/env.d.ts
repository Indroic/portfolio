/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Clave pública de Cloudflare Turnstile (opcional). */
  readonly PUBLIC_TURNSTILE_SITEKEY?: string;
  /** Código de verificación de Google Search Console (opcional). */
  readonly PUBLIC_GOOGLE_SITE_VERIFICATION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
