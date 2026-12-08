import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { Services, type ServicesProps } from "./Services";

// gsap no se carga en el test: un import que acaba despues del entorno lo tumba en CI.
vi.mock("../../../motion/gsap", () => ({ loadMotion: () => new Promise(() => undefined), whenIdle: () => new Promise(() => undefined) }));

const PROPS: ServicesProps = {
  title: "Cuatro disciplinas que trabajan juntas.",
  services: [
    { key: "branding", name: "Branding", text: "Nombre y sistema.", image: { src: "/portfolio/01.png", width: 522, height: 522 } },
    { key: "motion", name: "Motion", text: "Animacion y video." },
  ],
  titleId: "servicios",
};

describe("Services", () => {
  it("abre con la cabecera del hero: titular h2 con el id de la seccion y su entradilla", () => {
    render(<Services {...PROPS} label="Servicios" intro="Una marca no vive en una sola pieza." />);

    expect(screen.getByRole("heading", { level: 2 })).toHaveAttribute("id", "servicios");
    expect(screen.getByText("Una marca no vive en una sola pieza.")).toBeInTheDocument();
  });

  it("cada disciplina es un h3 con su indice al lado", () => {
    render(<Services {...PROPS} />);

    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Branding", "Motion"]);
    expect(screen.getByText("[02]")).toBeInTheDocument();
  });

  it("la foto es decorativa y sin foto la tarjeta no pinta marco", () => {
    const { container } = render(<Services {...PROPS} />);

    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
    expect(screen.queryByRole("img")).toBeNull();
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
