// JavaScript del navegador: navegación lateral, diagramas desplegables y formulario de contacto.

// ---------- Navegación lateral: resalta la sección visible ----------
function initSideNav() {
  const nav = document.querySelector<HTMLElement>('[data-sidenav]');
  if (!nav || !('IntersectionObserver' in window)) return;
  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[data-target]'));
  const byId = new Map(links.map((a) => [a.dataset.target as string, a]));

  const setActive = (id: string) => {
    for (const [key, a] of byId) {
      const on = key === id;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
    },
    { rootMargin: '-40% 0px -55% 0px' },
  );
  for (const id of byId.keys()) {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  }
}

// ---------- Listas de diagramas desplegables ----------
function initToggles() {
  document.querySelectorAll<HTMLButtonElement>('button.toggle').forEach((btn) => {
    const panel = document.getElementById(btn.dataset.toggle ?? '');
    if (!panel) return;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.hidden = open;
      btn.textContent = open ? (btn.dataset.show ?? '') : (btn.dataset.hide ?? '');
    });
  });
}

// ---------- Formulario de contacto ----------
type State = 'idle' | 'sending' | 'sent';

interface TurnstileApi {
  reset: () => void;
}

function initContact() {
  const root = document.querySelector<HTMLElement>('[data-contact]');
  if (!root) return;

  const form = root.querySelector<HTMLFormElement>('form')!;
  const errorBox = root.querySelector<HTMLElement>('[data-error]')!;
  const counter = root.querySelector<HTMLElement>('[data-count]')!;
  const message = form.elements.namedItem('message') as HTMLTextAreaElement;
  const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-state-panel]'));
  const t = {
    name: root.dataset.errName ?? '',
    email: root.dataset.errEmail ?? '',
    msg: root.dataset.errMsg ?? '',
    server: root.dataset.errServer ?? '',
    rate: root.dataset.errRate ?? '',
    captcha: root.dataset.errCaptcha ?? '',
  };

  const show = (state: State) => {
    for (const p of panels) p.hidden = p.dataset.statePanel !== state;
  };
  const fail = (text: string, field?: HTMLElement) => {
    errorBox.textContent = text;
    errorBox.hidden = false;
    form.querySelectorAll('.fld').forEach((f) => f.classList.remove('invalid'));
    field?.classList.add('invalid');
    field?.focus();
  };

  message.addEventListener('input', () => {
    counter.textContent = String(message.value.length);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.hidden = true;

    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const text = String(data.get('message') ?? '').trim();

    // Misma validación que el servidor (el servidor es la que manda).
    if (name.length < 2) return fail(t.name, form.elements.namedItem('name') as HTMLElement);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(t.email, form.elements.namedItem('email') as HTMLElement);
    if (text.length < 10) return fail(t.msg, message);

    show('sending');
    const started = Date.now();
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          message: text,
          website: String(data.get('website') ?? ''),
          lang: root.dataset.lang ?? 'es',
          turnstile: String(data.get('cf-turnstile-response') ?? ''),
        }),
      });
      // La animación de "transmitiendo" se ve al menos un instante.
      const wait = 900 - (Date.now() - started);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));

      if (res.ok) {
        show('sent');
        form.reset();
        counter.textContent = '0';
        return;
      }
      show('idle');
      const body = await res.json().catch(() => ({}) as { code?: string });
      const code = (body as { code?: string }).code;
      if (res.status === 429) fail(t.rate);
      else if (code === 'captcha') fail(t.captcha);
      else if (code === 'name') fail(t.name, form.elements.namedItem('name') as HTMLElement);
      else if (code === 'email') fail(t.email, form.elements.namedItem('email') as HTMLElement);
      else if (code === 'message') fail(t.msg, message);
      else fail(t.server);
    } catch {
      show('idle');
      fail(t.server);
    } finally {
      (window as unknown as { turnstile?: TurnstileApi }).turnstile?.reset();
    }
  });

  root.querySelector('[data-again]')?.addEventListener('click', () => show('idle'));
}

initSideNav();
initToggles();
initContact();
