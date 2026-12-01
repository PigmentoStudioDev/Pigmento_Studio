"use client";

import { useEffect, useRef } from "react";
import { REDUCED_MOTION } from "./breakpoints";
import { loadMotion } from "./gsap";
import { duration } from "./tokens";

/**
 * El revelado de la galeria de un caso, portado de la referencia (Brandon Yasin,
 * `/cases/rains`, chunk `[slug]`, funcion H): cada fila entra al llegar al 85% de la
 * ventana, y dentro de la fila cada pieza se abre de arriba abajo con un clip-path
 * poligonal, escalonada una detras de otra.
 *
 * La referencia cuelga el ScrollTrigger de la linea de tiempo; aqui NO: la linea se
 * puebla y se deja en pausa, y el trigger solo la arranca en `onEnter`. Colgado de una
 * linea, gsap aplaza su primer refresh y deja un `once` ya pasado a medio calcular
 * (ver motion/gsap, "Un ScrollTrigger no se cuelga de una linea de tiempo").
 *
 * Con reduced-motion no se parte ni se oculta nada: la galeria se ve entera.
 */
const HIDDEN = "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)";
const SHOWN = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";

const START = "top 85%";
/** La referencia corre la linea al doble cuando no hay transicion compartida (`timeScale(1/0.5)`). */
const TIME_SCALE = 2;
/** Curva nombrada de la referencia (`power2.out`); no es la curva de marca, ver nota en la entrega. */
const EASE = "power2.out";

export function useCaseReel<T extends HTMLElement>() {
  const rootRef = useRef<T>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia(REDUCED_MOTION).matches) return;

    let cancelled = false;
    let teardown: () => void = () => {};

    void loadMotion().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;

      const rows = [...root.querySelectorAll<HTMLElement>("[data-reel-row]")];
      const triggers = rows.map((row) => {
        const frames = [...row.querySelectorAll<HTMLElement>("[data-reel-frame]")];
        const timeline = gsap.timeline({ paused: true, timeScale: TIME_SCALE });

        frames.forEach((frame, index) => {
          // Desfase como multiplo de un paso de la escala, no como suma (tokens.ts).
          timeline.fromTo(
            frame,
            { clipPath: HIDDEN },
            { clipPath: SHOWN, duration: duration("double"), ease: EASE },
            duration("quarter", index),
          );
        });

        const trigger = ScrollTrigger.create({
          trigger: row,
          start: START,
          once: true,
          onEnter: () => timeline.play(),
        });
        return { timeline, trigger };
      });

      teardown = () => {
        triggers.forEach(({ timeline, trigger }) => {
          trigger.kill();
          timeline.kill();
        });
      };
    });

    return () => {
      cancelled = true;
      teardown();
    };
  }, []);

  return rootRef;
}
