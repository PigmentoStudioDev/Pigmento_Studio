import { fireEvent, render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WorkIndex, type WorkIndexItem } from "./WorkIndex";

const IMAGE = { src: "/portfolio/01.png", alt: "Portada", width: 520, height: 700 };
// Cruce completo: Uno y Dos son branding, Uno y Tres son alimentos. Cuatro es web y moda.
const ITEMS: WorkIndexItem[] = [
  { slug: "uno", title: "Uno", discipline: "branding", sector: "alimentos" },
  { slug: "dos", title: "Dos", discipline: "branding", sector: "moda" },
  { slug: "tres", title: "Tres", discipline: "web", sector: "alimentos" },
  { slug: "cuatro", title: "Cuatro", discipline: "web", sector: "moda" },
].map((item) => ({ ...item, image: IMAGE, gallery: [IMAGE, IMAGE] }));

const PROPS = {
  items: ITEMS,
  filters: [
    { value: "branding", label: "Branding" },
    { value: "web", label: "Web" },
  ],
  sectors: [
    { value: "alimentos", label: "Alimentos" },
    { value: "moda", label: "Moda" },
  ],
  title: "Trabajo",
  titleId: "trabajo-titulo",
  labels: {
    viewCase: "Ver caso",
    viewGrid: "Ver en cuadricula",
    viewList: "Ver en lista",
    viewSwitch: "Vista",
    filterAll: "Todos",
    filterSummary: "Filtrar",
    filterClear: "Limpiar",
    filterDiscipline: "Disciplina",
    filterSector: "Sector",
  },
};

const disciplineGroup = () => within(screen.getByRole("group", { name: "Disciplina" }));
const sectorGroup = () => within(screen.getByRole("group", { name: "Sector" }));
const hrefs = () => screen.getAllByRole("link").map((link) => link.getAttribute("href"));

