import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorkCases, type WorkCasesProps } from "./WorkCases";

// gsap no se carga en el test: un import que acaba despues del entorno lo tumba en CI.
vi.mock("../../../motion/gsap", () => ({ loadMotion: () => new Promise(() => undefined), whenIdle: () => new Promise(() => undefined) }));

const IMAGE = { src: "/portfolio/01.png", width: 500, height: 500 };

const PROPS: WorkCasesProps = {
  title: "Trabajo destacado",
  label: "Casos",
  intro: "Una muestra.",
  ctaLabel: "Ver todo el trabajo",
  ctaHref: "/trabajo",
  caseLabel: "Ver caso",
  cases: [
    {
      client: "Calderoni",
      discipline: "Branding",
      href: "/trabajo/calderoni",
      image: IMAGE,
    },
  ],
};

describe("WorkCases", () => {
  /**
   * La portada y la linea llevan al mismo caso: el lector de pantalla y el
   * tabulador encuentran UN enlace por caso, con el nombre del cliente.
   */
  it("cada caso expone un solo enlace, con su cliente en el nombre", () => {
    render(<WorkCases {...PROPS} />);

    const links = screen.getAllByRole("link", { name: /Calderoni/ });
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", expect.stringContaining("/trabajo/calderoni"));
  });
});

describe("WorkCases en linea", () => {
  /** Sin la cabecera de strip la seccion sigue teniendo nombre: un h2, no un rotulo suelto. */
  it("la variante en linea conserva el titular de la seccion", () => {
    render(<WorkCases {...PROPS} header="line" titleId="trabajo" />);

    expect(screen.getByRole("heading", { level: 2, name: "Trabajo destacado" })).toHaveAttribute("id", "trabajo");
    // El atajo al archivo va solo al pie: arriba y abajo eran dos enlaces al mismo destino.
    expect(screen.queryByRole("link", { name: /Ver todo el trabajo/ })).toBeNull();
  });
});

describe("WorkCases con cierre", () => {
  /** Quien llega al pie de la rejilla tiene el archivo entero a mano, al mismo destino que el atajo de arriba. */
  it("el cierre bajo la rejilla lleva al archivo", () => {
    render(<WorkCases {...PROPS} header="line" closingLabel="Ver todos los proyectos" />);

    expect(screen.getByRole("link", { name: /Ver todos los proyectos/ })).toHaveAttribute(
      "href",
      expect.stringContaining("/trabajo"),
    );
  });
});
