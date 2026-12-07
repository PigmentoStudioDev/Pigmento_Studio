"use client";

import { useEffect, useRef } from "react";
import { REDUCED_MOTION } from "./breakpoints";
import { loadMotion, whenIdle } from "./gsap";
import { pauseOnIntent } from "./pauseOnIntent";
import { BRAND_EASE, EASE_LINEAR, duration } from "./tokens";

/**
 * La espiral de resenas de thelonelypixel.co.uk, calcada de testimonials-tornado.js
 * (extract del 2026-12-07): las tarjetas van en un cilindro, una cada 30 grados y
 * casi media tarjeta mas abajo que la anterior; las del fondo se oscurecen y se
 * desenfocan. La seccion se fija y el scroll primero sube la espiral desde abajo y
 * despues la hace girar una tarjeta por resena.
 *
 * Lo que cambia respecto al original:
 * - Fijada 2.5 pantallas y no 4.5 (decision de Karen, 2026-12-07): con cuatro resenas
 *   el giro se alargaba sin nada nuevo que leer.
 * - El giro propio se para con el puntero encima o el foco dentro (pauseOnIntent,
 *   WCAG 2.2.2), y fuera de pantalla.
 * - El foco de teclado trae su tarjeta al frente con la curva de la marca.
 *
 * Las copias que llenan el cilindro van fuera del arbol de accesibilidad e inertes:
 * quien usa lector oye cada resena una vez. Sin JS o con reduced-motion no se monta
 * nada y la lista se queda en su rejilla quieta.
 */
const SELECTOR = { list: "[data-spiral-list]", item: "[data-spiral-item]", clone: "[data-spiral-clone]" };
const CLONE = "spiralClone";

/** Grados entre una tarjeta y la siguiente. */
const STEP_DEG = 30;
/** Separacion vertical entre tarjetas, en altos de tarjeta. */
const GAP_RATIO = 0.45;
/** Radio del cilindro, en anchos de tarjeta: alla 35em para una tarjeta de 18em. */
const RADIUS_RATIO = 35 / 18;
/** Hasta donde se ven tarjetas por encima y por debajo del centro, en altos de tarjeta. */
const REACH = 2;
/** Lo que tarda una tarjeta en encogerse al salir de ese alcance, en altos de tarjeta. */
const FADE = 0.5;
/** Cuanto se oscurece, se desenfoca (em) y se apaga la tarjeta de mas al fondo. */
const BACK_DIM = 0.75;
const BACK_BLUR_EM = 0.5;
const BACK_FADE = 0.65;
/** El tramo de opacidad, en separaciones de tarjeta. */
const FADE_GAPS = 3;
/** El giro propio, en tarjetas por segundo (negativo: hacia arriba, como el scroll). */
const DRIFT = -0.06;
/** Pantallas que la seccion se queda fijada. */
const PIN_SCREENS = 2.5;
/** Suavizado del scroll sobre la espiral, en segundos. */
const SCRUB = 1.2;
/**
 * Tramos de la linea de tiempo atada al scroll, en fraccion del recorrido fijado (no
 * son tiempos): la subida ocupa el primer tercio y el giro el resto, como alla.
 */
const RISE_END = 0.35;
const SPIN_START = 0.35;
const SPIN_SPAN = 1 - SPIN_START;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const easeInOut = (value: number) => (value < 0.5 ? 2 * value * value : 1 - (-2 * value + 2) ** 2 / 2);

interface SpiralState {
  progress: number;
  auto: number;
  focus: number;
  riseY: number;
}

