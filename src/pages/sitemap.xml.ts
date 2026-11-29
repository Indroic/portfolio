import type { APIRoute } from 'astro';
import { pathFor } from '../i18n';

// Se genera al compilar: la fecha de modificación es la del último despliegue.
export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://indroic.dev');
  const lastmod = new Date().toISOString().slice(0, 10);
  const langs = ['es', 'en'] as const;
  const loc = (l: (typeof langs)[number]) => new URL(pathFor(l), base).href;

  const urls = langs
    .map(
      (l) => `  <url>
    <loc>${loc(l)}</loc>
    <lastmod>${lastmod}</lastmod>
${langs.map((alt) => `    <xhtml:link rel="alternate" hreflang="${alt}" href="${loc(alt)}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${loc('es')}"/>
  </url>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
