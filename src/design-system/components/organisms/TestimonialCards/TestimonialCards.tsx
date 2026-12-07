"use client";

import type { CycledCandyFamily } from "../../../theme/candy";
import { useMarquee } from "../../../motion/useMarquee";
import { Heading } from "../../atoms/Heading/Heading";
import { SectionChip } from "../../atoms/SectionChip/SectionChip";
import { Subheading } from "../../atoms/Subheading/Subheading";
import { ScrollHighlight } from "../../layout/ScrollHighlight/ScrollHighlight";
import { ScrollReveal } from "../../layout/ScrollReveal/ScrollReveal";
import type { Testimonial } from "../Testimonials/Testimonials";
import styles from "./TestimonialCards.module.scss";

/**
 * Las resenas en el bloque "Testimonials" de armory.framer (extract del 2026-12-07):
 * la cabecera en la medida de la pagina y, debajo, las cuatro tarjetas a sangre en una
 * fila, pegadas y alternando el fondo. Cada una lleva un carril con su numero arriba y
 * la empresa en vertical, el titular de la resena arriba y, al pie, el rotulo, la cita
 * y quien la firma. Justo debajo va la tira de logos, como alla el carrusel de empresas.
 *
 * Las tarjetas corren en bucle hacia la derecha, en sentido contrario a la tira de
 * logos (decision de Karen, 2026-12-07), mas despacio porque se leen. El bucle es el
 * de la tira (useMarquee): se para con el puntero encima o el foco dentro, y con
 * reduced-motion se queda quieto. Solo la primera copia se lee.
 *
 * Sin la nota de estrellas de Armory: con resenas de marcador seria una calificacion
 * inventada (Karen, 2026-12-07).
 */
export interface TestimonialCardsProps {
  label?: string;
  title: string;
  titleHighlight?: string;
  highlightFamily?: CycledCandyFamily;
  intro?: string;
  testimonials: Testimonial[];
  /** El rotulo de la cita, el "Comment" de Armory: dice que lo que sigue es su voz. */
  quoteLabel: string;
  titleId?: string;
}

/** Pixeles por segundo: la mitad que la tira de logos, porque una resena se lee. */
const SPEED = 20;

export function TestimonialCards({
  label,
  title,
  titleHighlight,
  highlightFamily,
  intro,
  testimonials,
  quoteLabel,
  titleId,
}: TestimonialCardsProps) {
  const { rootRef, scrollRef, copies } = useMarquee<HTMLDivElement, HTMLDivElement>({
    direction: "right",
    speed: SPEED,
  });

  if (testimonials.length === 0) return null;

  return (
    <div>
      <header className={styles.header}>
        {label ? (
          <ScrollReveal by="block">
            <SectionChip>{label}</SectionChip>
          </ScrollReveal>
        ) : null}
        <ScrollHighlight>
          <ScrollReveal by="lines">
            <Heading level={2} size="heading" id={titleId} highlight={titleHighlight} highlightFamily={highlightFamily}>
              {title}
            </Heading>
          </ScrollReveal>
        </ScrollHighlight>
        {intro ? (
          <div className={styles.intro}>
            <ScrollReveal by="lines">
              <Subheading size="lead">{intro}</Subheading>
            </ScrollReveal>
          </div>
        ) : null}
      </header>

      <div ref={rootRef} className={styles.marquee}>
        <div ref={scrollRef} className={styles.track}>
          {Array.from({ length: copies }, (_, copy) => (
      <ul key={copy} className={styles.list} aria-hidden={copy === 0 ? undefined : "true"}>
        {testimonials.map((item, index) => (
          <li key={item.quote} className={styles.card}>
            <span className={styles.rail} aria-hidden="true">
              <span className={styles.index}>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.company}>{item.company}</span>
            </span>
            <figure className={styles.body}>
              {item.title ? <h3 className={styles.title}>{item.title}</h3> : null}
              <div className={styles.foot}>
                <span className={styles.label} aria-hidden="true">
                  {quoteLabel}
                </span>
                <blockquote className={styles.quote}>
                  <p>{item.quote}</p>
                </blockquote>
                <figcaption className={styles.caption}>
                  <span className={styles.author}>{item.author}</span>
                  <span className={styles.role}>
                    {item.role}, {item.company}
                  </span>
                </figcaption>
              </div>
            </figure>
          </li>
        ))}
      </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
