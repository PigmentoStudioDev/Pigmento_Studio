"use client";

import { useEffect, useRef } from "react";
import { MOTION_BREAKPOINTS, REDUCED_MOTION } from "./breakpoints";
import { loadMotion, whenIdle, type MatchMedia } from "./gsap";
import { BRAND_EASE, EASE_LINEAR, REVEAL_EASE, duration } from "./tokens";

/**
 * El juego de scroll de la rejilla de casos, portado del Portafolio de Naomi Greene
 * (que a su vez lo toma de obscurastudio y mont-rural), con los tiempos y curvas de la
 * escala de Pigmento:
 *
 * - Cortina: cada portada entra de abajo arriba con clip-path y la foto se asienta de
 *   mas cerca a su escala de reposo.
 * - Parallax: la foto recorre su marco mientras el marco cruza la pantalla. La escala
 *   de reposo cubre ese recorrido, asi el borde nunca asoma.
 * - Desfase: en dos columnas la derecha se adelanta un poco al scroll; dentro de su
 *   columna una tarjeta siempre va mas avanzada que la de abajo, y nunca se montan.
 *
 * Todo lo ligado al scroll usa clamp(): lo que ya esta en pantalla al cargar arranca
 * en reposo. Con reduced-motion no se monta nada y las fotos se quedan quietas.
 */
const SELECTOR = {
  card: "[data-case-card]",
  frame: "[data-case-frame]",
};

/** Recorrido del parallax, en % del alto de la foto, hacia cada lado. */
const PARALLAX = 6;
/** La escala de reposo que cubre el recorrido: 1 + 2 x parallax. */
const REST = 1 + (2 * PARALLAX) / 100;
/** De donde se asienta la foto al entrar. */
const ENTRY_SCALE = 1.25;
/** Cuanto se adelanta la columna derecha: 3% del recorrido. Con mas se lee rota. */
const COLUMN_LEAD = 0.03;
/** El suavizado del desfase: la columna llega un poco despues que la rueda. */
const COLUMN_SCRUB = 0.8;
const REVEAL_START = "top 80%";

export function useWorkCases<T extends HTMLElement>() {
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

        mm.add({ ...MOTION_BREAKPOINTS, isReduced: REDUCED_MOTION }, (context) => {
          const { isReduced, isMobileLandscape } = context.conditions ?? {};
          if (isReduced) return;

          cards.forEach((card) => {
            const frame = card.querySelector<HTMLElement>(SELECTOR.frame);
            const image = frame?.querySelector<HTMLElement>("img");
            if (!frame || !image) return;

            gsap
              .timeline({ scrollTrigger: { trigger: frame, start: `clamp(${REVEAL_START})`, once: true } })
              .fromTo(
                frame,
                { clipPath: "inset(100% 0% 0% 0%)" },
                { clipPath: "inset(0% 0% 0% 0%)", duration: duration("double"), ease: REVEAL_EASE },
              )
              .fromTo(image, { scale: ENTRY_SCALE }, { scale: REST, duration: duration("onehalf", 2), ease: BRAND_EASE }, "<");

            gsap.fromTo(
              image,
              { yPercent: -PARALLAX },
              {
                yPercent: PARALLAX,
                ease: EASE_LINEAR,
                scrollTrigger: { trigger: frame, start: "clamp(top bottom)", end: "clamp(bottom top)", scrub: true },
              },
            );

            // Una columna en movil: no hay derecha que adelantar.
            if (isMobileLandscape) return;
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
  }, []);

  return rootRef;
}
