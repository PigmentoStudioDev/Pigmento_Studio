import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { Services, type ServicesProps } from "./Services";

const PROPS: ServicesProps = {
  title: "Cuatro disciplinas que trabajan juntas.",
  services: [
    {
      key: "branding",
      name: "Branding",
      text: "Nombre y sistema.",
      family: "pink",
      image: { src: "/portfolio/01.png", width: 500, height: 500 },
    },
    { key: "motion", name: "Motion", text: "Animacion y video.", family: "periwinkle" },
  ],
  titleId: "servicios",
};

describe("Services", () => {
  it("el titular lleva el id que nombra la seccion", () => {
    render(<Services {...PROPS} />);

    expect(screen.getByRole("heading", { level: 2 })).toHaveAttribute("id", "servicios");
  });

  it("cada tarjeta se nombra solo por el servicio, sin el numero, y no navega", () => {
    render(<Services {...PROPS} />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual([
      "Branding",
      "Motion",
    ]);
  });

  it("las disciplinas se leen como lista ordenada", () => {
    render(<Services {...PROPS} />);

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("list").tagName).toBe("OL");
  });

  /** La portada es decorativa: el nombre de la disciplina ya esta en su h3. */
  it("la portada de la disciplina es decorativa y sin ella la tarjeta sigue", () => {
    const { container } = render(<Services {...PROPS} />);

    const images = container.querySelectorAll("img");
    expect(images).toHaveLength(1);
    expect(images[0]).toHaveAttribute("alt", "");
  });

  it("sin servicios no se monta", () => {
    const { container } = render(<Services {...PROPS} services={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("no tiene violaciones de accesibilidad", async () => {
    const { container } = render(<Services {...PROPS} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
