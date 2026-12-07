"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { announceTopLayer } from "../../../motion/topLayer";
import { pauseSmoothScroll, resumeSmoothScroll } from "../../../motion/useSmoothScroll";
import { Button } from "../../atoms/Button/Button";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { ContactForm, type ContactFormProps } from "../../molecules/ContactForm/ContactForm";
import styles from "./ContactPanel.module.scss";

/**
 * El contacto en un panel lateral, calcado del de zapiensdesign.com (2026-12-07): la
 * llamada deja de ser una strip al pie de la home y se abre desde cualquier
 * "Hablemos" sin salir de la pagina.
 *
 * Se abre interceptando los enlaces a `path`, y no con un boton propio: el enlace
 * sigue llevando a /contacto sin JS, con un clic con modificador y desde la propia
 * pagina de contacto, donde el formulario ya es la pagina entera.
 *
 * Un `<dialog>` nativo abierto con `showModal()`: inerte el resto, foco contenido,
 * Esc y vuelta del foco al enlace los da el navegador. Lo que se anade es la salida
 * animada y el clic fuera donde `closedby` no existe (Safari).
 */
export interface ContactPanelProps {
  /** La ruta que abre el panel en vez de navegar, sin prefijo de idioma. */
  path: string;
  label: string;
  title: string;
  intro: string;
  closeLabel: string;
  form: Pick<ContactFormProps, "copy" | "locale" | "topics" | "fields">;
  onSubmit?: ContactFormProps["onSubmit"];
  /**
   * El "Hablemos" fijo abajo a la derecha, que aparece al bajar. Sin etiqueta no se
   * pinta. Es un enlace a `path` como cualquier otro: lo abre la misma intercepcion.
   */
  dockLabel?: string;
}

/** Fraccion de la ventana que hay que bajar para que aparezca el boton fijo. */
const DOCK_AFTER_VIEWPORT = 0.5;

/**
 * Aparece al bajar media ventana y se va al volver arriba, donde el "Hablemos" de la
 * cabecera ya esta a la vista. En la propia pagina de contacto no sale nunca.
 */
function useDockVisible(path: string, enabled: boolean): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled || routeOf(window.location.pathname) === path) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      setVisible(window.scrollY > window.innerHeight * DOCK_AFTER_VIEWPORT);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [path, enabled]);

  return visible;
}

/** El prefijo de idioma (`/en`) no cambia el destino. */
const LOCALE_PREFIX = /^\/[a-z]{2}(?=\/)/;

function routeOf(pathname: string): string {
  return pathname.replace(LOCALE_PREFIX, "");
}

/** Firefox y Safari sacan el dialogo del top layer sin esperar a la transicion. */
function closesAnimated(): boolean {
  return CSS.supports("overlay", "auto");
}

function outside(event: PointerEvent, dialog: HTMLDialogElement): boolean {
  const box = dialog.getBoundingClientRect();
  return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
}

export function ContactPanel({ path, label, title, intro, closeLabel, form, onSubmit, dockLabel }: ContactPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dockVisible = useDockVisible(path, Boolean(dockLabel));
  const titleId = useId();

  const close = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog?.open) return;

    if (!closesAnimated()) {
      dialog.dataset.closing = "";
      await Promise.allSettled(dialog.getAnimations({ subtree: false }).map((animation) => animation.finished));
      delete dialog.dataset.closing;
    }
    dialog.close();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank") return;

      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || routeOf(url.pathname) !== path) return;
      if (routeOf(window.location.pathname) === path) return;

      // Antes que el Link de Next y que la cortina entre paginas: los dos navegarian.
      event.preventDefault();
      event.stopPropagation();
      pauseSmoothScroll();
      dialog.showModal();
      announceTopLayer();
    };

    // Esc y el clic fuera pasan por la misma salida animada.
    const onCancel = (event: Event) => {
      event.preventDefault();
      void close();
    };
    const onClose = () => resumeSmoothScroll();

    let pressedOutside = false;
    const onPointerDown = (event: PointerEvent) => {
      pressedOutside = outside(event, dialog);
    };
    const onPointerUp = (event: PointerEvent) => {
      if (pressedOutside && outside(event, dialog)) void close();
    };

    window.addEventListener("click", onClick, { capture: true });
    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("close", onClose);
    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);

    return () => {
      window.removeEventListener("click", onClick, { capture: true });
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("close", onClose);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [path, close]);

  return (
    <>
      {dockLabel ? (
        // inert mientras esta escondido: fuera de la vista tampoco se tabula hasta el.
        <div className={styles.dock} data-visible={dockVisible ? "" : undefined} inert={!dockVisible}>
          <Button href={path} size="lg" icon="arrow-right">
            {dockLabel}
          </Button>
        </div>
      ) : null}
      {/* data-lenis-prevent: con Lenis activo la rueda dentro del panel movia la pagina. */}
      <dialog ref={dialogRef} className={styles.dialog} aria-labelledby={titleId} data-lenis-prevent="">
        <div className={styles.inner}>
          <div className={styles.head}>
            <p className={styles.label}>{label}</p>
            <IconButton icon="close" label={closeLabel} onClick={() => void close()} />
          </div>
  
          <div className={styles.body}>
            <h1 id={titleId} className={styles.title}>
              {title}
            </h1>
            <p className={styles.intro}>{intro}</p>
            <ContactForm copy={form.copy} locale={form.locale} topics={form.topics} fields={form.fields} onSubmit={onSubmit} />
          </div>
        </div>
      </dialog>
    </>
  );
}
