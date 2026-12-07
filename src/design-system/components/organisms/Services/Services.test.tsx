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
      claim: "Marcas que tienen algo que decir.",
      text: "Nombre y sistema.",
      family: "pink",
      deliverables: ["Estrategia de marca", "Identidad de marca"],
    },
    { key: "motion", name: "Motion", text: "Animacion y video.", family: "periwinkle", deliverables: [] },
  ],
  titleId: "servicios",
};

describe("Services", () => {
  it("abre con la cabecera del hero: titular h2 con el id de la seccion y su entradilla", () => {
    render(<Services {...PROPS} label="Servicios" intro="Una marca no vive en una sola pieza." />);

    expect(screen.getByRole("heading", { level: 2 })).toHaveAttribute("id", "servicios");
    expect(screen.getByText("Una marca no vive en una sola pieza.")).toBeInTheDocument();
  });

  it("cada tarjeta se nombra con su disciplina y lleva su frase debajo", () => {
    render(<Services {...PROPS} />);

    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Branding", "Motion"]);
    expect(screen.getByText("Marcas que tienen algo que decir.")).toBeInTheDocument();
  });

  /** Sin oferta en el CMS no se pinta una lista vacia. */
  it("las placas son lo que se contrata, y sin oferta no hay lista", () => {
    render(<Services {...PROPS} />);

    expect(screen.getByText("Identidad de marca")).toBeInTheDocument();
    const motion = screen.getAllByRole("heading", { level: 3 })[1].closest("li");
    expect(motion?.querySelectorAll("ul")).toHaveLength(0);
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
