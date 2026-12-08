import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

// Por require y no import: el bundler de vitest no sabe empaquetar node:sqlite, y los
// tipos de Node del repo todavia no lo declaran.
type Row = Record<string, unknown>;
interface Sqlite {
  prepare(query: string): { all(...params: unknown[]): Row[] };
}
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as {
  DatabaseSync: new (path: string, options: { readOnly: boolean }) => Sqlite;
};

// Payload trata todo .ts de src/migrations como migracion, por eso vive aqui.
// Corre sobre la base que CI acaba de migrar (DATABASE_URI=file:./ci.db). Sin una base
// local migrada no hay nada que medir y se salta.
const file = process.env.DATABASE_URI?.startsWith("file:") ? process.env.DATABASE_URI.slice(5) : "";
const run = file && existsSync(file) ? it : it.skip;

describe("indices de las tablas de traduccion", () => {
  run("leer una traduccion por su padre usa indice, no recorre la tabla", () => {
    const db = new DatabaseSync(file, { readOnly: true });
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%!_locales' ESCAPE '!'")
      .all()
      .map((row) => String(row.name));

    const scanned = tables.filter((table) =>
      db
        .prepare(`EXPLAIN QUERY PLAN SELECT * FROM "${table}" WHERE "_parent_id" = ?`)
        .all(1)
        .some((row) => String(row.detail).startsWith("SCAN")),
    );

    expect(tables.length).toBeGreaterThan(0);
    expect(scanned).toEqual([]);
  });
});
