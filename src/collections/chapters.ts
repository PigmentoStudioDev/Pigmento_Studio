/**
 * Las tres secciones de la ficha de un caso, en orden de lectura. La tool de MCP y el
 * campo `chapters` comparten esta lista: si se separan, la tool acepta una clave que el
 * panel no sabe guardar.
 */
export const CHAPTER_KEYS = ['introduccion', 'desarrollo', 'resultado'] as const;

export type ChapterKey = (typeof CHAPTER_KEYS)[number];
