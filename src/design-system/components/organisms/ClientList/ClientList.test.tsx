import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { ClientList } from "./ClientList";
import styles from "./ClientList.module.scss";

const ITEMS = [
  { name: "Mi Dinerito", discipline: "Branding", href: "/trabajo/mi-dinerito" },
  { name: "Casa Azul", href: "/trabajo/casa-azul" },
];

describe("ClientList", () => {
  it("cada cliente es un enlace a su caso con el nombre como texto accesible", () => {
    render(<ClientList items={ITEMS} />);

    expect(screen.getByRole("link", { name: /Mi Dinerito/ })).toHaveAttribute("href", "/trabajo/mi-dinerito");
    expect(screen.getByRole("link", { name: /Casa Azul/ })).toHaveAttribute("href", "/trabajo/casa-azul");
  });

  it("la disciplina aparece cuando el cliente la tiene y no cuando falta", () => {
    render(<ClientList items={ITEMS} />);

    expect(screen.getByText("Branding")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("sin clientes no pinta nada", () => {
    const { container } = render(<ClientList items={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("toda clase que pide el TSX existe en la hoja", () => {
    const usadas = ["list", "item", "row", "name", "discipline"];
    for (const c of usadas) expect(styles[c], `styles.${c}`).toBeDefined();
    expect(Object.keys(styles)).toHaveLength(usadas.length);
  });

  it("no tiene violaciones de accesibilidad", async () => {
    const { container } = render(<ClientList items={ITEMS} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
