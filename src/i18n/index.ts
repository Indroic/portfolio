import { es, type Dict } from '@/i18n/es';
import { en } from '@/i18n/en';

export type Lang = 'es' | 'en';

const dicts: Record<Lang, Dict> = { es, en };

export function getDict(lang: Lang): Dict {
  return dicts[lang] ?? es;
}

/** Ruta de cada idioma: español en la raíz, inglés bajo /en/. */
export function pathFor(lang: Lang): string {
  return lang === 'en' ? '/en/' : '/';
}
