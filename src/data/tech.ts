import { brand } from '@/data/brandIcons';

/** Iconos de línea para tecnologías o conceptos sin logo de marca. */
export const generic: Record<string, string> = {
  sql: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  ddd: 'M12 2.5l8 4.6v9.8l-8 4.6-8-4.6V7.1z',
  events: 'M4 6h16M4 12h10M4 18h16',
  clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2',
  migrate: 'M4 12h13M13 7l5 5-5 5M4 6h6M4 18h6',
  vector: 'M4 20L20 4M4 4h4M16 20h4',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  face: 'M12 6.5a3.5 3.5 0 110 7 3.5 3.5 0 010-7zM5 20c1-4 4-6 7-6s6 2 7 6M3 8V4h4M21 8V4h-4',
  chat: 'M4 5h16v11H9l-5 4z',
  server: 'M3 4h18v6H3zM3 14h18v6H3zM7 7h.01M7 17h.01',
};

export type Level = 1 | 2 | 3;

export interface TechItem {
  name: string;
  level: Level;
  /** Clave en `brand` (logo de marca) o en `generic` (icono de línea). */
  icon: string;
}

export interface TechGroup {
  /** Clave de traducción del título (g1…g6). */
  key: 'g1' | 'g2' | 'g3' | 'g4' | 'g5' | 'g6';
  items: TechItem[];
}

export const techGroups: TechGroup[] = [
  {
    key: 'g1',
    items: [
      { name: 'Python', level: 3, icon: 'python' },
      { name: 'TypeScript', level: 2, icon: 'typescript' },
      { name: 'JavaScript', level: 2, icon: 'javascript' },
      { name: 'SQL', level: 2, icon: 'sql' },
      { name: 'Bash', level: 1, icon: 'gnubash' },
    ],
  },
  {
    key: 'g2',
    items: [
      { name: 'FastAPI', level: 3, icon: 'fastapi' },
      { name: 'DDD · CQRS · hexagonal', level: 3, icon: 'ddd' },
      { name: 'Event sourcing', level: 3, icon: 'events' },
      { name: 'Hono', level: 2, icon: 'hono' },
      { name: 'tRPC', level: 2, icon: 'trpc' },
      { name: 'Celery', level: 2, icon: 'celery' },
      { name: 'Procrastinate', level: 3, icon: 'clock' },
    ],
  },
  {
    key: 'g3',
    items: [
      { name: 'SQLAlchemy', level: 3, icon: 'sqlalchemy' },
      { name: 'PostgreSQL', level: 3, icon: 'postgresql' },
      { name: 'Alembic', level: 3, icon: 'migrate' },
      { name: 'Redis', level: 3, icon: 'redis' },
      { name: 'RabbitMQ', level: 3, icon: 'rabbitmq' },
      { name: 'MongoDB · Beanie', level: 3, icon: 'mongodb' },
      { name: 'pgvector', level: 1, icon: 'vector' },
    ],
  },
  {
    key: 'g4',
    items: [
      { name: 'React', level: 3, icon: 'react' },
      { name: 'Vite', level: 3, icon: 'vite' },
      { name: 'TanStack Router', level: 3, icon: 'tanstack' },
      { name: 'TanStack Start', level: 1, icon: 'tanstack' },
    ],
  },
  {
    key: 'g5',
    items: [
      { name: 'YOLOv8', level: 1, icon: 'ultralytics' },
      { name: 'InsightFace', level: 1, icon: 'face' },
      { name: 'ONNX Runtime', level: 1, icon: 'onnx' },
      { name: 'LLMs (APIs)', level: 1, icon: 'chat' },
    ],
  },
  {
    key: 'g6',
    items: [
      { name: 'Docker', level: 3, icon: 'docker' },
      { name: 'Git · GitHub', level: 3, icon: 'github' },
      { name: 'GitHub Actions', level: 3, icon: 'githubactions' },
      { name: 'Coolify', level: 3, icon: 'coolify' },
      { name: 'Dokploy', level: 2, icon: 'server' },
      { name: 'Cloudflare', level: 1, icon: 'cloudflare' },
    ],
  },
];

export function iconFor(key: string): { kind: 'brand' | 'line'; d: string } {
  if (brand[key]) return { kind: 'brand', d: brand[key] };
  return { kind: 'line', d: generic[key] ?? generic.ddd };
}
