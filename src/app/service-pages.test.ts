import { describe, expect, it } from "vitest";
import { getServiceForm, type ServicePageContent } from "./service-pages";

const content = {
  title: "Marketing",
  description: "d",
  hero: { title: "h" },
  process: { phases: [], paragraphs: [] },
  faq: { items: [] },
  cta: { title: "c", topics: ["Campanas", "Redes"] },
} as ServicePageContent;

describe("paginas de servicio", () => {
  /** El valor de cada tema es el del servicio y su posicion, no el texto: asi es igual en es y en. */
  it("los temas del formulario se identifican por servicio y posicion, no por idioma", () => {
    const ids = getServiceForm(content, "marketing")?.topics.map((topic) => topic.value);

    expect(ids).toEqual(["marketing-1", "marketing-2"]);
  });
});
