"use client";

import { useWorkCases } from "../../../motion/useWorkCases";
import type { Testimonial } from "../Testimonials/Testimonials";
import styles from "./TestimonialGrid.module.scss";

/**
 * Las resenas en la gramatica de la home (2026-12-07): la linea de cabecera de las
 * secciones de encima y dos columnas con un filete arriba de cada cita, como las filas
 * de valores. Va entre los valores y los logos: lo que dice el estudio, quien lo
 * confirma y para quien se hizo. Sin carrusel: cuatro citas se leen quietas.
 */
export interface TestimonialGridProps {
  title: string;
  testimonials: Testimonial[];
  titleId?: string;
}

export function TestimonialGrid({ title, testimonials, titleId }: TestimonialGridProps) {
  const rootRef = useWorkCases<HTMLDivElement>({ columnLead: false });

  if (testimonials.length === 0) return null;

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.sectionLine}>
        <h2 id={titleId} className={styles.sectionTitle}>
          {title}
        </h2>
      </div>

      <ul className={styles.list}>
        {testimonials.map((item) => (
          <li key={item.quote} className={styles.item} data-case-card="">
            <figure className={styles.figure} data-case-line="">
              <blockquote className={styles.quote}>
                <p>{item.quote}</p>
              </blockquote>
              <figcaption className={styles.caption}>
                <span className={styles.author}>{item.author}</span>
                <span className={styles.role}>
                  {item.role}, {item.company}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
