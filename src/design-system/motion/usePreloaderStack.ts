"use client";

import { useEffect, useRef } from "react";
import { loadMotion } from "./gsap";
import { REDUCED_MOTION } from "./breakpoints";
import { BRAND_EASE, REVEAL_EASE, duration, stagger } from "./tokens";

/**
 * La coreografia del Stack Loader de Hyperiux Vault (extract del 2026-12-07, chunk
 * `demo/stack-loader`), con una diferencia que es la razon de existir: alli la pila se
 * abre a tiempo fijo y aqui se queda apilada hasta que la pagina de verdad cargo.
 *
 * - Entrada: la pila sube de cinco alturas abajo y las palabras giran desde el suelo.
 * - Apilado: cada foto crece un 15% mas que la de debajo y sube un 20%.
 * - Espera: la linea de tiempo se para ahi hasta que las fotos estan decodificadas, las
 *   fuentes listas y el documento cargado. El contador enseña ese progreso.
 * - Salida: la pila se despliega en columna, las palabras se van, las fotos se apagan
 *   desde la ultima y el panel se funde. La pagina arranca con ese fundido.
 */
const ENTRY_RISE = 500;
const STACK_GROWTH = 0.15;
const STACK_LIFT = -20;
/** Cada foto ocupa 110% de su alto en la columna: el 10% es el hueco entre ellas. */
const SPREAD_STEP = 110;
const PERSPECTIVE = 1000;
const TURN = 90;
const FULL = 100;
/** Tope de la espera: una foto que no llega no deja la pantalla tapada. */
const SAFETY_MS = 6000;

const SELECTOR = {
  stack: "[data-preloader-stack]",
  frame: "[data-preloader-frame]",
  word: "[data-preloader-word]",
  count: "[data-preloader-count]",
};

export interface PreloaderStackCallbacks {
  /** Las fotos empiezan a apagarse: la pagina ya puede entrar. */
  onReveal: () => void;
  /** El panel termino de fundirse. */
  onDone: () => void;
}

/** Una foto cuenta cuando ya se puede pintar sin un fotograma en blanco. */
function imageReady(image: HTMLImageElement): Promise<void> {
  const loaded = image.complete
    ? Promise.resolve()
    : new Promise<void>((resolve) => {
        image.addEventListener("load", () => resolve(), { once: true });
        image.addEventListener("error", () => resolve(), { once: true });
      });
  return loaded.then(() => image.decode().catch(() => undefined));
}

function documentLoaded(): Promise<void> {
  if (document.readyState === "complete") return Promise.resolve();
  return new Promise((resolve) => window.addEventListener("load", () => resolve(), { once: true }));
}

/** Lo que la pagina necesita antes de enseñarse, cada pieza por separado para contarla. */
export function loadingTasks(root: HTMLElement): Promise<void>[] {
  const images = Array.from(root.querySelectorAll<HTMLImageElement>("img")).map(imageReady);
  const fonts = document.fonts ? document.fonts.ready.then(() => undefined) : Promise.resolve();
  return [...images, fonts, documentLoaded()];
}

