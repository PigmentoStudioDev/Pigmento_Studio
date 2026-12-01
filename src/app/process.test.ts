import { describe, expect, it } from "vitest";
import en from "@/i18n/messages/en.json";
import es from "@/i18n/messages/es.json";
import { getProcess } from "./process";

const DICCIONARIOS = { es, en } as const;

describe("process", () => {
  /** next-intl pinta la clave cruda cuando falta una traduccion: una fase sin texto sale como "phases.x.lead". */
  it.each(Object.keys(DICCIONARIOS) as (keyof typeof DICCIONARIOS)[])(
    "cada fase tiene titulo, frase y texto en %s",
    (idioma) => {
      const process = DICCIONARIOS[idioma].home.process as Record<string, unknown>;
      const t = (key: string) =>
        key.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown>)?.[part], process) as string;

      const { phases } = getProcess(t);

      expect(phases).toHaveLength(4);
      for (const phase of phases) {
        expect(phase.title).toBeTruthy();
        expect(phase.lead).toBeTruthy();
        expect(phase.text).toBeTruthy();
      }
    },
  );
});
