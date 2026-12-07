import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { CaseSplit, type CaseSplitProps } from "./CaseSplit";

const piece = (src: string, frame: "wide" | "portrait" = "wide") => ({
  src,
  alt: `Pieza ${src}`,
  width: 1600,
  height: 900,
  frame,
});

const PROPS: CaseSplitProps = {
  titleId: "proyecto",
  title: "Sala Colima",
  tagline: "El sonido perfecto",
  back: { label: "Volver al trabajo", href: "/trabajo" },
  rows: [[piece("/a.jpg")], [piece("/b.jpg", "portrait"), piece("/c.jpg", "portrait")]],
  facts: [
    { term: "Cliente", value: "Sala Colima" },
    { term: "Año", value: "2025" },
  ],
  factsLabel: "Ficha",
  sections: [
    { key: "introduccion", title: "El reto", paragraphs: ["Una sala que suena."], points: [] },
    { key: "resultado", title: "El resultado", paragraphs: ["Una marca que vibra."], points: [] },
  ],
  panelLabel: "Sobre el proyecto",
  galleryLabel: "Galería",
  next: { label: "Siguiente proyecto", title: "Calderoni", href: "/trabajo/calderoni", image: piece("/n.jpg") },
};

describe("CaseSplit", () => {
  it("el titular nombra el caso y la vuelta lleva al trabajo", () => {
    render(<CaseSplit {...PROPS} />);

    expect(screen.getByRole("heading", { level: 1, name: "Sala Colima" })).toHaveAttribute("id", "proyecto");
    expect(screen.getByRole("link", { name: /Volver al trabajo/ })).toHaveAttribute("href", "/trabajo");
  });

  it("el siguiente caso cierra el panel y lleva a su pagina", () => {
    render(<CaseSplit {...PROPS} />);

    const panel = screen.getByRole("complementary", { name: "Sobre el proyecto" });
    expect(within(panel).getByRole("link", { name: "Siguiente proyecto Calderoni" })).toHaveAttribute("href", "/trabajo/calderoni");
  });

  it("cada fila de la rejilla lleva sus piezas: una a lo ancho o dos a medias", () => {
    render(<CaseSplit {...PROPS} />);

    const rows = within(screen.getByRole("list", { name: "Galería" })).getAllByRole("listitem");
    expect(rows.map((row) => within(row).getAllByRole("img").length)).toEqual([1, 2]);
  });

  it("la ficha abre de entrada y cada capitulo es un desplegable cerrado", () => {
    render(<CaseSplit {...PROPS} />);

    const panel = screen.getByRole("complementary", { name: "Sobre el proyecto" });
    const items = panel.querySelectorAll("details");
    expect([...items].map((item) => item.open)).toEqual([true, false, false]);
    expect(within(panel).getByText("Una sala que suena.")).toBeInTheDocument();
  });

  it("no tiene violaciones de accesibilidad", async () => {
    const { container } = render(<CaseSplit {...PROPS} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
