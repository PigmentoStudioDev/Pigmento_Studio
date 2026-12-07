import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WorkCases, type WorkCasesProps } from "./WorkCases";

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
      images: [IMAGE, { ...IMAGE, src: "/portfolio/02.png" }, { ...IMAGE, src: "/portfolio/03.png" }],
    },
  ],
};

describe("WorkCases", () => {
  /**
   * Las tres piezas y la linea llevan al mismo caso: el lector de pantalla y el
   * tabulador encuentran UN enlace por caso, con el nombre del cliente.
   */
  it("cada caso expone un solo enlace, con su cliente en el nombre", () => {
    render(<WorkCases {...PROPS} />);

    const links = screen.getAllByRole("link", { name: /Calderoni/ });
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", expect.stringContaining("/trabajo/calderoni"));
  });
});
