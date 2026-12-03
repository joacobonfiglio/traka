import type { CollectionEntry } from 'astro:content';

/**
 * A dónde lleva la tarjeta de un proyecto: a su página de caso cuando la tiene,
 * y si no, directo a su página estática de `public/` (`sitio`). El schema de la
 * colección garantiza que un proyecto sin caso siempre trae `sitio`.
 */
export const destinoProyecto = (p: CollectionEntry<'proyectos'>): string =>
  p.data.caso ? `/proyectos/${p.id}/` : p.data.sitio;
