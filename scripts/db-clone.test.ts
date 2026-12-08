import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { cloneDatabase, fromHrana } from "./db-clone.mjs";

type Row = Record<string, unknown>;
interface Sqlite {
  exec(sql: string): void;
  prepare(sql: string): { all(...params: unknown[]): Row[]; run(...params: unknown[]): void; columns(): { name: string }[] };
}
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as {
  DatabaseSync: new (path: string) => Sqlite;
};

/** Un `execute` como el de Turso, pero contra otra base local. */
function executorFor(source: Sqlite) {
  return async (sql: string) => {
    const statement = source.prepare(sql);
    const rows = statement.all();
    const cols = statement.columns().map((col) => col.name);
    return { cols, rows: rows.map((row) => cols.map((col) => row[col])) };
  };
}

describe("clon de la base", () => {
  it("copia esquema, filas e indices", async () => {
    const source = new DatabaseSync(":memory:");
    source.exec(`
      CREATE TABLE projects (id INTEGER PRIMARY KEY, slug TEXT NOT NULL);
      CREATE TABLE projects_locales (id INTEGER PRIMARY KEY, title TEXT, _locale TEXT, _parent_id INTEGER);
      CREATE INDEX projects_locales_parent_idx ON projects_locales (_parent_id);
      INSERT INTO projects (slug) VALUES ('onyx'), ('calderoni');
      INSERT INTO projects_locales (title, _locale, _parent_id) VALUES ('Onyx', 'es', 1), ('Onyx', 'en', 1);
    `);
    const target = new DatabaseSync(":memory:");

    const counts = await cloneDatabase(executorFor(source), target);

    expect(counts).toEqual({ projects: 2, projects_locales: 2 });
    expect(target.prepare("SELECT slug FROM projects ORDER BY id").all()).toEqual([{ slug: "onyx" }, { slug: "calderoni" }]);
    expect(target.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND name = 'projects_locales_parent_idx'").all()).toHaveLength(1);
  });

  it("convierte los valores de Hrana sin perder enteros grandes", () => {
    expect(fromHrana({ type: "integer", value: "9007199254740993" })).toBe(BigInt("9007199254740993"));
    expect(fromHrana({ type: "null" })).toBeNull();
    expect(fromHrana({ type: "blob", base64: "aGk=" }).toString()).toBe("hi");
  });
});
