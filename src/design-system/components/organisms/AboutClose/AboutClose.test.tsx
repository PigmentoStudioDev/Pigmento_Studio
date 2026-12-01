import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { AboutClose } from "./AboutClose";
import styles from "./AboutClose.module.scss";

const PROPS = {
  text: "¿Tienes una marca que merece este nivel de cuidado?",
  linkLabel: "Escríbenos",
  href: "/contacto",
};

describe("AboutClose", () => {
  it("la frase se lee y el enlace lleva a contacto", () => {
    render(<AboutClose {...PROPS} />);

    expect(screen.getByText(PROPS.text)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Escríbenos/ })).toHaveAttribute("href", "/contacto");
  });

  it("no lleva formulario ni controles de entrada", () => {
    render(<AboutClose {...PROPS} />);

    expect(screen.queryAllByRole("textbox")).toHaveLength(0);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("toda clase que pide el TSX existe en la hoja", () => {
    const usadas = ["root", "text", "link"];
    for (const c of usadas) expect(styles[c], `styles.${c}`).toBeDefined();
    expect(Object.keys(styles)).toHaveLength(usadas.length);
  });

  it("no tiene violaciones de accesibilidad", async () => {
    const { container } = render(<AboutClose {...PROPS} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
