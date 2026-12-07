"use client";

import type { CycledCandyFamily } from "../../../theme/candy";
import { useWorkCases } from "../../../motion/useWorkCases";
import { Heading } from "../../atoms/Heading/Heading";
import { SectionChip } from "../../atoms/SectionChip/SectionChip";
import { Subheading } from "../../atoms/Subheading/Subheading";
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
  const rootRef = useWorkCases<HTMLDivElement>({ columnLead: false });

  if (testimonials.length === 0) return null;

  return (
    <div ref={rootRef}>
      <header className={styles.header}>
        {label ? (
          <ScrollReveal by="block">
            <SectionChip>{label}</SectionChip>
          </ScrollReveal>
        ) : null}
        <ScrollReveal by="lines">
          <Heading level={2} size="heading" id={titleId} highlight={titleHighlight} highlightFamily={highlightFamily}>
            {title}
          </Heading>
        </ScrollReveal>
        {intro ? (
          <div className={styles.intro}>
            <ScrollReveal by="lines">
              <Subheading size="lead">{intro}</Subheading>
            </ScrollReveal>
          </div>
        ) : null}
      </header>

      <ul className={styles.list}>
        {testimonials.map((item, index) => (
          <li key={item.quote} className={styles.card} data-case-card="">
            <span className={styles.rail} aria-hidden="true">
              <span className={styles.index}>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.company}>{item.company}</span>
            </span>
            <figure className={styles.body} data-case-line="">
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
    </div>
  );
}
