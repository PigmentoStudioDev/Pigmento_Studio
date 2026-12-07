import { render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PAGE_STATUS, PRELOADER_SEEN_KEY } from "../../../motion/pageReady";
import { Preloader } from "./Preloader";

// gsap no se carga en el test: un import que acaba despues del entorno lo tumba.
vi.mock("../../../motion/gsap", () => ({ loadMotion: () => new Promise(() => undefined) }));

const html = () => document.documentElement;

const IMAGES = Array.from({ length: 9 }, (_, index) => ({
  src: `/media/portada-${index}.webp`,
  width: 800,
  height: 800,
}));

function mount() {
  return render(<Preloader images={IMAGES} start="Pigmento" end="Studio" />);
}

describe("Preloader", () => {
  afterEach(() => {
    html().removeAttribute(PAGE_STATUS);
    sessionStorage.removeItem(PRELOADER_SEEN_KEY);
    vi.restoreAllMocks();
  });

  // Sin la marca lo esconde la hoja, y las portadas no se piden: la segunda visita
  // no descarga nada.
  it("sin la marca de loading queda oculto y sin pedir las portadas", () => {
    const { container } = mount();
    const panel = container.firstElementChild as HTMLElement;

    expect(panel).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll("img")).toHaveLength(0);
  });

  it("con la marca apila como mucho siete portadas", () => {
    html().setAttribute(PAGE_STATUS, "loading");
    const { container } = mount();

    expect(container.querySelectorAll("[data-preloader-frame]")).toHaveLength(7);
  });

  // Sin motion no hay coreografia que esperar: la pagina entra ya y el panel se va.
  it("con reduced-motion marca la pagina lista y se retira", async () => {
    html().setAttribute(PAGE_STATUS, "loading");
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) => ({ matches: query.includes("reduce"), media: query }) as MediaQueryList,
    );
    const { container } = mount();

    await waitFor(() => expect(container).toBeEmptyDOMElement());
    expect(html()).toHaveAttribute(PAGE_STATUS, "ready");
    expect(sessionStorage.getItem(PRELOADER_SEEN_KEY)).toBe("1");
  });
});