export function useTestimonialSpiral<T extends HTMLElement>() {
  const rootRef = useRef<T>(null);

  useEffect(() => {
    const root = rootRef.current;
    const list = root?.querySelector<HTMLElement>(SELECTOR.list);
    if (!root || !list) return;
    if (window.matchMedia(REDUCED_MOTION).matches) return;

    const originals = Array.from(list.querySelectorAll<HTMLElement>(SELECTOR.item));
    if (originals.length === 0) return;

    let cancelled = false;
    let teardown: (() => void) | undefined;

    void whenIdle()
      .then(loadMotion)
      .then(({ gsap, ScrollTrigger }) => {
        if (cancelled) return;

        root.dataset.spiral = "";
        const state: SpiralState = { progress: 0, auto: 0, focus: 0, riseY: 0 };
        let cards: HTMLElement[] = [];
        let cardH = 0;
        let gap = 0;
        let radius = 0;
        let amount = 0;

        const build = () => {
          list.querySelectorAll(SELECTOR.clone).forEach((el) => el.remove());
          cardH = originals[0].offsetHeight;
          gap = cardH * GAP_RATIO;
          radius = RADIUS_RATIO * originals[0].offsetWidth;

          // Las suficientes para llenar media pantalla por arriba y por abajo, en
          // vueltas enteras de las resenas para que el orden se repita igual.
          const reach = root.offsetHeight * 0.5 + cardH * REACH + cardH * FADE;
          const needed = (Math.ceil(reach / gap) + 1) * 2 + 1;
          amount = originals.length * Math.ceil(needed / originals.length);

          cards = Array.from({ length: amount }, (_, index) => {
            const source = originals[index % originals.length];
            if (index < originals.length) return source;
            const clone = source.cloneNode(true) as HTMLElement;
            clone.dataset[CLONE] = "";
            clone.setAttribute("aria-hidden", "true");
            clone.inert = true;
            list.appendChild(clone);
            return clone;
          });
        };

        const riseStart = () => root.offsetHeight * 0.5 + amount * 0.5 * gap + cardH;
        const scaleAt = (y: number) =>
          easeInOut(clamp01((root.offsetHeight * 0.5 + cardH * REACH - Math.abs(y)) / (cardH * FADE)));
        const alphaAt = (y: number) => clamp01((root.offsetHeight * 0.5 + cardH * REACH - Math.abs(y)) / (gap * FADE_GAPS));

        const render = () => {
          const turn = state.progress + state.auto + state.focus;
          cards.forEach((card, index) => {
            const wrapped = (((index + turn) % amount) + amount) % amount;
            const slot = wrapped > amount * 0.5 ? wrapped - amount : wrapped;
            const deg = slot * STEP_DEG;
            const rad = (deg * Math.PI) / 180;
            const y = slot * gap;
            const depth = clamp01((1 - Math.cos(rad)) * 0.5);
            const front = 1 - Math.min(Math.abs(slot) / (amount * 0.5), 1);
            const alpha = (1 - depth * BACK_FADE) * alphaAt(y);

            gsap.set(card, {
              xPercent: -50,
              yPercent: -50,
              x: Math.sin(rad) * radius,
              y: y + state.riseY,
              z: (Math.cos(rad) - 1) * radius,
              rotateY: deg,
              scale: scaleAt(y),
              filter: depth > 0.005 ? `brightness(${1 - depth * BACK_DIM}) blur(${depth * BACK_BLUR_EM}em)` : "none",
              autoAlpha: alpha,
              zIndex: Math.round(front * 1000),
            });
          });
        };

        const drift = (_time: number, deltaMs: number) => {
          state.auto += (deltaMs / 1000) * DRIFT;
          render();
        };
        let drifting = false;
        const driftLoop = {
          pause: () => {
            if (drifting) gsap.ticker.remove(drift);
            drifting = false;
          },
          resume: () => {
            if (!drifting) gsap.ticker.add(drift);
            drifting = true;
          },
        };

        const onFocus = (event: FocusEvent) => {
          const card = (event.target as HTMLElement).closest<HTMLElement>(SELECTOR.item);
          const index = card ? cards.indexOf(card) : -1;
          if (index < 0) return;
          const target = gsap.utils.wrap(
            state.focus - amount * 0.5,
            state.focus + amount * 0.5,
            -(index + state.progress + state.auto),
          );
          gsap.to(state, { focus: target, duration: duration("base"), ease: BRAND_EASE, overwrite: true, onUpdate: render });
        };

        build();
        state.riseY = riseStart();
        render();

        const timeline = gsap.timeline({
          defaults: { ease: EASE_LINEAR },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => `+=${window.innerHeight * PIN_SCREENS}`,
            pin: true,
            scrub: SCRUB,
            invalidateOnRefresh: true,
          },
          onUpdate: render,
        });
        timeline
          .fromTo(state, { riseY: riseStart }, { riseY: 0, duration: RISE_END }, 0)
          .fromTo(state, { progress: 0 }, { progress: () => -originals.length, duration: SPIN_SPAN }, SPIN_START);

        driftLoop.resume();
        const stopIntent = pauseOnIntent(root, () => [driftLoop]);
        root.addEventListener("focusin", onFocus);

        let resizeFrame = 0;
        const resize = new ResizeObserver(() => {
          cancelAnimationFrame(resizeFrame);
          resizeFrame = requestAnimationFrame(() => {
            build();
            render();
            ScrollTrigger.refresh();
          });
        });
        resize.observe(list);

        teardown = () => {
          resize.disconnect();
          cancelAnimationFrame(resizeFrame);
          root.removeEventListener("focusin", onFocus);
          stopIntent();
          driftLoop.pause();
          gsap.killTweensOf(state);
          timeline.scrollTrigger?.kill(true);
          timeline.kill();
          cards.forEach((card) => {
            if (card.dataset[CLONE] !== undefined) card.remove();
          });
          gsap.set(originals, { clearProps: "all" });
          delete root.dataset.spiral;
        };
      });

    return () => {
      cancelled = true;
      teardown?.();
    };
  }, []);

  return rootRef;
}
