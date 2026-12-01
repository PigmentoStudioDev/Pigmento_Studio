import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { ProjectNext } from "./ProjectNext";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const PROPS = {
  overline: "Siguiente proyecto",
  title: "Aleph",
  summary: "Una escuela de musica para ninos.",
  tags: ["Branding", "2025"],
  ctaLabel: "Ver caso",
  href: "/trabajo/aleph",
  image: { src: "/x.jpg", width: 1600, height: 900, alt: "" },
  titleId: "siguiente",
};

describe("ProjectNext", () => {
  /** El titular es el del resto del sitio: un encabezado con nombre, no un span estilado. */
  it("nombra el caso con un encabezado y lleva a el con un solo enlace tabulable", () => {
    render(<ProjectNext {...PROPS} />);

    expect(screen.getByRole("heading", { name: "Aleph" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ver caso/ })).toHaveAttribute("href", "/trabajo/aleph");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("pinta cada etiqueta", () => {
    render(<ProjectNext {...PROPS} />);

    expect(screen.getByText("Branding")).toBeInTheDocument();
    expect(screen.getByText("2025")).toBeInTheDocument();
  });

  it("no tiene violaciones de accesibilidad", async () => {
    const { container } = render(<ProjectNext {...PROPS} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
