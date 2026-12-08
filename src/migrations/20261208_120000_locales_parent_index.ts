import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

/**
 * Indice por `_parent_id` en cada tabla `*_locales`.
 *
 * El adaptador crea en ellas un unico indice, `(_locale, _parent_id)`, y lee los campos
 * traducidos con subconsultas correlacionadas que filtran SOLO por `_parent_id`: con
 * `_locale` delante el indice no sirve y SQLite recorre la tabla entera por cada fila
 * padre. Medido con EXPLAIN QUERY PLAN sobre las consultas de un build: 492 recorridos
 * completos antes, 0 despues. En Turso cada fila recorrida cuenta como leida, y eso
 * agoto la cuota del plan gratuito.
 *
 * Las tablas se leen de sqlite_master y no de una lista escrita: el adaptador crea una
 * por cada campo localizado anidado (65 hoy) y una lista a mano se quedaria corta con
 * la siguiente coleccion. Solo indices: no toca datos ni el esquema de Payload, y el
 * snapshot de migrate:create no los conoce, asi que ninguna migracion generada los
 * borra.
 */
const SUFFIX = '_parent_idx'

async function localesTables(db: MigrateUpArgs['db']): Promise<string[]> {
  const rows = await db.all<{ name: string }>(
    sql`SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%!_locales' ESCAPE '!'`,
  )
  return rows.map((row) => row.name)
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const table of await localesTables(db)) {
    await db.run(sql.raw(`CREATE INDEX IF NOT EXISTS "${table}${SUFFIX}" ON "${table}" ("_parent_id");`))
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const table of await localesTables(db)) {
    await db.run(sql.raw(`DROP INDEX IF EXISTS "${table}${SUFFIX}";`))
  }
}