export function usePreloaderStack<T extends HTMLElement>(
  active: boolean,
  { onReveal, onDone }: PreloaderStackCallbacks,
) {
  const rootRef = useRef<T>(null);
  const callbacks = useRef({ onReveal, onDone });

  useEffect(() => {
    callbacks.current = { onReveal, onDone };
  }, [onReveal, onDone]);

  useEffect(() => {
    const root = rootRef.current;
    if (!active || !root) return;

    // Sin motion no hay coreografia que esperar: la pagina entra ya.
    if (window.matchMedia(REDUCED_MOTION).matches) {
      callbacks.current.onReveal();
      callbacks.current.onDone();
      return;
    }

    let cancelled = false;
    let revert: (() => void) | undefined;
    const tasks = loadingTasks(root);

    loadMotion()
      .then(({ gsap }) => {
        if (cancelled) return;

        const ctx = gsap.context(() => {
          const stack = root.querySelector<HTMLElement>(SELECTOR.stack);
          const frames = gsap.utils.toArray<HTMLElement>(SELECTOR.frame, root);
          const words = gsap.utils.toArray<HTMLElement>(SELECTOR.word, root);
          const count = root.querySelector<HTMLElement>(SELECTOR.count);
          const turning = [...words, count].filter((el): el is HTMLElement => el !== null);

          const progress = { value: 0 };
          const writeCount = () => {
            if (count) count.textContent = `${Math.round(progress.value)}`.padStart(3, "0");
          };

          let loaded = false;
          let counted = false;
          const tl = gsap.timeline();
          const resume = () => {
            if (loaded && counted && tl.paused()) tl.play();
          };

          let done = 0;
          const advance = () => {
            done += 1;
            gsap.to(progress, {
              value: (done / tasks.length) * FULL,
              duration: duration("half"),
              ease: BRAND_EASE,
              onUpdate: writeCount,
              onComplete: () => {
                if (done < tasks.length) return;
                counted = true;
                resume();
              },
            });
          };
          tasks.forEach((task) => void task.then(advance));

          const settle = () => {
            loaded = true;
            counted = true;
            resume();
          };
          const safety = setTimeout(settle, SAFETY_MS);
          void Promise.all(tasks).then(() => {
            clearTimeout(safety);
            loaded = true;
            resume();
          });

          gsap.set(turning, { rotateX: TURN, opacity: 0, transformPerspective: PERSPECTIVE, transformOrigin: "50% 100%" });
          gsap.set(frames, { opacity: 0, zIndex: (index: number) => index });
          writeCount();

          tl.fromTo(
            stack,
            { yPercent: ENTRY_RISE, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: duration("base"), ease: REVEAL_EASE },
          )
            .to(frames, { opacity: 1, duration: duration("base"), ease: REVEAL_EASE }, "<")
            .to(turning, { rotateX: 0, opacity: 1, stagger: stagger("slice"), duration: duration("base"), ease: REVEAL_EASE }, "<50%")
            .to(
              frames,
              {
                scale: (index: number) => 1 + STACK_GROWTH * index,
                yPercent: (index: number) => STACK_LIFT * index,
                duration: duration("onehalf"),
                stagger: { each: stagger("char"), from: "end" },
                ease: BRAND_EASE,
              },
              "<",
            )
            // Aqui se espera a la pagina: el resto de la coreografia es la salida.
            .call(() => {
              if (!(loaded && counted)) tl.pause();
            })
            .to(
              frames,
              {
                scale: 1,
                yPercent: (index: number, _target: unknown, all: unknown[]) =>
                  all.length === 1 ? 0 : (-SPREAD_STEP * (all.length - 1)) / 2 + SPREAD_STEP * index,
                duration: duration("onehalf"),
                stagger: { each: stagger("char"), from: "end" },
                ease: BRAND_EASE,
              },
              `+=${duration("quarter")}`,
            )
            .to(turning, {
              rotateX: TURN,
              opacity: 0,
              transformOrigin: "50% 0%",
              stagger: stagger("slice"),
              duration: duration("base"),
              ease: REVEAL_EASE,
            })
            .to(frames, { opacity: 0, duration: duration("base"), stagger: { each: stagger("slice"), from: "end" }, ease: REVEAL_EASE }, "<")
            // La pagina arranca con el fundido del panel y no antes: con el panel aun
            // opaco, la cabecera y el titular hacian su entrada sin que nadie la viera.
            .call(() => callbacks.current.onReveal(), [], "<50%")
            .to(root, { opacity: 0, duration: duration("base"), ease: REVEAL_EASE, onComplete: () => callbacks.current.onDone() }, "<");

          return () => clearTimeout(safety);
        }, root);

        revert = () => ctx.revert();
      })
      .catch(() => {
        // Sin gsap el panel no puede quedarse puesto: la pagina entra sin coreografia.
        if (cancelled) return;
        callbacks.current.onReveal();
        callbacks.current.onDone();
      });

    return () => {
      cancelled = true;
      revert?.();
    };
  }, [active]);

  return rootRef;
}
