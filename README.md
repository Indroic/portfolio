# Portafolio de David Latosefki

Sitio en [Astro](https://astro.build) con páginas estáticas en español (`/`) e inglés (`/en/`) y un único endpoint de servidor (`/api/contact`) para el formulario de contacto.

## Desarrollo

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # genera dist/
npm start          # sirve dist/ (Node)
```

Requiere Node 22 o superior.

## Dónde está cada cosa

| Qué | Dónde |
| :-- | :-- |
| Textos en español / inglés | `src/i18n/es.ts` y `src/i18n/en.ts` (mismas claves; TypeScript avisa si falta alguna) |
| Proyectos (enlaces y stack) | `src/data/projects.ts` |
| Tecnologías y niveles | `src/data/tech.ts` (nivel 1 = conocimiento, 2 = sólido, 3 = avanzado) |
| Logos de marca | `src/data/brandIcons.ts` (Simple Icons, CC0) |
| Secciones de la página | `src/components/` |
| Estilos globales y animaciones | `src/styles/global.css` |
| Lógica del navegador | `src/scripts/site.ts` |
| Formulario (servidor) | `src/pages/api/contact.ts` y `src/lib/contact.ts` |

Las importaciones usan el alias `@/` (apunta a `src/`), por ejemplo `import { getDict } from '@/i18n'`, en lugar de rutas como `../../i18n`.

> **El inglés es un borrador** escrito por Claude. Debe revisarlo una persona con buen nivel antes de publicar.

## SEO y vista previa al compartir

- `public/robots.txt` y `/sitemap.xml` (se genera al compilar, con `hreflang` es/en y fecha de modificación).
- Metadatos Open Graph y Twitter con imagen de vista previa de 1200×630 por idioma (`public/og-es.jpg`, `public/og-en.jpg`) para WhatsApp, Telegram, LinkedIn o X. Datos estructurados JSON-LD (`Person`).
- `site.webmanifest`, iconos, `/.well-known/security.txt` y una página 404 con `noindex`.
- Google Search Console: define `PUBLIC_GOOGLE_SITE_VERIFICATION` (también como *build arg*) o verifica el dominio por DNS en Cloudflare. Después envía `https://indroic.dev/sitemap.xml`.
- Si cambias el titular o el diseño, regenera las imágenes de vista previa. Las redes sociales las guardan en caché: para forzar la actualización usa el depurador de Facebook/Meta o vuelve a compartir con `?v=2`.

## Formulario de contacto

`POST /api/contact` valida en el servidor, limita los envíos (5 cada 10 minutos por IP), descarta bots con un campo trampa, comprueba el origen y, si configuras Turnstile, verifica el desafío. Envía el correo por SMTP autenticado (puerto 465) a un servidor propio, por ejemplo [Stalwart](https://stalw.art). Variables en [`.env.example`](./.env.example).

Sin `SMTP_HOST`, `SMTP_USER` y `SMTP_PASSWORD`, en desarrollo el mensaje solo se registra en consola; en producción el formulario responde con error (no finge que envió).

### Puesta en marcha con Cloudflare

1. **Recibir en `contact@indroic.dev`:** apunta el MX al servidor de correo (en este proyecto, Stalwart en el mismo VPS).
2. **Enviar desde el formulario:** crea una cuenta SMTP dedicada (por ejemplo `form@indroic.dev`) y configura `SMTP_*`. Publica SPF, DKIM y DMARC del servidor de correo y pon el rDNS de la IP a su nombre.
3. **Antispam (opcional):** Cloudflare → Turnstile → crea un widget para `indroic.dev` y copia la clave del sitio y la secreta.

## Despliegue en Dokploy

1. En Dokploy crea una aplicación desde el repositorio de GitHub (compilación: **Dockerfile**).
2. Variables de entorno: las de `.env.example`. `PUBLIC_TURNSTILE_SITEKEY` también como *build arg* (se incrusta al construir).
3. Puerto del contenedor: `4321`. Dominio: `indroic.dev` (y `www`), con HTTPS automático.
4. Cloudflare DNS: registro `A` de `indroic.dev` hacia la IP del VPS. Si activas el proxy (nube naranja), usa el modo SSL **Full (strict)**.

El contenedor se ejecuta como usuario sin privilegios y trae un `HEALTHCHECK`.
