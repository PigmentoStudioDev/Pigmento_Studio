"use client";

import { useTestimonialSpiral } from "../../../motion/useTestimonialSpiral";
import type { Testimonial } from "../Testimonials/Testimonials";
import styles from "./TestimonialSpiral.module.scss";

/**
 * Las resenas en la espiral de thelonelypixel.co.uk (extract del 2026-12-07): el
 * titular al centro y las tarjetas girando en un cilindro por delante mientras la
 * seccion se queda fijada. El giro lo pone useTestimonialSpiral; sin JS o con
 * reduced-motion las mismas tarjetas se ven en rejilla, quietas.
 *
 * La tarjeta es la de su home —filete fino, radio 12, cita arriba y firma al pie— sin
 * las estrellas: con resenas de marcador serian una nota inventada (Karen, 2026-12-07).
 */
export interface TestimonialSpiralProps {
  title: string;
  testimonials: Testimonial[];
  titleId?: string;
}

export function TestimonialSpiral({ title, testimonials, titleId }: TestimonialSpiralProps) {
  const rootRef = useTestimonialSpiral<HTMLDivElement>();

  if (testimonials.length === 0) return null;

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.intro}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
      </div>

      <ul className={styles.list} data-spiral-list="">
        {testimonials.map((item) => (
          <li key={item.quote} className={styles.item} data-spiral-item="">
            <figure className={styles.card}>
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
