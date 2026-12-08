#!/usr/bin/env node
/**
 * Clona la base de produccion (Turso) a un SQLite local para desarrollar sin leer prod.
 *
 * Desarrollar contra Turso gasta la cuota del plan gratuito: en modo dev cada recarga
 * vuelve a consultar, y fue parte de lo que la agoto. Este script lee la base UNA vez
 * (cada fila una sola vez) y escribe una copia que el dev usa con DATABASE_URI=file:.
 *
 * Sin dependencias nuevas: habla con Turso por su API HTTP (Hrana, /v2/pipeline) y
 * escribe con node:sqlite. Las credenciales llegan por entorno y nunca se imprimen.
 *
 *   SOURCE_DATABASE_URI=libsql://... SOURCE_DATABASE_AUTH_TOKEN=... node scripts/db-clone.mjs [destino.db]
 */
import { existsSync, renameSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';

const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');

/** Un valor de Hrana a su valor de SQLite. Los enteros llegan como texto para no perder precision. */
export function fromHrana(value) {
  switch (value.type) {
    case 'null':
      return null;
    case 'integer':
      return BigInt(value.value);
    case 'float':
      return Number(value.value);
    case 'text':
      return value.value;
    case 'blob':
      return Buffer.from(value.base64, 'base64');
    default:
      throw new Error(`tipo de Hrana desconocido: ${value.type}`);
  }
}

/** Un `execute` sobre la API HTTP de Turso: devuelve { cols, rows } con valores ya convertidos. */
export function hranaExecutor(uri, token) {
  const url = `${uri.replace(/^libsql:\/\//, 'https://')}/v2/pipeline`;

  return async (sql) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ requests: [{ type: 'execute', stmt: { sql } }, { type: 'close' }] }),
    });
    if (!response.ok) throw new Error(`Turso respondio ${response.status}: ${(await response.text()).slice(0, 200)}`);

    const [first] = (await response.json()).results;
    if (first.type !== 'ok') throw new Error(`consulta rechazada: ${first.error?.message ?? 'sin detalle'}`);

    const { cols, rows } = first.response.result;
    return { cols: cols.map((col) => col.name), rows: rows.map((row) => row.map(fromHrana)) };
  };
}

const quote = (name) => `"${name.replaceAll('"', '""')}"`;

/**
 * Copia esquema y filas de `execute` a `target` (una DatabaseSync vacia). Tablas primero,
 * luego filas, y al final indices y triggers: crear indices antes de insertar los
 * mantendria en cada fila.
 */
export async function cloneDatabase(execute, target) {
  const { rows: objects } = await execute(
    "SELECT type, name, sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY rowid",
  );
  const tables = objects.filter(([type]) => type === 'table');
  const rest = objects.filter(([type]) => type !== 'table');

  target.exec('PRAGMA foreign_keys = OFF;');
  target.exec('BEGIN;');
  for (const [, , sql] of tables) target.exec(sql);

  const counts = {};
  for (const [, name] of tables) {
    const { cols, rows } = await execute(`SELECT * FROM ${quote(name)}`);
    counts[name] = rows.length;
    if (rows.length === 0) continue;
    const insert = target.prepare(
      `INSERT INTO ${quote(name)} (${cols.map(quote).join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
    );
    for (const row of rows) insert.run(...row);
  }

  for (const [, , sql] of rest) target.exec(sql);
  target.exec('COMMIT;');
  target.exec('PRAGMA foreign_keys = ON;');

  return counts;
}

async function main() {
  const uri = process.env.SOURCE_DATABASE_URI;
  const token = process.env.SOURCE_DATABASE_AUTH_TOKEN;
  if (!uri || !token) {
    console.error('Faltan SOURCE_DATABASE_URI y SOURCE_DATABASE_AUTH_TOKEN (la base de origen, no la local).');
    process.exit(1);
  }

  const destination = process.argv[2] ?? 'pigmento.db';
  // Se escribe al lado y se renombra al final: un clon a medias nunca pisa la copia buena.
  const partial = `${destination}.partial`;
  rmSync(partial, { force: true });

  const target = new DatabaseSync(partial);
  try {
    const counts = await cloneDatabase(hranaExecutor(uri, token), target);
    target.close();
    if (existsSync(destination)) rmSync(destination);
    renameSync(partial, destination);
    const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
    console.log(`${Object.keys(counts).length} tablas, ${total} filas -> ${destination}`);
  } catch (error) {
    target.close();
    rmSync(partial, { force: true });
    console.error(`clon fallido: ${error.message}`);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
