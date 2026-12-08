"use client";

import { useEffect, useRef } from "react";
import { MOTION_BREAKPOINTS, REDUCED_MOTION, TOUCH } from "./breakpoints";
import { loadMotion, whenIdle, type MatchMedia } from "./gsap";
import { BRAND_EASE, EASE_LINEAR, REVEAL_EASE, duration } from "./tokens";

/**
 * El juego de scroll de la rejilla de casos. La rejilla es la del Portafolio de Naomi
 * Greene; cortina y parallax se calcan del original, obscurastudio.webflow.io
 * (addImageReveal y animateImgParallax de su slater-app), con la escala de Pigmento:
 *
 * - Cortina: el marco se abre de arriba abajo (como obscura, no al reves) y la foto se
 *   asienta de 1.25 a su tamano real.
 * - Parallax: la capa de la foto es mas alta que el marco ($work-case-drift-block) y
 *   baja de -20% a 0 mientras el marco cruza la pantalla, en un solo sentido.
 * - Desfase: en dos columnas la derecha se adelanta un poco al scroll (el de
 *   mont-rural, domado por Naomi al 3%); dentro de su columna una tarjeta siempre va
 *   mas avanzada que la de abajo, y nunca se montan.
 * - Texto: la linea de cada caso entra de medio em abajo, como el texto base de obscura.
 *
 * Todo lo ligado al scroll usa clamp(): lo que ya esta en pantalla al cargar arranca
 * en reposo. Con reduced-motion no se monta nada y las fotos se quedan quietas.
 */
const SELECTOR = {
  card: "[data-case-card]",
  frame: "[data-case-frame]",
  drift: "[data-case-drift]",
  line: "[data-case-line]",
};

/** Desde donde baja la capa de la foto, en % de su alto. Atado a $work-case-drift-block. */
const PARALLAX_SHIFT = -20;
/** De donde se asienta la foto al entrar. */
const ENTRY_SCALE = 1.25;
/** Cuanto se adelanta la columna derecha: 3% del recorrido. Con mas se lee rota. */
const COLUMN_LEAD = 0.03;
/** El suavizado del desfase: la columna llega un poco despues que la rueda. */
const COLUMN_SCRUB = 0.8;
const REVEAL_START = "top 80%";
/** De donde sube la linea del caso (obscura, addTextBaseAnimation). */
const LINE_RISE = "0.5em";

export interface WorkCasesMotionOptions {
  /** Adelantar la columna derecha. Solo tiene sentido en la rejilla de dos. */
  columnLead?: boolean;
}

export function useWorkCases<T extends HTMLElement>({ columnLead = true }: WorkCasesMotionOptions = {}) {
  const rootRef = useRef<T>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia(REDUCED_MOTION).matches) return;

    let mm: MatchMedia | undefined;
    let cancelled = false;

    void whenIdle()
      .then(loadMotion)
      .then(({ gsap }) => {
        if (cancelled) return;

        mm = gsap.matchMedia();
        const cards = gsap.utils.toArray<HTMLElement>(SELECTOR.card, root);

        mm.add({ ...MOTION_BREAKPOINTS, isReduced: REDUCED_MOTION, isTouch: TOUCH }, (context) => {
          const { isReduced, isMobileLandscape, isTouch } = context.conditions ?? {};
          if (isReduced) return;

          cards.forEach((card) => {
            const line = card.querySelector<HTMLElement>(SELECTOR.line);
            if (line) {
              gsap.fromTo(
                line,
                { autoAlpha: 0, y: LINE_RISE },
                {
                  autoAlpha: 1,
                  y: 0,
                  duration: duration("onehalf"),
                  ease: REVEAL_EASE,
                  clearProps: "opacity,visibility,transform",
                  scrollTrigger: { trigger: line, start: `clamp(${REVEAL_START})`, once: true },
                },
              );
            }

            const frame = card.querySelector<HTMLElement>(SELECTOR.frame);
            const drift = frame?.querySelector<HTMLElement>(SELECTOR.drift);
            const image = drift?.querySelector<HTMLElement>("img");
            // Sin foto (una fila de texto) solo entra la linea.
            if (!frame || !drift || !image) return;

            gsap
              .timeline({ scrollTrigger: { trigger: frame, start: `clamp(${REVEAL_START})`, once: true } })
              .fromTo(
                frame,
                { clipPath: "inset(0% 0% 100% 0%)" },
                { clipPath: "inset(0% 0% 0% 0%)", duration: duration("double"), ease: BRAND_EASE },
              )
              .fromTo(image, { scale: ENTRY_SCALE }, { scale: 1, duration: duration("onehalf", 2), ease: REVEAL_EASE }, "<");

            // La entrada se queda; la deriva y el adelanto van con scrub (breakpoints.ts, TOUCH).
            if (isTouch) return;

            gsap.fromTo(
              drift,
              { yPercent: PARALLAX_SHIFT },
              {
                yPercent: 0,
                ease: EASE_LINEAR,
                scrollTrigger: { trigger: frame, start: "clamp(top bottom)", end: "clamp(bottom top)", scrub: true },
              },
            );


            // Una columna en movil: no hay derecha que adelantar.
            if (isMobileLandscape || !columnLead) return;
            const right = card.offsetLeft >= (card.parentElement?.offsetWidth ?? 0) / 2;
            if (!right) return;

            gsap.fromTo(
              card,
              { y: 0 },
              {
                y: () => -(window.innerHeight + card.offsetHeight) * COLUMN_LEAD,
                ease: EASE_LINEAR,
                scrollTrigger: {
                  trigger: card,
                  start: "clamp(top bottom)",
                  end: "clamp(bottom top)",
                  scrub: COLUMN_SCRUB,
                  invalidateOnRefresh: true,
                },
              },
            );
          });
        });
      });

    return () => {
      cancelled = true;
      mm?.revert();
    };
  }, [columnLead]);

  return rootRef;
}
