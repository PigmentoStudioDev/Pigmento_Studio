/**
 * Las cuatro disciplinas con pagina de servicio. El campo `slug` de la coleccion, la tool de
 * MCP y las rutas del sitio comparten esta lista: si se separan, la tool acepta una disciplina
 * que el sitio no sabe pintar.
 */
export const SERVICE_KEYS = ['branding', 'motion', 'marketing', 'web'] as const;

export type ServiceKey = (typeof SERVICE_KEYS)[number];

export const isServiceKey = (value: unknown): value is ServiceKey =>
  (SERVICE_KEYS as readonly unknown[]).includes(value);
