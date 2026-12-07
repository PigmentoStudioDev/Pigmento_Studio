import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ContactPanel, type ContactPanelProps } from "./ContactPanel";

const ERRORS = {
  nameRequired: "a",
  emailRequired: "b",
  emailInvalid: "c",
  phoneInvalid: "f",
  messageRequired: "d",
  messageShort: "e",
};

const PROPS: ContactPanelProps = {
  path: "/contacto",
  closeLabel: "Cerrar",
  label: "Hablemos",
  title: "Cuentanos que tienes en mente.",
  intro: "Una idea a medias tambien sirve.",
  form: {
    locale: "es",
    topics: [{ value: "branding", label: "Branding" }],
    copy: {
      formLabel: "Formulario de contacto",
      name: "Nombre",
      namePlaceholder: "",
      email: "Correo",
      emailPlaceholder: "",
      phone: {
        label: "Telefono",
        country: "Pais: {country}, +{dial}",
        search: "Buscar pais o lada",
        searchPlaceholder: "Pais o lada",
        clearSearch: "Borrar busqueda",
        suggested: "Sugeridos",
        allCountries: "Todos los paises",
        noMatches: "Ningun pais coincide con {query}",
        results: "{count} paises",
        valid: "Numero valido de {country}",
      },
      topic: "Que necesitas",
      message: "Mensaje",
      messagePlaceholder: "",
      remaining: "Quedan {count}",
      submit: "Empezar la conversacion",
      sending: "Enviando",
      failure: "Fallo",
      successTitle: "Gracias, {name}",
      successText: "Recibido",
      again: "Otro",
      errors: ERRORS,
    },
  },
  onSubmit: vi.fn(),
};

// jsdom no implementa showModal: lo que se comprueba es QUIEN lo pide.
const showModal = vi.fn(function (this: HTMLDialogElement) {
  this.setAttribute("open", "");
});

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = showModal;
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  showModal.mockClear();
});

function renderWithLink(href: string) {
  render(
    <>
      <a href={href}>Hablemos</a>
      <ContactPanel {...PROPS} />
    </>,
  );
  return screen.getByRole("link", { name: "Hablemos" });
}

describe("ContactPanel", () => {
  /** El "Hablemos" abre el panel en vez de llevar a /contacto, en los dos idiomas. */
  it.each(["/contacto", "/en/contacto"])("un enlace a %s abre el panel sin navegar", (href) => {
    const link = renderWithLink(href);

    const allowed = fireEvent.click(link);

    expect(allowed).toBe(false);
    expect(showModal).toHaveBeenCalledTimes(1);
  });

  /**
   * El Link de Next cancela el clic en su propio manejador para navegar por el router:
   * si el panel escuchaba despues, veia el clic ya cancelado y no abria nunca.
   */
  it("abre aunque el enlace cancele su propio clic", () => {
    const navigate = vi.fn((event: React.MouseEvent) => event.preventDefault());
    render(
      <>
        <a href={PROPS.path} onClick={navigate}>
          Hablemos
        </a>
        <ContactPanel {...PROPS} />
      </>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Hablemos" }));

    expect(showModal).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
  });

  /** Con modificador es "abrir en otra pestana": el enlace manda, no el panel. */
  it("un clic con modificador navega a /contacto", () => {
    const link = renderWithLink("/contacto");

    const allowed = fireEvent.click(link, { metaKey: true });

    expect(allowed).toBe(true);
    expect(showModal).not.toHaveBeenCalled();
  });

  /** En /contacto el formulario ya es la pagina: abrir otro encima seria duplicarlo. */
  it("en la propia pagina de contacto no se abre", () => {
    window.history.replaceState(null, "", "/contacto");
    const link = renderWithLink("/contacto");

    fireEvent.click(link);

    expect(showModal).not.toHaveBeenCalled();
  });
});

describe("ContactPanel con boton fijo", () => {
  function scrollTo(y: number) {
    Object.defineProperty(window, "scrollY", { value: y, configurable: true });
    fireEvent.scroll(window);
  }

  afterEach(() => scrollTo(0));

  /** Arriba el "Hablemos" de la cabecera ya esta a la vista: el fijo solo sale al bajar. */
  it("aparece al bajar y se esconde al volver arriba", async () => {
    render(<ContactPanel {...PROPS} dockLabel="Hablemos" />);
    // Escondido es inert, y un subarbol inert no esta en el arbol de accesibilidad.
    const dock = () => document.querySelector(".dock")!;

    expect(dock()).not.toHaveAttribute("data-visible");

    scrollTo(window.innerHeight);
    await waitFor(() => expect(dock()).toHaveAttribute("data-visible"));

    expect(screen.getByRole("link", { name: "Hablemos" })).toHaveAttribute("href", expect.stringContaining("/contacto"));

    scrollTo(0);
    await waitFor(() => expect(dock()).not.toHaveAttribute("data-visible"));
  });

  /** En /contacto el formulario ya es la pagina: un boton que lo abre no lleva a ningun sitio. */
  it("no aparece en la propia pagina de contacto", async () => {
    window.history.replaceState(null, "", "/contacto");
    render(<ContactPanel {...PROPS} dockLabel="Hablemos" />);

    scrollTo(window.innerHeight);
    // Un frame para que un listener, si lo hubiera, alcanzara a pintar.
    await new Promise((resolve) => requestAnimationFrame(resolve));

    expect(document.querySelector(".dock")).not.toHaveAttribute("data-visible");
  });
});
