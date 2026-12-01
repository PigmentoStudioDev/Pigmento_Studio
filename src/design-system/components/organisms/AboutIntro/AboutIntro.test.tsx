import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { AboutIntro } from "./AboutIntro";
import styles from "./AboutIntro.module.scss";

const PROPS = {
  title: "Four disciplines. One studio.",
  subtitle: "Especialistas en cada disciplina.",
  titleId: "titulo",
};

describe("AboutIntro", () => {
  it("el titular es el encabezado principal de la pagina con su id", () => {
    render(<AboutIntro {...PROPS} />);

    const heading = screen.getByRole("heading", { level: 1, name: PROPS.title });
    expect(heading).toHaveAttribute("id", "titulo");
  });

  it("la frase de apoyo se lee como texto y no como encabezado", () => {
    render(<AboutIntro {...PROPS} />);

    expect(screen.getByText(PROPS.subtitle)).toBeInTheDocument();
    expect(screen.getAllByRole("heading")).toHaveLength(1);
  });

  it("toda clase que pide el TSX existe en la hoja", () => {
    const usadas = ["root", "title", "subtitle"];
    for (const c of usadas) expect(styles[c], `styles.${c}`).toBeDefined();
    expect(Object.keys(styles)).toHaveLength(usadas.length);
  });

  it("no tiene violaciones de accesibilidad", async () => {
    const { container } = render(<AboutIntro {...PROPS} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
