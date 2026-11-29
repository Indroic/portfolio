// Lógica del formulario de contacto: validación, límite de envíos y envío del correo.
// Se ejecuta solo en el servidor.

export interface ContactInput {
  name: string;
  email: string;
  message: string;
  website: string;
  lang: string;
  turnstile: string;
}

export type ValidationCode = 'name' | 'email' | 'message';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Devuelve el campo inválido o null si todo está bien. */
export function validate(input: ContactInput): ValidationCode | null {
  if (input.name.trim().length < 2 || input.name.length > 80) return 'name';
  if (input.email.length > 120 || !EMAIL_RE.test(input.email.trim())) return 'email';
  const len = input.message.trim().length;
  if (len < 10 || input.message.length > 500) return 'message';
  return null;
}

/** Convierte lo recibido en un objeto con texto, sin confiar en los tipos. */
export function parse(raw: unknown): ContactInput | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const o = raw as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  return {
    name: str(o.name),
    email: str(o.email),
    message: str(o.message),
    website: str(o.website),
    lang: str(o.lang) === 'en' ? 'en' : 'es',
    turnstile: str(o.turnstile),
  };
}

// ---------- Límite de envíos por IP (en memoria; vale para un solo contenedor) ----------
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;
const hits = new Map<string, number[]>();

export function rateLimited(ip: string, now = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_HITS) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  // Limpieza ocasional para que el mapa no crezca sin fin.
  if (hits.size > 5000) {
    for (const [key, list] of hits) if (list.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
  }
  return false;
}

// ---------- Tope global y mensajes repetidos ----------
// Protegen la cuota del servicio de correo si alguien reparte un ataque entre muchas IP.
const GLOBAL_WINDOW_MS = 60 * 60 * 1000;
const GLOBAL_MAX = 20;
const globalHits: number[] = [];

/** Máximo de mensajes válidos por hora entre todos los visitantes. */
export function globallyLimited(now = Date.now()): boolean {
  while (globalHits.length > 0 && now - globalHits[0] >= GLOBAL_WINDOW_MS) globalHits.shift();
  if (globalHits.length >= GLOBAL_MAX) return true;
  globalHits.push(now);
  return false;
}

const DUPLICATE_WINDOW_MS = 60 * 60 * 1000;
const recent = new Map<string, number>();

/** Detecta el mismo mensaje del mismo correo repetido dentro de la última hora. */
export function isDuplicate(input: ContactInput, now = Date.now()): boolean {
  const key = input.email.trim().toLowerCase() + '|' + input.message.trim().toLowerCase();
  for (const [k, t] of recent) if (now - t >= DUPLICATE_WINDOW_MS) recent.delete(k);
  if (recent.has(key)) return true;
  recent.set(key, now);
  return false;
}

// ---------- Cloudflare Turnstile (opcional) ----------
export async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET;
  if (!secret) return true; // no configurado: no se exige
  if (!token) return false;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

// ---------- Envío del correo por SMTP (Stalwart) ----------
const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Quita saltos de línea para que nadie inyecte cabeceras en el asunto. */
const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ').trim();

export async function sendEmail(input: ContactInput): Promise<void> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  const to = process.env.CONTACT_TO ?? 'contact@indroic.dev';
  const from = process.env.CONTACT_FROM ?? 'Portafolio <form@indroic.dev>';

  if (!host || !user || !pass) {
    if (import.meta.env.DEV) {
      console.info('[contact] SMTP no configurado; mensaje de prueba:', input.name, input.email);
      return;
    }
    throw new Error('SMTP is not configured');
  }

  const name = oneLine(input.name);
  const email = oneLine(input.email);
  const text = `Nombre: ${name}\nCorreo: ${email}\nIdioma de la página: ${input.lang}\n\n${input.message.trim()}`;
  const html = `<p><strong>Nombre:</strong> ${escapeHtml(name)}<br><strong>Correo:</strong> ${escapeHtml(email)}<br><strong>Idioma:</strong> ${input.lang}</p><p style="white-space:pre-wrap">${escapeHtml(input.message.trim())}</p>`;

  // Import dinámico: solo se carga cuando hay que enviar.
  const { createTransport } = await import('nodemailer');
  const transport = createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: true, // TLS implícito (puerto 465)
    // El certificado es del nombre público; dentro de Docker el host es otro.
    tls: { servername: process.env.SMTP_TLS_SERVERNAME ?? host },
    auth: { user, pass },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });
  await transport.sendMail({
    from,
    to,
    replyTo: email,
    subject: `[Portafolio] ${name}`.slice(0, 120),
    text,
    html,
  });
}
