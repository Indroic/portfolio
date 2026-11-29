import type { APIRoute } from 'astro';
import { parse, validate, rateLimited, globallyLimited, isDuplicate, verifyTurnstile, sendEmail } from '@/lib/contact';

// Esta ruta se ejecuta en el servidor; el resto del sitio es estático.
export const prerender = false;

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

/** Orígenes permitidos (ALLOWED_ORIGINS, separados por coma). En desarrollo se permite cualquiera. */
function originAllowed(origin: string | null): boolean {
  if (import.meta.env.DEV) return true;
  const allowed = (process.env.ALLOWED_ORIGINS ?? 'https://indroic.dev,https://www.indroic.dev')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return origin !== null && allowed.includes(origin);
}

function clientIp(request: Request): string {
  return (
    request.headers.get('cf-connecting-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  );
}

export const POST: APIRoute = async ({ request }) => {
  if (!originAllowed(request.headers.get('origin'))) return json({ ok: false, code: 'origin' }, 403);

  // Los mensajes son cortos: se rechaza cualquier cuerpo grande antes de leerlo.
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > 10_000) return json({ ok: false, code: 'size' }, 413);

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, code: 'json' }, 400);
  }

  const input = parse(raw);
  if (!input) return json({ ok: false, code: 'json' }, 400);

  // Campo trampa: si un bot lo rellena, se responde "ok" y no se envía nada.
  if (input.website.trim() !== '') return json({ ok: true });

  const ip = clientIp(request);
  if (rateLimited(ip)) return json({ ok: false, code: 'rate' }, 429);

  const invalid = validate(input);
  if (invalid) return json({ ok: false, code: invalid }, 400);

  if (!(await verifyTurnstile(input.turnstile, ip))) return json({ ok: false, code: 'captcha' }, 400);

  // Un mensaje idéntico repetido se responde como "ok" sin volver a enviarlo.
  if (isDuplicate(input)) return json({ ok: true });
  if (globallyLimited()) return json({ ok: false, code: 'rate' }, 429);

  try {
    await sendEmail(input);
  } catch (error) {
    console.error('[contact] no se pudo enviar el correo:', error);
    return json({ ok: false, code: 'server' }, 500);
  }
  return json({ ok: true });
};

// Cualquier otro método no está permitido.
export const ALL: APIRoute = () => json({ ok: false, code: 'method' }, 405);
