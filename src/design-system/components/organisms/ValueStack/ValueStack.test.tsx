import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { ValueStack, type ValueStackProps } from "./ValueStack";

const PROPS: ValueStackProps = {
  title: "Cómo lo hacemos",
  values: [
    { title: "Hablas con quien lo hace", text: "Sin ejecutivos de cuenta." },
    { title: "Pensado para durar", text: "Decisiones que siguen funcionando." },
  ],
  cta: { label: "Conoce al equipo", href: "/nosotros" },
  titleId: "valores",
};

describe("ValueStack", () => {
  it("la seccion se nombra con su h2 y cada valor es un h3 de una lista ordenada", () => {
    render(<ValueStack {...PROPS} />);

    expect(screen.getByRole("heading", { level: 2, name: "Cómo lo hacemos" })).toHaveAttribute("id", "valores");
    expect(screen.getByRole("list").tagName).toBe("OL");
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Hablas con quien lo hace",
      "Pensado para durar",
    ]);
  });

  it("el atajo al equipo es un enlace con un solo nombre", () => {
    render(<ValueStack {...PROPS} />);

    expect(screen.getByRole("link", { name: "Conoce al equipo" })).toHaveAttribute("href", expect.stringContaining("/nosotros"));
  });

  it("sin valores no se monta", () => {
    const { container } = render(<ValueStack {...PROPS} values={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("no tiene violaciones de accesibilidad", async () => {
    const { container } = render(<ValueStack {...PROPS} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
