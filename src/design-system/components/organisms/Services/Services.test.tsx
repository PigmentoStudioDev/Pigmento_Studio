import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { Services, type ServicesProps } from "./Services";

const PROPS: ServicesProps = {
  title: "Servicios",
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
  it("el indice se nombra con el titular de la seccion y salta a cada disciplina", () => {
    render(<Services {...PROPS} />);

    expect(screen.getByRole("heading", { level: 2 })).toHaveAttribute("id", "servicios");
    const index = screen.getByRole("navigation", { name: "Servicios" });
    expect(index.querySelectorAll("a")[1]).toHaveAttribute("href", "#servicio-motion");
  });

  it("cada disciplina lleva su nombre y su frase en el mismo titular", () => {
    render(<Services {...PROPS} />);

    expect(screen.getAllByRole("heading", { level: 3 })[0]).toHaveTextContent("Branding. Marcas que tienen algo que decir.");
  });

  /** Sin oferta en el CMS no se pinta una lista vacia. */
  it("las placas son lo que se contrata, y sin oferta no hay lista", () => {
    render(<Services {...PROPS} />);

    expect(screen.getByText("Identidad de marca")).toBeInTheDocument();
    const motion = document.getElementById("servicio-motion");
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
