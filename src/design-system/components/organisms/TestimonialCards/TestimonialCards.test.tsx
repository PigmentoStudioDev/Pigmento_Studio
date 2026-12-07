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
    expect(screen.getByText("Ana Ruiz")).toBeInTheDocument();
    expect(screen.getByText("Directora, Casa")).toBeInTheDocument();
  });

  it("el titular de cada resena es un h3 y la empresa del carril no se lee dos veces", () => {
    render(<TestimonialCards {...PROPS} />);

    expect(screen.getByRole("heading", { level: 3, name: "Volvieron" })).toBeInTheDocument();
    expect(screen.getAllByText("Casa")[0].closest("[aria-hidden]")).not.toBeNull();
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
