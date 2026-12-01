import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { AboutManifesto } from "./AboutManifesto";
import styles from "./AboutManifesto.module.scss";

const PROPS = {
  statement: "Pigmento es un estudio creativo independiente.",
  label: "01 — El estudio",
  paragraphs: ["Más de once años de práctica.", "Nuestro trabajo abarca identidades."],
};

describe("AboutManifesto", () => {
  it("pinta la declaracion, la etiqueta y todos los parrafos", () => {
    render(<AboutManifesto {...PROPS} />);

    expect(screen.getByText(PROPS.statement)).toBeInTheDocument();
    expect(screen.getByText(PROPS.label)).toBeInTheDocument();
    for (const text of PROPS.paragraphs) expect(screen.getByText(text)).toBeInTheDocument();
  });

  it("no lleva encabezados ni enlaces: es un bloque de lectura", () => {
    render(<AboutManifesto {...PROPS} />);

    expect(screen.queryAllByRole("heading")).toHaveLength(0);
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("toda clase que pide el TSX existe en la hoja", () => {
    const usadas = ["root", "statement", "columns", "label", "body", "text"];
    for (const c of usadas) expect(styles[c], `styles.${c}`).toBeDefined();
    expect(Object.keys(styles)).toHaveLength(usadas.length);
  });

  it("no tiene violaciones de accesibilidad", async () => {
    const { container } = render(<AboutManifesto {...PROPS} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
