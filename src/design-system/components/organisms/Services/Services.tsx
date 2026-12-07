"use client";

import { useEffect, useRef, useState } from "react";
import type { CycledCandyFamily } from "../../../theme/candy";
import { useWorkCases } from "../../../motion/useWorkCases";
import styles from "./Services.module.scss";

/**
 * Las cuatro disciplinas como zapiensdesign.com/services (extract del 2026-12-07,
 * medidas tomadas del mirror): un indice pegado a la izquierda que marca la disciplina
 * que se esta leyendo, y por disciplina un bloque bajo un filete con el nombre y su
 * frase en dos tonos, el texto abajo y, a la derecha, lo que se contrata en placas.
 *
 * El marcador del indice es la muestra del color del servicio: el cuadrado de Zapiens
 * con el pigmento de cada disciplina.
 */
export interface ServiceItem {
  key: string;
  name: string;
  /** La frase del servicio, la del hero de su pagina. Va detras del nombre, en gris. */
  claim?: string;
  text: string;
  /** El color del servicio. */
  family: CycledCandyFamily;
  /** Lo que se contrata: las lineas de la oferta de su pagina. */
  deliverables: string[];
}

export interface ServicesProps {
  title: string;
  services: ServiceItem[];
  titleId?: string;
}

const SWATCH: Record<CycledCandyFamily, string> = {
  periwinkle: styles.swatchPeriwinkle,
  tangerine: styles.swatchTangerine,
  pink: styles.swatchPink,
  lime: styles.swatchLime,
};

const anchorOf = (key: string) => `servicio-${key}`;

/** El bloque cuenta como "el que se lee" cuando su filete cruza el tercio alto. */
const READING_BAND = "-30% 0px -60% 0px";

function useActiveKey(keys: string[]) {
  const [active, setActive] = useState(keys[0]);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        const key = hit ? (hit.target as HTMLElement).dataset.serviceKey : undefined;
        if (key) setActive(key);
      },
      { rootMargin: READING_BAND },
    );
    list.querySelectorAll<HTMLElement>("[data-service-key]").forEach((block) => observer.observe(block));
    return () => observer.disconnect();
  }, [keys.length]);

  return { active, listRef };
}

export function Services({ title, services, titleId }: ServicesProps) {
  const rootRef = useWorkCases<HTMLDivElement>({ columnLead: false });
  const { active, listRef } = useActiveKey(services.map((service) => service.key));

  if (services.length === 0) return null;

  return (
    <div ref={rootRef} className={styles.root}>
      <nav className={styles.index} aria-labelledby={titleId}>
        <h2 id={titleId} className={styles.indexTitle}>
          {title}
        </h2>
        <ul className={styles.indexList}>
          {services.map((service) => (
            <li key={service.key}>
              <a
                className={styles.indexLink}
                href={`#${anchorOf(service.key)}`}
                aria-current={active === service.key ? "true" : undefined}
              >
                <span className={`${styles.swatch} ${SWATCH[service.family]}`} aria-hidden="true" />
                {service.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <ol ref={listRef} className={styles.list}>
        {services.map((service) => (
          <li
            key={service.key}
            id={anchorOf(service.key)}
            className={styles.block}
            data-service-key={service.key}
            data-case-card=""
          >
            <div className={styles.copy} data-case-line="">
              <h3 className={styles.heading}>
                {service.name}.
                {service.claim ? <span className={styles.claim}> {service.claim}</span> : null}
              </h3>
              <p className={styles.text}>{service.text}</p>
            </div>

            {service.deliverables.length > 0 ? (
              <ul className={styles.plates}>
                {service.deliverables.map((item) => (
                  <li key={item} className={styles.plate}>
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
