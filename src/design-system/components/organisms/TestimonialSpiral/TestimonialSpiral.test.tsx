import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";
import { TestimonialSpiral, type TestimonialSpiralProps } from "./TestimonialSpiral";

const PROPS: TestimonialSpiralProps = {
  title: "Lo que dicen",
  titleId: "resenas",
  testimonials: [
    { quote: "Volvimos con el segundo proyecto.", author: "Ana Ruiz", role: "Directora", company: "Casa" },
    { quote: "Entendieron el negocio.", author: "Luis Paz", role: "Fundador", company: "Paz" },
  ],
};

describe("TestimonialSpiral", () => {
  it("la seccion se nombra con su h2 y cada cita lleva su firma", () => {
    render(<TestimonialSpiral {...PROPS} />);

    expect(screen.getByRole("heading", { level: 2, name: "Lo que dicen" })).toHaveAttribute("id", "resenas");
    expect(screen.getAllByRole("figure")).toHaveLength(2);
    expect(screen.getByText("Ana Ruiz")).toBeInTheDocument();
    expect(screen.getByText("Directora, Casa")).toBeInTheDocument();
  });

  it("sin citas no se monta", () => {
    const { container } = render(<TestimonialSpiral {...PROPS} testimonials={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("no tiene violaciones de accesibilidad", async () => {
    const { container } = render(<TestimonialSpiral {...PROPS} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
