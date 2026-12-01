import { describe, expect, it } from "vitest";
import en from "@/i18n/messages/en.json";
import es from "@/i18n/messages/es.json";
import { getTestimonials } from "./testimonials";

const DICCIONARIOS = { es, en } as const;
const PLACEHOLDER = /nombre apellido|name surname|^cargo$|^role$|^empresa$|^company$/i;

describe("testimonials", () => {
  /** Las seis citas de maqueta volvieron a produccion firmadas "Nombre Apellido": una cita sin autor real es una afirmacion falsa. */
  it.each(Object.keys(DICCIONARIOS) as (keyof typeof DICCIONARIOS)[])(
    "ninguna cita publicada va firmada con un placeholder en %s",
    (idioma) => {
      const bloque = DICCIONARIOS[idioma].home.testimonials as Record<string, unknown>;
      const leer = (key: string) =>
        key.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown>)?.[part], bloque);
      const t = Object.assign((key: string) => String(leer(key) ?? ""), {
        has: (key: string) => leer(key) !== undefined,
      });

      for (const cita of getTestimonials(t).testimonials) {
        expect(`${cita.author} ${cita.role} ${cita.company}`).not.toMatch(PLACEHOLDER);
      }
    },
  );
});