describe("WorkIndex", () => {
  it("arranca en cuadricula, con el selector marcando esa vista", () => {
    render(<WorkIndex {...PROPS} />);

    expect(screen.getByRole("button", { name: "Ver en cuadricula" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Ver en lista" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getAllByText("Ver caso")).toHaveLength(ITEMS.length);
  });

  it("cambia a lista sin recargar y conserva un enlace por proyecto", () => {
    render(<WorkIndex {...PROPS} />);

    fireEvent.click(screen.getByRole("button", { name: "Ver en lista" }));

    expect(screen.getByRole("button", { name: "Ver en lista" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("Ver caso")).not.toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(ITEMS.length);
    expect(screen.getByRole("link", { name: "Uno" })).toHaveAttribute("href", "/trabajo/uno");
  });

  it("cada fila de la lista lleva la portada y las piezas de la galeria", () => {
    const { container } = render(<WorkIndex {...PROPS} />);
    fireEvent.click(screen.getByRole("button", { name: "Ver en lista" }));

    for (const row of screen.getAllByRole("listitem")) {
      expect(row.querySelectorAll("img")).toHaveLength(3);
    }
    expect(container.querySelectorAll("li")).toHaveLength(ITEMS.length);
  });

  it("arranca con Todos marcado y todos los proyectos", () => {
    render(<WorkIndex {...PROPS} />);

    expect(disciplineGroup().getByRole("radio", { name: /^Todos \(/ })).toBeChecked();
    expect(sectorGroup().getByRole("radio", { name: /^Todos \(/ })).toBeChecked();
    expect(screen.getAllByRole("link")).toHaveLength(ITEMS.length);
  });

  it("filtrar deja solo la disciplina elegida, actualiza el contador y Todos lo deshace", () => {
    render(<WorkIndex {...PROPS} />);

    fireEvent.click(disciplineGroup().getByRole("radio", { name: /^Web \(/ }));

    expect(hrefs()).toEqual(["/trabajo/tres", "/trabajo/cuatro"]);
    expect(within(screen.getByRole("group", { name: "Vista" })).getByText("(2)")).toBeInTheDocument();
    expect(disciplineGroup().getByRole("radio", { name: /^Todos \(/ })).not.toBeChecked();

    fireEvent.click(disciplineGroup().getByRole("radio", { name: /^Todos \(/ }));
    expect(screen.getAllByRole("link")).toHaveLength(ITEMS.length);
  });

  it("filtrar por sector deja solo sus proyectos y se combina con la disciplina", () => {
    render(<WorkIndex {...PROPS} />);

    fireEvent.click(sectorGroup().getByRole("radio", { name: /^Moda \(/ }));
    expect(hrefs()).toEqual(["/trabajo/dos", "/trabajo/cuatro"]);

    fireEvent.click(disciplineGroup().getByRole("radio", { name: /^Web \(/ }));
    expect(hrefs()).toEqual(["/trabajo/cuatro"]);
  });

  /** Una opcion que dejaria la rejilla vacia se apaga; la cuenta ya cruza con el otro grupo. */
  it("cada opcion cuenta lo que deja y se apaga en cero", () => {
    render(<WorkIndex {...PROPS} />);
    fireEvent.click(sectorGroup().getByRole("radio", { name: /^Moda \(/ }));

    expect(disciplineGroup().getByRole("radio", { name: "Branding (1)" })).toBeEnabled();
    expect(disciplineGroup().getByRole("radio", { name: "Todos (2)" })).toBeChecked();
  });

  /** Limpiar devuelve los dos grupos a Todos, y solo aparece cuando hay algo que limpiar. */
  it("limpiar vuelve los dos filtros a Todos", () => {
    render(<WorkIndex {...PROPS} />);
    expect(screen.queryByRole("button", { name: "Limpiar" })).toBeNull();

    fireEvent.click(sectorGroup().getByRole("radio", { name: /^Moda \(/ }));
    fireEvent.click(disciplineGroup().getByRole("radio", { name: /^Web \(/ }));
    fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));

    expect(screen.getAllByRole("link")).toHaveLength(ITEMS.length);
    expect(disciplineGroup().getByRole("radio", { name: /^Todos \(/ })).toBeChecked();
    expect(sectorGroup().getByRole("radio", { name: /^Todos \(/ })).toBeChecked();
  });

  it("el filtro se conserva al cambiar de vista", () => {
    render(<WorkIndex {...PROPS} />);

    fireEvent.click(screen.getByRole("radio", { name: /^Branding \(/ }));
    fireEvent.click(screen.getByRole("button", { name: "Ver en lista" }));

    expect(screen.getAllByRole("link")).toHaveLength(2);
  });

  it("el titular de la pagina sigue ahi en las dos vistas", () => {
    render(<WorkIndex {...PROPS} />);
    expect(screen.getByRole("heading", { level: 1, name: "Trabajo" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Ver en lista" }));
    expect(screen.getByRole("heading", { level: 1, name: "Trabajo" })).toBeInTheDocument();
  });

  it("no tiene violaciones de accesibilidad en ninguna vista", async () => {
    const { container } = render(<WorkIndex {...PROPS} />);
    expect(await axe(container)).toHaveNoViolations();

    fireEvent.click(screen.getByRole("button", { name: "Ver en lista" }));
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("WorkIndex barra fija", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** Al llegar al final de la rejilla la barra se va: taparia la ultima fila y el pie. */
  it("se esconde cuando el final de la rejilla entra en pantalla y vuelve al subir", () => {
    let notify: (entries: { isIntersecting: boolean }[]) => void = () => undefined;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: typeof notify) {
          notify = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    render(<WorkIndex {...PROPS} />);
    const bar = () => document.querySelector('[aria-label="Vista"]')!;

    expect(bar()).not.toHaveAttribute("data-hidden");
    act(() => notify([{ isIntersecting: true }]));
    expect(bar()).toHaveAttribute("data-hidden");
    act(() => notify([{ isIntersecting: false }]));
    expect(bar()).not.toHaveAttribute("data-hidden");
  });
});
