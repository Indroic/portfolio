// Datos de los proyectos que no dependen del idioma.
// Los textos traducidos están en src/i18n (clave `projects`).
export type ProjectId = 'acceso' | 'sgmm' | 'med';

export interface ProjectMeta {
  id: ProjectId;
  /** Icono de línea (ver ProjectIcon en Projects.astro). */
  icon: 'face' | 'gear' | 'pulse';
  repo: string;
  stack: string[];
  /** Carpeta de diagramas en GitHub. */
  docs: string;
}

const gh = (repo: string, path: string) => `https://github.com/Indroic/${repo}/tree/HEAD/${path}`;

export const projectsMeta: ProjectMeta[] = [
  {
    id: 'acceso',
    icon: 'face',
    repo: 'https://github.com/Indroic/access-control-system',
    stack: ['TypeScript', 'React 19', 'TanStack Start', 'Hono', 'tRPC', 'Python', 'FastAPI', 'pgvector', 'ONNX Runtime'],
    docs: gh('access-control-system', 'docs/diagramas'),
  },
  {
    id: 'sgmm',
    icon: 'gear',
    repo: 'https://github.com/Indroic/mantainer-system',
    stack: ['TypeScript', 'React', 'TanStack Start', 'Hono', 'tRPC', 'Python', 'FastAPI', 'PostgreSQL', 'Docker'],
    docs: gh('mantainer-system', 'docs/diagramas'),
  },
  {
    id: 'med',
    icon: 'pulse',
    repo: 'https://github.com/Indroic/medical-system',
    stack: ['React', 'Hono', 'Python', 'FastAPI', 'Celery', 'Redis', 'PostgreSQL', 'YOLOv8', 'Docker'],
    docs: gh('medical-system', 'docs/diagramas'),
  },
];
