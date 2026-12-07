import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { TestimonialCards, type TestimonialCardsProps } from "./TestimonialCards";

const PROPS: TestimonialCardsProps = {
  title: "Lo que dicen",
  titleId: "resenas",
  quoteLabel: "Comentario",
  testimonials: [
    { title: "Volvieron", quote: "Volvimos con el segundo proyecto.", author: "Ana Ruiz", role: "Directora", company: "Casa" },
    { quote: "Entendieron el negocio.", author: "Luis Paz", role: "Fundador", company: "Paz" },
  ],
};

describe("TestimonialCards", () => {
  it("la seccion se nombra con su h2 y cada cita lleva su firma", () => {
    render(<TestimonialCards {...PROPS} />);

    expect(screen.getByRole("heading", { level: 2, name: "Lo que dicen" })).toHaveAttribute("id", "resenas");
    expect(screen.getAllByRole("figure")).toHaveLength(2);
    expect(screen.getAllByRole("figure")[0]).toHaveTextContent("Ana Ruiz");
    expect(screen.getAllByRole("figure")[0]).toHaveTextContent("Directora, Casa");
  });

  it("el titular de cada resena es un h3 y la empresa del carril no se lee dos veces", () => {
    render(<TestimonialCards {...PROPS} />);

    expect(screen.getByRole("heading", { level: 3, name: "Volvieron" })).toBeInTheDocument();
    expect(screen.getAllByText("Casa")[0].closest("[aria-hidden]")).not.toBeNull();
  });

  /** La tira repite la coleccion para cerrar el bucle; el lector oye cada cita una vez. */
  it("las copias de la tira quedan fuera del arbol de accesibilidad", () => {
    const { container } = render(<TestimonialCards {...PROPS} />);

    expect(container.querySelectorAll("ul").length).toBeGreaterThan(1);
    expect(screen.getAllByRole("list")).toHaveLength(1);
  });

  it("sin citas no se monta", () => {
    const { container } = render(<TestimonialCards {...PROPS} testimonials={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("no tiene violaciones de accesibilidad", async () => {
    const { container } = render(<TestimonialCards {...PROPS} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
