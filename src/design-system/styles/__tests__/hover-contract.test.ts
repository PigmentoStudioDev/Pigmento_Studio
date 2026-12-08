import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// En tactil :hover se queda pegado tras el toque. Todo hover propio va dentro de
// (hover: hover) and (pointer: fine), a mano o con los mixins de _hover.scss.
const ROOT = "src";
const SKIP = [/_hover\.scss$/];
const GUARD = /hover:\s*hover|@include\s+hover\.(on|or-focus|when)\b/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return files(full);
    return /\.s?css$/.test(name) && !SKIP.some((re) => re.test(full)) ? [full] : [];
  });
}

/** Lineas con un :hover que ningun bloque contenedor guarda. */
export function ungatedHovers(source: string): number[] {
  const css = source
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/\/\/[^\n]*/g, "");
  const stack: string[] = [];
  const hits: number[] = [];
  let header = "";
  let line = 1;
  for (const ch of css) {
    if (ch === "\n") line += 1;
    if (ch === "{") {
      stack.push(header);
      header = "";
    } else if (ch === "}") {
      stack.pop();
      header = "";
    } else if (ch === ";") {
      header = "";
    } else {
      header += ch;
      if (header.endsWith(":hover") && !stack.some((h) => GUARD.test(h)) && !GUARD.test(header)) hits.push(line);
    }
  }
  return hits;
}

describe("contrato de hover", () => {
  it("detecta un hover suelto y acepta uno guardado", () => {
    expect(ungatedHovers(".a:hover { color: red; }")).toEqual([1]);
    expect(ungatedHovers("@media (hover: hover) and (pointer: fine) {\n.a:hover { color: red; } }")).toEqual([]);
    expect(ungatedHovers(".l { @include hover.when { &:hover .r { opacity: 0; } } }")).toEqual([]);
  });

  it("ningun estilo propio aplica :hover en tactil", () => {
    const offenders = files(path.join(process.cwd(), ROOT))
      .map((f) => ({ f: path.relative(process.cwd(), f), lines: ungatedHovers(readFileSync(f, "utf8")) }))
      .filter(({ lines }) => lines.length)
      .map(({ f, lines }) => `${f}:${lines.join(",")}`);
    expect(offenders).toEqual([]);
  });
});
